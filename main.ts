// SPDX-License-Identifier: MIT
// Dip Buyer — CBBTC dip-scalp bot for btc-race-4h-20261201-1000.
//
// The idea is simple: on 1-minute bars cbBTC mean-reverts hard after
// sharp drops. Buy only when price has dipped well off its recent high
// (or below the slow EMA on a shallower dip) AND the bounce is already
// showing — a close back above the 12-bar low and above the previous
// close. Then bank the recovery fast: take profit at +0.6%, trail the
// pullback once the move runs, cut the loss hard at -0.55%, and never
// sit in a dead trade longer than 480 bars. One second leg may be
// added if price dips a further 0.5% under the entry. A 12% portfolio
// drawdown halts new entries for the rest of the run.
//
// Deterministic: closes only, no clock, no randomness, no network.

import { runBars, type OrderInput } from './vendor/makefun-bars.ts';
import type { BarsState, Batch } from './vendor/makefun-bars.ts';

// ---- tuned parameters (final; do not change) ----
const FAST_SPAN = 18;
const SLOW_SPAN = 120;
const WARMUP_BARS = 18;
const DIP = 0.003;
const SHALLOW_DIP = 0.0015;
const RECOVERY_WINDOW = 12;
const TAKE_PROFIT = 0.006;
const TRAIL = 0.0025;
const STOP_LOSS = 0.0055;
const MAX_HOLD_BARS = 480;
const COOLDOWN_BARS = 5;
const FIRST_LEG = 0.6;
const MAX_ALLOC = 0.6;
const SECOND_LEG_DIP = 0.005;
const TREND_GAP = 0.001;
const MIN_EFFICIENCY = 0.45;
const CONFIRM_VOL = 1.0;
const MAX_SLIPPAGE_BPS = 200;

type Signal = { side: 'buy'; amount: number } | { side: 'sell' } | { side: 'hold' };

interface MarketView {
  seq: number;
  price: number;
  equity: number;
  cash: number;
  value: number;
  cost: number;
  roundTrip: number;
}

class DipBuyer {
  private closes: number[] = [];
  private fastEma = 0;
  private slowEma = 0;
  private prevFast = 0;
  private prevPrice: number | null = null;
  private vol = 0.0005;

  private entryPrice = 0;
  private entrySeq = 0;
  private peakSinceEntry = 0;
  private secondLegDone = false;
  private lastExitSeq = -1_000_000;
  private mode: '' | 'recovery' | 'trend' = '';
  private peakEquity = 1000;
  private halted = false;
  private wasHolding = false;

  /** Fold one close into the EMAs, the volatility estimate and the window. */
  noteClose(price: number): void {
    if (this.prevPrice !== null) {
      this.vol = 0.95 * this.vol + 0.05 * Math.abs(Math.log(price / this.prevPrice));
    }
    this.prevFast = this.fastEma;
    if (this.fastEma === 0) {
      this.fastEma = price;
      this.slowEma = price;
    } else {
      this.fastEma += (1 - Math.exp(-1 / FAST_SPAN)) * (price - this.fastEma);
      this.slowEma += (1 - Math.exp(-1 / SLOW_SPAN)) * (price - this.slowEma);
    }
    this.prevPrice = price;
    this.closes.push(price);
    if (this.closes.length > SLOW_SPAN) this.closes.shift();
  }

  /** A filled buy sets the entry price (the fill price, not the close). */
  recordBuyFill(fillPrice: number): void {
    this.entryPrice = fillPrice;
  }

  private highOf(n: number): number {
    const window = this.closes.slice(-n);
    let high = -Infinity;
    for (const c of window) if (c > high) high = c;
    return high;
  }

  private lowOf(n: number): number {
    const window = this.closes.slice(-n);
    let low = Infinity;
    for (const c of window) if (c < low) low = c;
    return low;
  }

  /**
   * Net move over the last 60 closes divided by the path travelled.
   * The window is the last 60 closes (or fewer while warming up);
   * a straight, orderly move scores near 1, chop scores near 0.
   */
  private efficiency(price: number): number {
    if (this.closes.length < 2) return 0;
    const window = this.closes.slice(-60);
    let path = 0;
    for (let i = 1; i < window.length; i++) path += Math.abs(window[i] - window[i - 1]);
    if (path === 0) return 0;
    return Math.abs(price - window[0]) / path;
  }

  private inUptrend(price: number): boolean {
    return (
      this.fastEma / this.slowEma - 1 > TREND_GAP &&
      price > this.fastEma &&
      this.fastEma > this.prevFast &&
      this.efficiency(price) > MIN_EFFICIENCY
    );
  }

  /** True when price dipped hard and the bounce is confirming. */
  private entrySignal(price: number, roundTrip: number): boolean {
    const dipThr = Math.max(DIP, roundTrip * 1.2, 3 * this.vol);
    const shallowThr = Math.max(SHALLOW_DIP, roundTrip * 1.2, 3 * this.vol);
    const deep = 1 - price / this.highOf(SLOW_SPAN) > dipThr;
    const shallow = price < this.slowEma && 1 - price / this.highOf(30) > shallowThr;
    if (!deep && !shallow) return false;
    const confirm = Math.max(0, CONFIRM_VOL * this.vol, 0.5 * roundTrip);
    const low = this.lowOf(RECOVERY_WINDOW);
    const prevClose = this.closes.length >= 2 ? this.closes[this.closes.length - 2] : price;
    return price > low * (1 + confirm) && price > prevClose;
  }

