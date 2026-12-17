# Mid-Session: 30 Days as a Chinese Bond Trader

**English** | [中文](README.zh.md)

**Version: 1.0.0 · 2026-12-14**

A stand-alone browser simulation game. You spend 30 trading days on the fixed-income proprietary desk of a fictional securities firm, handling interbank bond quote requests (RFQ) and exchange-listed CGB limit orders. Market prints, institutions, bond codes, credit-event shocks and fill probabilities are all synthetic; the game does not connect to any real market.

![Interbank RFQ screen](preview-interbank.png)

Gameplay boundaries and the market state machine are documented in [Gameplay and market model spec](GAMEPLAY_SPEC.md) (Chinese); changes in this release are in [Changelog](CHANGELOG.md) (Chinese).

## Getting started

1. Download or clone the whole project directory, keeping `index.html`, `market-engine.js` and `case-library.js` in the same directory.
2. Open `index.html` in a modern browser. No dependencies, accounts or network connection needed.
3. When "saved locally" appears in the top-right corner, the current career and case records are saved to this browser's local storage.

Some browsers restrict storage for local files opened directly. If the page shows "storage unavailable", start a local static server in the project directory and open `http://localhost:8000`:

```sh
# Windows
py -m http.server 8000

# macOS / Linux
python3 -m http.server 8000
```

This is only an optional way to run it; the game itself does not depend on Python. A career saved by an older version is migrated on the first successful save, keeping its history. Saves may be kept separately when the browser, user profile, URL or project path changes; clearing browser data deletes the local save. There is no cloud account or cross-device sync.

## The 30-day loop

1. **Pre-open prep**: pick one of broker calls, curve review, risk plan; check the daily objective.
2. **Intraday trading**: handle 4 interbank RFQs, or switch to the exchange to submit limit orders, advance the market tape, or cancel orders.
3. **Close and settlement**: review P&L, fills, risk and objective progress; cash, positions and client relationships carry over to the next day.
4. **Stage progression**: newcomer shadowing → independent quoting → portfolio review; every 5 trading days you may pick one permanent upgrade.
5. **Career rating**: weekly objectives add extra challenge; after 30 days a rating is generated from returns, risk discipline, client relationships and weekly reviews.

## Chinese bond market gameplay

- **Interbank**: handle synthetic RFQs in government bonds and policy-bank bonds; choose clean price and reply size; client rules plus random noise decide whether a trade fills.
- **Exchange**: submit limit orders on a simplified SSE public-issuance CGB order book. The model shows queue position, partial fills, cancels and a simulated market tape; at most 6 related actions per day.
- **Unified synthetic market state**: market impulses update the 1Y / 5Y / 10Y yield nodes, DR007, a credit-stress gauge and buy/sell flow. The curve, bond prices, trading book and close review all read from the same state.
- **Credit-event transmission**: in each career a four-day synthetic episode is drawn at random on days 11–14, walking through property-issuer liquidity, LGFV refinancing, industrial guarantee disputes or extension/restructuring news and how they transmit differently into the rates market. The player trades rates only; CS01 is not computed.
- **Case drills**: optional practice on duration and price sensitivity, interbank RFQ, exchange book liquidity, and credit-event transmission to rates. Cases are fixed and repeatable and do not affect career scores.
- **Career archive**: review daily records, institution relationships and past careers; archive the current progress before starting a new career.

## Scope of simplification

- All market prints, institutions, bond codes, event paths and fill probabilities are synthetic teaching assumptions — not historical prices, real client behaviour or trading forecasts.
- Price changes use a first-order duration approximation; convexity, real cash flows, actual coupon dates, day-count conventions and settlement cycles are not modelled. Accrued interest is a fixed simulated value.
- Interbank quote tiers, client acceptance ranges and fill rates are game parameters. The exchange order book and matching are a simplified teaching model, not a replica of any exchange system.
- The credit-stress gauge is not a credit spread, default probability or rating transition; this version does not model credit-bond valuation, repo financing, guarantee structures or cross-market custody transfer.
- Rule sources are for market background and do not imply the game implements those rules in full. The game is not investment advice and connects to no market-data or trading system.

## Project files

| File | Purpose |
| --- | --- |
| `index.html` | Game page, trading rounds, career, saves and UI |
| `market-engine.js` | Synthetic market events, yield curve, bond prices and tape direction |
| `case-library.js` | Fixed-scenario teaching cases |
| `GAMEPLAY_SPEC.md` | Gameplay and market-model specification (Chinese) |
| `CHANGELOG.md` | Version history (Chinese) |
| `preview-*.png` | UI preview images |

## Rules and events references

The public sources below were used for market background and event-type research. All numbers and scenarios in the game are synthesised by the project and do not copy any real price path.

- [ChinaMoney: interbank bond products and trading methods](https://www.chinamoney.org.cn/chinese/mgbbcphjy/)
- [ChinaMoney: notice on the 2026 revision of the Interbank Market Bond Trading Rules](https://www.chinamoney.org.cn/chinese/bbzqscjbgz/20260403/3309686.html)
- [Shanghai Stock Exchange: Bond Trading Business Guide No. 1 (revised August 2026)](https://www.sse.com.cn/lawandrules/guide2025/zqznlc/c/c_20260821_10829597.shtml)
- [China Bond Market Reform and Development Report (2025): interbank trading mechanisms](https://www.nafmii.org.cn/yj/scyjyfx/yjbg/202504/202504/P020250423400963204063.pdf)
- [Lianhe Ratings: property issuers and related debt rating watch (public, 2026-11-04)](https://www.lhratings.com/uploads/file/20261111/g5116cbe293_202611110958456af3cbd52e190.pdf)
- [CSC trustee report: issuer offshore rating changes (public, 2026-11-10)](https://static.cninfo.com.cn/finalpage/2026-11-12/1225668469.PDF)
- [Lianhe Ratings: issuer and related debt rating changes (public, 2026-12-11)](https://static.cninfo.com.cn/finalpage/2026-12-11/1225721472.PDF)

## License

The project code and the project's own UI screenshots are released under the [MIT License](LICENSE). The rules, reports, trademarks and other external material linked above remain with their respective owners; they are provided as reference links only and are not re-published with the project.
