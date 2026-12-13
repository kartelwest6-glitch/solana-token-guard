# Superteam Earn submission — ready to paste

Track: Long Tail AI Agents with CoinGecko Data
Deadline: 2026-12-15 23:59 UTC (17:59 America/Tegucigalpa)
Prizes (individual, per track): 1st $3,000 / 2nd $2,000 / 3rd $1,250 USDC. Contest, not guaranteed pay.

## Title
Solana Token Guard — due-diligence agent for Solana long-tail tokens, powered by CoinGecko

## Description (paste as-is)
Agents trade Solana long-tail tokens blind. Solana Token Guard checks first, with receipts.

Paste any Solana token mint and the agent returns a scored risk verdict where every finding cites the exact data field behind it. It pulls CoinGecko onchain data (price, FDV, pool liquidity summed across pools, 24h volume) via `GET /onchain/networks/solana/tokens/{address}` and `/pools`, and checks live Solana RPC mint/freeze authorities via `getAccountInfo`. It also price-checks a swap quote against the CoinGecko market price and flags gaps over 2%, so an agent never trades on a bad quote.

Checks: live mint authority, freeze authority, thin liquidity, volume/liquidity churn, FDV/liquidity ratio, holder concentration, 24h move, missing price. Missing data lowers the score and is reported as missing — never invented. Without a CoinGecko key it runs in clearly-labelled sample mode (`dataMode: sample-fixture-not-live`); sample figures are never presented as live. Solana RPC checks are always live.

Zero dependencies, Node ≥ 20. `npm test` (6/6), `npm run demo` (sample memo, no key), `npm start` (UI at localhost:8787), CLI JSON memo an agent can consume. Optional Phantom wallet connect in the UI. Data attributed to CoinGecko in UI and memo output. Research aid, not financial advice.

Built during the hackathon (from 1 Dec 2026).

## Links to fill at submission time
- GitHub repo (public, kartelwest6-glitch): _pending Mario authorization to publish_
- Demo video ≤3 min (public link): _upload docs/demo-slideshow.mp4 (72s, silent) or narrated cut per docs/DEMO.md, paste link_
- Live demo link: _optional; repo link acceptable per checklist_

## Verified ready (2026-12-13)
- [x] `npm test` 6/6 re-run 2026-12-13 18:20 UTC; `npm run demo` produces verdict memo
- [x] README setup, .env.example, CoinGecko + Solana sections, attribution
- [x] No API keys in the project tree (searched 2026-12-13)
- [x] Demo script ≤3 min + screenshot shot list (docs/DEMO.md)

## Still needed
- [ ] Mario authorizes publishing the public repo from kartelwest6-glitch
- [x] 4 screenshots in docs/screenshots/ (sample mode labelled in-frame), embedded in README
- [x] Silent 72s demo slideshow docs/demo-slideshow.mp4 ready to upload; narrated ≤3 min cut optional (script docs/DEMO.md)
- [ ] Demo video uploaded public (YouTube/Loom/X) and link pasted here
- [ ] Mario: Superteam account + public Solana wallet for USDC payout (never seed phrase/private key)
- [ ] Mario: free CoinGecko Demo key for the live-data segment (entered by Mario, not committed)