  /** Decide the order for this bar. Call after noteClose + fill handling. */
  decide(view: MarketView): Signal {
    const { seq, price, equity, value, roundTrip } = view;
    this.peakEquity = Math.max(this.peakEquity, equity);
    if (equity < this.peakEquity * 0.88) this.halted = true;

    const holding = value > 1;
    if (holding && !this.wasHolding) {
      this.entrySeq = seq;
      this.peakSinceEntry = price;
      if (this.entryPrice === 0) this.entryPrice = price;
    } else if (!holding && this.wasHolding) {
      this.lastExitSeq = seq;
      this.mode = '';
      this.entryPrice = 0;
      this.secondLegDone = false;
    }
    this.wasHolding = holding;

    if (this.closes.length < WARMUP_BARS) return { side: 'hold' };
    if (holding) return this.managePosition(view);
    if (this.halted) return { side: 'hold' };
    if (seq - this.lastExitSeq < COOLDOWN_BARS) return { side: 'hold' };
    if (this.entrySignal(price, roundTrip)) {
      this.mode = 'recovery';
      return { side: 'buy', amount: FIRST_LEG * equity };
    }
    return { side: 'hold' };
  }

  private managePosition(view: MarketView): Signal {
    const { seq, price, equity, cash, value, cost, roundTrip } = view;
    this.peakSinceEntry = Math.max(this.peakSinceEntry, price);
    const profit = cost > 0 ? value / cost - 1 : 0;
    const age = seq - this.entrySeq;
    const trail = Math.max(TRAIL, 4 * this.vol, 1.5 * roundTrip);
    const trend = this.fastEma / this.slowEma - 1;

    if (profit < -STOP_LOSS) return { side: 'sell' };
    if (profit > Math.max(TAKE_PROFIT, roundTrip) && this.inUptrend(price)) {
      this.mode = 'trend';
    }
    if (this.mode === 'trend') {
      if (1 - price / this.peakSinceEntry > trail && (price < this.fastEma || trend < 0)) {
        return { side: 'sell' };
      }
    } else {
      if (profit >= Math.max(TAKE_PROFIT, roundTrip * 0.75)) return { side: 'sell' };
      if (profit > roundTrip && 1 - price / this.peakSinceEntry > trail) return { side: 'sell' };
    }
    if (age > MAX_HOLD_BARS && profit < roundTrip && !this.inUptrend(price)) {
      return { side: 'sell' };
    }
    if (
      !this.secondLegDone &&
      this.entryPrice > 0 &&
      price <= this.entryPrice * (1 - SECOND_LEG_DIP) &&
      cash > 1
    ) {
      const amount = Math.min(cash, MAX_ALLOC * equity - value);
      if (amount >= 1) {
        this.secondLegDone = true;
        return { side: 'buy', amount };
      }
    }
    return { side: 'hold' };
  }
}

const bot = new DipBuyer();

await runBars({
  onBatch(state: BarsState, batch: Batch): OrderInput[] {
    const symbol = state.hello.symbols[0]?.symbol;
    if (!symbol) return [];
    const bar = batch.bars.find((b) => b.symbol === symbol);
    if (!bar) return [];
    const closeRaw = state.close(symbol);
    if (closeRaw === null) return [];
    const meta = state.symbols.get(symbol);
    if (!meta) return [];

    const scale = 10 ** meta.price_scale;
    const price = Number(closeRaw) / scale;
    const quote = 10 ** state.hello.capital.quote_scale;
    const held = state.positions.get(symbol);
    const qty = held?.qty ?? 0n;
    const value = Number(state.value(symbol, qty)) / quote;
    const cost = held ? Number(held.cost) / quote : 0;
    const equity = Number(state.equity) / quote;
    const cash = Number(state.cash) / quote;
    const impact = state.impactBps(symbol, (950n * state.equity) / 1000n);
    const impactFrac = impact === null ? 0 : Number(impact) / 10000;
    const roundTrip =
      (2 * (state.hello.fees.fee_bps + state.hello.fees.slippage_bps)) / 10000 +
      2 * impactFrac;

    bot.noteClose(price);
    for (const fill of batch.fills) {
      if (fill.status === 'filled' && fill.side === 'buy') {
        bot.recordBuyFill(Number(fill.price) / scale);
      }
    }

    const decision = bot.decide({
      seq: batch.seq,
      price,
      equity,
      cash,
      value,
      cost,
      roundTrip,
    });

    if (decision.side === 'sell') {
      if (qty === 0n) return [];
      return [{ side: 'sell', symbol, qty, max_slippage_bps: MAX_SLIPPAGE_BPS }];
    }
    if (decision.side === 'buy') {
      let amount = BigInt(Math.floor(decision.amount * quote));
      if (amount > state.cash) amount = state.cash;
      const room = state.weightRoom(symbol);
      if (amount > room) amount = room;
      if (amount < BigInt(state.hello.fees.min_notional_quote_units)) return [];
      return [{ side: 'buy', symbol, notional_quote_units: amount, max_slippage_bps: MAX_SLIPPAGE_BPS }];
    }
    return [];
  },
});
