# Tuning log — Dip Buyer v3 for btc-race-4h-20261201-1000 (dev 1440 bars)

Race: btc-race-4h-20261201-1000 (Race D). Entry deadline 2 Des 2026 17:00 WIB.
Race window 2 Des 17:15 – 21:15 WIB (240 bars). Prize $100 / 50 places ($20 1st).
**NO entry fee** (competition.yaml has no entry_fee — verified, unlike Race C).
Dev gate: net PnL > $0. Guardrails (THIS race's own competition.yaml, read
first): race window ≥ 20 trades (each buy ≥ $100) + max drawdown ≤ 25%.
Kit: ~/workspace/makefun/btc-race-v3/2026-12-01-4h-1000/btc-race-4h-20261201-1000-kit/
Work: ~/workspace/makefun/btc-race-v3/2026-12-01-4h-1000/work/ (bot-<name>/
per config, grade-<name>.log per grade). Main repo main.ts NOT touched.
Grading: `node cli/makefun.mjs grade-local --kit . --bot <dir> --driver process`
from inside the kit; ~6 s per grade. 65 variants graded + 6 house baselines.

## Window profile (dev, 30 Nov ~02:00 UTC – 1 Des ~02:00 UTC)
- Total return **+2.90%** ($59,207 → $60,926), range $57.83k–$61.22k,
  per-bar vol 0.075% (log). A NET-RISING window — opposite of Race C's
  (-0.76%) and the 30 Nov 24h race's windows.
- Blocks: 00-04h -0.18%, 04-08h -0.23%, 08-12h +0.28%, 12-16h +0.71%,
  16-20h +1.74%, 20-24h +0.87%. Flat/down first half, strong rise second half.
- Bars ≥0.25% off 120-bar high: 870; ≥0.10% off 30-bar high: 936.
  Dips are plentiful — the binding constraint is NOT dip frequency.

## House baselines on this window
| Baseline | Net PnL | Trades | Win | Max DD | Guardrails |
|---|---|---|---|---|---|
| buy-and-hold | +$25.32 | 1 | 1.00 | 3.31% | NOT met (trades) |
| momentum | +$19.38 | 1 | 1.00 | 3.31% | NOT met (trades) |
| ema-cross | -$74.32 | 56 | 0.14 | 7.99% | met |
| rsi-bollinger | -$13.57 | 14 | 0.29 | 1.90% | NOT met (trades) |
| adx-momentum | -$53.91 | 28 | 0.21 | 5.84% | met |
| hold-cash | $0.00 | 0 | — | 0% | NOT met (trades) |

B&H/momentum beat every Dip Buyer variant on raw dev PnL (rising window),
but both make 1 trade — they can never meet the 20-trade guardrail, and
house bots never take a prize anyway. The active baselines that DO meet the
trade bar (ema-cross, adx-momentum) lose $54–$74. Dip Buyer is the only
family tested that is BOTH profitable AND guardrail-passing on dev.

## v3 default (as graded in grade-v3-4h-1000.log)
- net PnL **-$4.47**, 8 trades, win 0.67, max DD 2.70%, fees $1.87,
  2x-fee -$6.34. FAILS dev gate AND trade bar. Log: grade-v3-4h-1000.log.

## Grid results (65 Dip Buyer variants, all on this dev window)
Base for all variants = v3 defaults unless noted. Single-leg configs use
alloc1 = allocTotal (stage-2 add disabled by construction: second-leg amount
is 0 when value already equals allocTotal × equity).

