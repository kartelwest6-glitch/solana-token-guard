# Demo video script (≤3 min) + submission checklist

## Script
- 0:00 Hook: "Agents trade Solana long-tail tokens blind. Token Guard checks first, with receipts."
- 0:15 UI: paste USDC mint, run agent. Show score, findings, each with source field.
- 0:50 Live data: set CoinGecko Demo key, rerun. Point at `dataMode: live-demo`, liquidity summed across pools.
- 1:20 Price-check: enter a quote 10% off market → flagged/blocked. Enter fair quote → passes.
- 1:50 Solana: connect Phantom wallet; show mint/freeze authority findings from live RPC.
- 2:20 CLI/agent use: `node src/cli.js <mint> --quote <price>` JSON memo an agent can consume. `npm test` green.
- 2:45 Close: grounded numbers, no invented figures, sample mode labelled. Data by CoinGecko.

## Shot list for README screenshots
1. UI with verdict card. 2. Findings with source citations. 3. Price-check blocked. 4. CLI JSON memo.

## Submission (Superteam Earn, AI Agents track, deadline 2026-12-15 23:59 UTC)
- [ ] Public GitHub repo under Mario's account kartelwest6-glitch
- [ ] Live demo link or repo link
- [ ] Demo video ≤3 min (YouTube/Loom/X), public link
- [ ] README setup + .env.example (done), CoinGecko/Solana sections (done), 2–4 screenshots
- [ ] CoinGecko attribution visible (done in UI/memo)
- [ ] No API keys committed (check before push)
- [ ] Superteam account + Solana wallet for USDC payout (Mario)
