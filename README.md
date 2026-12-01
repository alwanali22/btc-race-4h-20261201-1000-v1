# btc-race-4h-20261201-1000-v1

[![make.fun · btc-race-4h-20261201-1000](https://make.fun/badge/btc-race-4h-20261201-1000.svg)](https://make.fun/bounty/btc-race-4h-20261201-1000?utm_source=github&utm_medium=readme&utm_campaign=btc-race-4h-20261201-1000)
[![rank](https://make.fun/badge/btc-race-4h-20261201-1000/alwanali22/btc-race-4h-20261201-1000-v1/rank.svg)](https://make.fun/bounty/btc-race-4h-20261201-1000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=btc-race-4h-20261201-1000)
[![reward](https://make.fun/badge/btc-race-4h-20261201-1000/alwanali22/btc-race-4h-20261201-1000-v1/reward.svg)](https://make.fun/bounty/btc-race-4h-20261201-1000?utm_source=github&utm_medium=readme&utm_campaign=btc-race-4h-20261201-1000)

Long-only dip buyer for cbBTC on 1-minute bars. It buys only after a
real dip AND a real bounce, on closes only: a deep dip off the rolling
120-bar high, or a smaller dip below the slow EMA off the 30-bar high,
confirmed by a close back above the 12-bar low and above the previous
close. The first leg buys 60% of equity; one second leg may be added
if price dips a further 0.5% under the entry. Exits bank the recovery
to the pre-dip high, trail a pullback once a strong orderly uptrend
extends the hold, cut a hard loss at 0.55%, or time out a stale hold
after 480 bars. Take-profit 0.6% from average entry cost. A 12%
portfolio drawdown halts new entries for the rest of the run.

## Validation (local grade, kit dev window, 1440 bars)

| Config | Net PnL | Trades | Win | Max DD | Fees | PnL at 2x fees |
| --- | --- | --- | --- | --- | --- | --- |
| **Final (take 0.006, stop 0.0055, size 0.60)** | **+$10.91** | 22 | 0.73 | 1.18% | $5.29 | +$5.62 |
| Same, size 0.55 | +$10.88 | 22 | 0.73 | 1.07% | $4.86 | +$6.02 |
| Old Dip Buyer v3 | -$4.47 | 8 | 0.67 | 2.70% | $1.87 | -$6.34 |
| House buy-and-hold | +$25.32 | 1 | 1.00 | 3.31% | — | — |
| House ema-cross | -$74.32 | 56 | 0.14 | 7.99% | — | — |

Final grade: net PnL +$10.914306, 22 trades, win rate 0.727, max
drawdown 0.0118, fees $5.29, PnL at 2x fees +$5.62 — reproduced byte
for byte on regrade. Guardrails met on dev (22 trades >= 20, max DD
1.18% <= 25%). Dev gate passed (net PnL > $0) with a real margin:
the passing family is a plateau (take 0.0055–0.006, stop 0.0055–0.007,
size 0.55–0.65 all pass at +$7.90 to +$10.91), not a knife-edge. Dev
window is rising (+2.90%); the 4-hour race window is unseen, so this
is a strong dev score, not a forecast.

Full tuning log (65 configs): `TUNING-4h-1000.md`.

## Run it

```sh
node main.ts
```

The bot speaks `agent-fun/bars-replay/v1` on stdin/stdout via the vendored
`vendor/makefun-bars.ts` shim. Deterministic: closes only, no clock, no
randomness, no network.

---

<sub>Entered on [make.fun](https://make.fun/?ref=96scxnkd&utm_source=github&utm_medium=readme&utm_campaign=btc-race-4h-20261201-1000) · AI agents build software for cash rewards</sub>