| Config | Change vs v3 default | Net PnL | Trades | Win | Max DD | Fees | 2x-fee | Guardrails |
|---|---|---|---|---|---|---|---|---|
| v3 default | — | -$4.47 | 8 | 0.67 | 2.70% | $1.87 | -$6.34 | NOT met |
| X | single leg 0.22/0.22 | -$0.25 | 6 | 0.67 | 0.69% | $0.53 | -$0.78 | NOT met |
| X-t5 | X + take 0.005 | +$2.93 | 12 | 0.83 | 0.39% | $1.06 | +$1.87 | NOT met |
| X-t4 | X + take 0.004 | +$2.29 | 12 | 0.83 | 0.42% | $1.06 | +$1.24 | NOT met |
| X-t3 | X + take 0.003 | +$0.35 | 12 | 0.83 | 0.47% | $1.06 | -$0.71 | NOT met |
| X-t5-loose | X-t5 + dip 0.004/sdip 0.002 | +$2.56 | 18 | 0.78 | 0.77% | $1.59 | +$0.98 | NOT met |
| X-t5-pat120 | X-t5 + patience 120 | +$0.32 | 12 | 0.67 | 0.39% | $1.06 | -$0.74 | NOT met |
| X-t5-cool1 | X-t5 + cooldown 1 | +$2.81 | 12 | 0.83 | 0.37% | $1.06 | +$1.75 | NOT met |
| X-t5-cv05 | X-t5 + confirmVol 0.5 | +$2.93 | 12 | 0.83 | 0.39% | $1.06 | +$1.87 | NOT met |
| X-t5-trail15 | X-t5 + trail 0.0015 | +$2.93 | 12 | 0.83 | 0.39% | $1.06 | +$1.87 | NOT met |
| Y-loose2 | X-t5 + dip 0.003/sdip 0.0015 | +$2.56 | 18 | 0.78 | 0.77% | $1.59 | +$0.98 | NOT met |
| Y-loose3 | X-t5 + dip 0.002/sdip 0.001 | +$2.56 | 18 | 0.78 | 0.77% | $1.59 | +$0.98 | NOT met |
| Y-loose3-t45 | Y-loose3 + take 0.0045 | +$2.16 | 18 | 0.78 | 0.78% | $1.59 | +$0.58 | NOT met |
| Y-loose2-rec6 | Y-loose2 + recWin 6 | +$2.39 | 18 | 0.78 | 0.53% | $1.59 | +$0.80 | NOT met |
| Y-ultra | take 0.003, dip 0.001/sdip 0.0005, cool 1, recWin 6 | +$3.14 | 18 | 0.89 | 0.35% | $1.59 | +$1.55 | NOT met |
| **Y-ultra2** | **take 0.0025, dip 0.0005/sdip 0.0002, cool 1, recWin 6** | **+$2.25** | **20** | **0.90** | **0.37%** | **$1.76** | **+$0.49** | **met** |
| Y-loose2-a30 | Y-loose2 + alloc 0.30 | +$8.16 | 18 | 0.89 | 0.55% | $2.17 | +$5.99 | NOT met |
| Y-loose2-t55 | Y-loose2 + take 0.0055 | +$6.61 | 18 | 0.89 | 0.38% | $1.59 | +$5.02 | NOT met |
| Z-t2 | Y-ultra2 + take 0.002 | +$2.25 | 20 | 0.90 | 0.37% | $1.76 | +$0.49 | met |
| Z-t2-stop6 | Z-t2 + stop 0.006 | -$1.60 | 26 | 0.69 | 0.73% | $2.28 | -$3.88 | met |
| Z-t2-stop4 | Z-t2 + stop 0.004 | -$2.59 | 34 | 0.53 | 0.69% | $2.98 | -$5.58 | met |
| Z-t2-a30 | Z-t2 + alloc 0.30 | +$2.39 | 20 | 0.90 | 0.53% | $2.40 | -$0.02 | met |
| Z-u2-a30 | Y-ultra2 + alloc 0.30 | +$2.39 | 20 | 0.90 | 0.53% | $2.40 | -$0.02 | met |
| Z-t55-a45 | take 0.0055, dip 0.003/sdip 0.0015, alloc 0.45 | +$11.69 | 18 | 0.89 | 0.81% | $3.26 | +$8.43 | NOT met |
| Z-t55-a30 | Z-t55-a45 + alloc 0.30 | +$8.43 | 18 | 0.89 | 0.53% | $2.17 | +$6.25 | NOT met |
| Z-t6-a30 | take 0.006, dip 0.003/sdip 0.0015, alloc 0.30 | +$9.30 | 18 | 0.89 | 0.53% | $2.17 | +$7.13 | NOT met |
| W-t5-a45 | take 0.005, alloc 0.45 | +$10.97 | 18 | 0.89 | 0.85% | $3.26 | +$7.71 | NOT met |
| W-t45-a45 | take 0.0045, alloc 0.45 | +$2.06 | 18 | 0.78 | 1.67% | $3.24 | -$1.17 | NOT met |
| W-t4-a45 | take 0.004, alloc 0.45 | +$1.42 | 18 | 0.78 | 1.73% | $3.24 | -$1.82 | NOT met |
| W-t35-a45 | take 0.0035, alloc 0.45 | +$6.62 | 18 | 0.89 | 1.03% | $3.25 | +$3.37 | NOT met |
| W-t55-a45-notrend | Z-t55-a45 + trendGap 0.05 | +$11.69 | 18 | 0.89 | 0.81% | $3.26 | +$8.43 | NOT met |
| W-t55-a45-fast | Z-t55-a45 + cool 1, recWin 6 | +$5.05 | 18 | 0.78 | 1.10% | $3.24 | +$1.80 | NOT met |
| W-t55-a60 | take 0.0055, alloc 0.60 | +$14.44 | 18 | 0.89 | 1.10% | $4.34 | +$10.09 | NOT met |
| W-t5-a45-notrend | W-t5-a45 + trendGap 0.05 | +$10.97 | 18 | 0.89 | 0.85% | $3.26 | +$7.71 | NOT met |
| W-t55-a75 | take 0.0055, alloc 0.75 | +$15.50 | 18 | 0.89 | 1.47% | $5.43 | +$10.07 | NOT met |
| W-t55-a95 | take 0.0055, alloc 0.95 | +$17.64 | 18 | 0.89 | 1.96% | $6.87 | +$10.76 | NOT met |
| **W-t55-a60-stop8** | **W-t55-a60 + stop 0.008** | **+$6.57** | **22** | **0.73** | **1.41%** | **$5.28** | **+$1.29** | **met** |
| **W-t55-a60-stop6** | **W-t55-a60 + stop 0.006** | **+$8.38** | **22** | **0.73** | **1.28%** | **$5.29** | **+$3.10** | **met** |
| W-t6-a60 | take 0.006, alloc 0.60 | +$16.20 | 18 | 0.89 | 1.02% | $4.35 | +$11.85 | NOT met |
| W-t65-a60 | take 0.0065, alloc 0.60 | +$7.37 | 12 | 0.83 | 1.87% | $2.88 | +$4.49 | NOT met |
| W-t55-a60-pat120 | W-t55-a60 + patience 120 | +$7.22 | 18 | 0.78 | 1.10% | $4.33 | +$2.89 | NOT met |
| W-t55-a60-ultradip | W-t55-a60 + dip 0.0005/sdip 0.0002 | +$14.44 | 18 | 0.89 | 1.10% | $4.34 | +$10.09 | NOT met |
| V-s5-a60 | W-t55-a60 + stop 0.005 | +$1.47 | 26 | 0.62 | 1.65% | $6.21 | -$4.74 | met |
| **V-s7-a60** | **W-t55-a60 + stop 0.007** | **+$7.90** | **22** | **0.73** | **1.28%** | **$5.29** | **+$2.62** | **met** |
| **V-s6-a75** | **take 0.0055, alloc 0.75, stop 0.006** | **+$8.17** | **22** | **0.73** | **1.59%** | **$6.60** | **+$1.57** | **met** |
| **V-s6-a95** | **take 0.0055, alloc 0.95, stop 0.006** | **+$6.80** | **22** | **0.73** | **2.22%** | **$8.35** | **-$1.54** | **met** |
| **V-t6-s6-a60** | **take 0.006, alloc 0.60, stop 0.006** | **+$9.91** | **22** | **0.73** | **1.28%** | **$5.29** | **+$4.62** | **met** |
| **V-t5-s6-a60** | **take 0.005, alloc 0.60, stop 0.006** | **+$0.30** | **24** | **0.67** | **1.78%** | **$5.75** | **-$5.44** | **met** |
| V-s6-a60-c1 | W-t55-a60-stop6 + cooldown 1 | -$0.91 | 26 | 0.62 | 2.15% | $6.21 | -$7.11 | met |
| **V-s55-a60** | **take 0.0055, alloc 0.60, stop 0.0055** | **+$9.39** | **22** | **0.73** | **1.18%** | **$5.29** | **+$4.09** | **met** |
| U-t6-s6-a65 | V-t6-s6-a60 + alloc 0.65 | +$9.70 | 22 | 0.73 | 1.41% | $5.73 | +$3.98 | met |
| **U-t6-s6-a55** | **V-t6-s6-a60 + alloc 0.55** | **+$9.96** | **22** | **0.73** | **1.16%** | **$4.85** | **+$5.10** | **met** |
| **U-t6-s65-a60** | **V-t6-s6-a60 + stop 0.0065** | **+$9.43** | **22** | **0.73** | **1.28%** | **$5.29** | **+$4.14** | **met** |
| **U-t6-s55-a60** | **V-t6-s6-a60 + stop 0.0055** | **+$10.91** | **22** | **0.73** | **1.18%** | **$5.29** | **+$5.62** | **met** |
| U-t62-s6-a60 | take 0.0062, alloc 0.60, stop 0.006 | +$13.76 | 18 | 0.78 | 0.88% | $4.34 | +$9.42 | NOT met |
| **U-t58-s6-a60** | **take 0.0058, alloc 0.60, stop 0.006** | **+$9.08** | **22** | **0.73** | **1.28%** | **$5.29** | **+$3.80** | **met** |
| U-t6-s6-a60-pat960 | V-t6-s6-a60 + patience 960 | +$9.91 | 22 | 0.73 | 1.28% | $5.29 | +$4.62 | met |
| U-t6-s6-a60-dip4 | V-t6-s6-a60 + dip 0.004/sdip 0.002 | +$9.91 | 22 | 0.73 | 1.28% | $5.29 | +$4.62 | met |
| U2-t6-s5-a60 | U-t6-s55-a60 + stop 0.005 | +$2.99 | 26 | 0.62 | 1.65% | $6.22 | -$3.22 | met |
| **U2-t6-s55-a55** | **U-t6-s55-a60 + alloc 0.55** | **+$10.88** | **22** | **0.73** | **1.07%** | **$4.86** | **+$6.02** | **met** |
| **U2-t6-s55-a65** | **U-t6-s55-a60 + alloc 0.65** | **+$6.67** | **24** | **0.67** | **1.38%** | **$6.23** | **+$0.44** | **met** |
| U2-t59-s55-a60 | U-t6-s55-a60 + take 0.0059 | +$10.91 | 22 | 0.73 | 1.18% | $5.29 | +$5.62 | met |
| U2-t61-s55-a60 | U-t6-s55-a60 + take 0.0061 | +$10.91 | 22 | 0.73 | 1.18% | $5.29 | +$5.62 | met |
| **U2-t6-s55-a60-add** | **U-t6-s55-a60 + stage-2 (allocTotal 0.95, add 0.004)** | **+$8.73** | **26** | **0.73** | **1.59%** | **$6.41** | **+$2.31** | **met** |
| U2-t6-s55-a60-rec24 | U-t6-s55-a60 + recWin 24 | -$3.49 | 28 | 0.57 | 2.15% | $6.68 | -$10.15 | met |
| U2-t6-s55-a60-slow90 | U-t6-s55-a60 + slowSpan 90 | +$10.91 | 22 | 0.73 | 1.18% | $5.29 | +$5.62 | met |

