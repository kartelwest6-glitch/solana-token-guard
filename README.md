# 🛡️ Solana Token Guard

**CoinGecko Long Tail Hackathon — AI Agents track.**

An agent that does due diligence on any Solana token before you (or your trading agent) touch it. Paste a token mint; it pulls CoinGecko onchain data (price, FDV, pool liquidity, 24h volume) plus Solana RPC mint/freeze authorities, and returns a scored verdict — **every finding cites the exact data field behind it**. It also price-checks a swap quote against the CoinGecko market price and flags gaps over 2%, so an agent never trades blind.

Built during the hackathon (from 1 Dec 2026). Zero dependencies, Node ≥ 20.

## Run it (30 seconds)

```bash
npm test          # 6 tests
npm run demo      # sample-mode memo, no key needed
npm start         # UI at http://localhost:8787
```

Live data: copy `.env.example` to `.env`, add a free CoinGecko Demo key, then:

```bash
COINGECKO_API_KEY=your_key node src/cli.js EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v --quote 1.05
```

Without a key the agent runs in clearly-labelled sample mode (`dataMode: sample-fixture-not-live`) — sample figures are never presented as live. Solana RPC checks are always live.

## How CoinGecko API is used

- `GET /onchain/networks/solana/tokens/{address}` — symbol, price, FDV.
- `GET /onchain/networks/solana/tokens/{address}/pools` — pool liquidity (`reserve_in_usd`) and 24h volume, summed across pools.
- Demo plan (`x-cg-demo-api-key`) or Pro/Analyst (`x-cg-pro-api-key`, `COINGECKO_PLAN=pro`).
- The scoring engine turns those fields into findings with source citations, e.g. `coingecko:onchain.pools.reserve_in_usd`. Data attributed in UI and memo output, per CoinGecko attribution guide.

## How Solana is used

- Live Solana RPC `getAccountInfo` (jsonParsed) on the token mint: mint authority and freeze authority risk checks.
- Base58 mint-address validation before any call.
- Optional Phantom wallet connect in the UI (`window.solana`), so the guard sits in the user's real wallet flow.
- The price-check guard is designed to sit in front of a Solana swap: quote vs CoinGecko market price, block/flag beyond 2%.

## What it checks

Live mint authority (−25), freeze authority (−15), thin liquidity (<$10k −30, <$100k −15), volume/liquidity churn, FDV/liquidity >100x, top-holder concentration >20%, 24h move >50%, missing price. Verdict: `PROCEED_WITH_CARE` ≥75, `CAUTION` ≥45, else `AVOID`. Missing data lowers the score and is reported as missing — never invented.

## Screenshots

Sample-mode captures (labelled `sample-fixture-not-live` in-frame):

![UI verdict](docs/screenshots/01-ui-verdict.png)
![Findings with source citations](docs/screenshots/02-findings-sources.png)
![Price-check blocked](docs/screenshots/03-price-check-blocked.png)
![CLI memo](docs/screenshots/04-cli-memo.png)

Silent 72-second demo slideshow: `docs/demo-slideshow.mp4` (script for a narrated ≤3 min cut in `docs/DEMO.md`).

## Disclaimer

Research aid, not financial advice.
