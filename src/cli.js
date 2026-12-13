#!/usr/bin/env node
import { buildMemo, priceCheck, isSolanaAddress } from "./agent.js";
import { fetchToken, sampleToken } from "./coingecko.js";
import { fetchMintAuthorities } from "./solana.js";

const args = process.argv.slice(2);
const quoteIdx = args.indexOf("--quote");
const quote = quoteIdx >= 0 ? Number(args[quoteIdx + 1]) : null;
const address = args.find((a) => !a.startsWith("--") && a !== String(quote));

let input;
if (args.includes("--sample") || !address) {
  input = { ...sampleToken(), rpcError: "sample mode, authorities not checked" };
} else {
  if (!isSolanaAddress(address)) { console.error("Invalid Solana address"); process.exit(2); }
  const [token, auth] = await Promise.all([fetchToken(address), fetchMintAuthorities(address)]);
  input = { ...token, ...auth };
}
const memo = buildMemo(input);
if (quote) memo.tradePriceCheck = priceCheck({ marketPriceUsd: input.priceUsd, quotePriceUsd: quote });
console.log(JSON.stringify(memo, null, 2));