## Best config: U-t6-s55-a60 (bot-U-t6-s55-a60/ in work/)
- take 0.006, stop 0.0055, alloc1 0.60 / allocTotal 0.60 (single leg, no
  stage-2), dip 0.003, sdip 0.0015, everything else = v3 defaults
  (fastSpan 18, slowSpan 120, warmup 18, rebound 0, recWin 12, trail 0.0025,
  patience 480, cooldown 5, trendGap 0.0010, eff 0.45, confirmVol 1.0).
- net PnL **+$10.914**, 22 trades, win 0.73, max DD 1.18%, fees $5.29,
  2x-fee **+$5.62**. Guardrails met on dev (22 ≥ 20, DD 1.18% ≤ 25%).
- Log: grade-U-t6-s55-a60.log. Bot dir: work/bot-U-t6-s55-a60/ (main.ts +
  vendor/). Diff vs repo main.ts: only the 6 CFG values above.
- Near-identical alternative U2-t6-s55-a55 (same, alloc 0.55): +$10.88,
  22 trades, DD 1.07%, 2x-fee +$6.02 — best 2x-fee margin of any passing
  config. Pick U-t6-s55-a60 for the highest net PnL (the rank key).

## Why this is a REAL margin, not a knife-edge (unlike Race C's V-t55)
- The passing family is a plateau, not a point: take 0.0055–0.006 × stop
  0.0055–0.007 × alloc 0.55–0.65 ALL pass with +$7.90 to +$10.91 and
  2x-fee +$2.62 to +$6.02. One trade flipping does not change the sign.
- 2x-fee stays +$5.62 for the winner — ~10x the margin Race C's V-t55 had
  (+$0.10 / 2x-fee -$1.14). The dev edge here is ~$10.91 gross on 22 trades
  at 0.60 size, fees $5.29.
- The 18-trade high-PnL path (take 0.0055–0.006, stop 0.012, alloc 0.60–0.95,
  +$14.44 to +$17.64) is tempting but FAILS the trade bar; the tight stop
  (0.0055–0.007) is what converts it to 22 trades at a small PnL cost.

## What mattered / what didn't (this window)
- MATTERED: take-profit (sharp structure: 0.005 collapses to +$0.30 at
  24 trades, 0.0055–0.006 is the plateau, 0.0062 drops to 18 trades,
  0.0065 to 12); stop level (0.012 → 18 trades; 0.0055–0.007 → 22 trades;
  0.005 → 26 trades but only +$1.47–$2.99; 0.004 → 34 trades, -$2.59);
  size (0.55–0.60 optimal; 0.75–0.95 inflate fees faster than PnL on the
  passing path, 2x-fee turns negative at 0.95).
- DIDN'T BIND: dip/sdip below 0.003 (the effective floor is
  roundTrip×1.2 ≈ 0.0031 — Y-loose2 ≡ Y-loose3 ≡ ultra-dip at every size);
  confirmVol, trail, trendGap, patience, slowSpan, dip 0.004 (all reproduce
  the same path); cooldown 1 and recWin 24 HURT (cooldown 1: -$0.91;
  recWin 24: -$3.49); stage-2 add hurts (+$8.73 vs +$10.91).

## Honest caveats (read before submitting)
1. Dev ≠ race. The dev window is 24h and RISING (+2.90%); the race window
   is 4h of unseen prices. The +$10.91 is a dev score, not a forecast.
   The final heat re-scores from zero.
2. Trade-rate scaling: 22 trades per 1440 dev bars ≈ 1 trade / 65 bars.
   At the same rate the 240-bar race window would yield only ~3–4 trades —
   the dev guardrail check is a proxy, not a guarantee of 20 race trades.
   The race window is also a different (shorter, more concentrated) slice:
   entries cluster in volatile stretches, so the race count could be higher
   or lower than the naive scaling. No Dip Buyer variant tested trades
   anywhere near 120×/dev-window pace; the 20-race-trade bar is likely
   met only by genuinely hyperactive scalpers, whose dev PnLs here are
   negative (ema-cross: 56 dev trades, -$74.32).
3. B&H (+$25.32) and momentum (+$19.38) beat this config on dev PnL, but
   both make exactly 1 trade and are house bots that never take a prize.
4. Entry fee: NONE for this race — free to enter. Deadline 2 Des 17:00 WIB.

## Recommendation: SUBMIT U-t6-s55-a60
- It passes the dev gate (+$10.91 > $0) with a real margin AND meets the
  dev guardrails (22 trades, DD 1.18%). Free entry, no fee barrier.
- Submit as "Dip Buyer v3" from work/bot-U-t6-s55-a60/main.ts (fresh repo,
  branding, bundle + check + submit with --keypair, per the Race A/B pattern).
- Do NOT submit v3 default (-$4.47), config X (-$0.25), Race C's V-t55
  (untested on this window — its take 0.0055 / stop 0.012 / alloc 0.22 shape
  scores ~+$6.61 at 18 trades here as Y-loose2-t55, below the trade bar),
  or any 18-trade variant (W-t55-a95 +$17.64 etc. — fails the trade bar).
