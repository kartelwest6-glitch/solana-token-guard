// Solana Token Guard — grounded due-diligence agent.
// Every figure in the memo comes from a CoinGecko response field or a
// Solana RPC response field, and each finding cites its source field.
// No number is invented: missing data is reported as missing.

const BASE58 = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
export const isSolanaAddress = (a) => typeof a === "string" && BASE58.test(a.trim());

export function scoreToken({ priceUsd, liquidityUsd, volume24hUsd, fdvUsd, priceChange24hPct, topHolderPct, mintAuthority, freezeAuthority, poolCount, rpcError }) {
  const findings = [];
  let score = 100;
  const add = (points, severity, text, source) => { score -= points; findings.push({ severity, text, source }); };

  if (rpcError || (mintAuthority === undefined && freezeAuthority === undefined))
    add(10, "medium", `Mint/freeze authority not verified${rpcError ? ` (${rpcError})` : ""}: not treated as renounced.`, "solana_rpc:getAccountInfo");
  else if (mintAuthority) add(25, "high", "Mint authority is still live: supply can be inflated.", "solana_rpc:getAccountInfo.mintAuthority");
  else findings.push({ severity: "ok", text: "Mint authority renounced or absent.", source: "solana_rpc:getAccountInfo.mintAuthority" });
  if (!rpcError && freezeAuthority) add(15, "medium", "Freeze authority is still live: holders can be frozen.", "solana_rpc:getAccountInfo.freezeAuthority");

  if (liquidityUsd == null) add(10, "medium", "No liquidity figure returned by CoinGecko onchain pools.", "coingecko:onchain.pools.reserve_in_usd");
  else if (liquidityUsd < 10_000) add(30, "high", `Liquidity is only $${fmt(liquidityUsd)}: exits will slip hard.`, "coingecko:onchain.pools.reserve_in_usd");
  else if (liquidityUsd < 100_000) add(15, "medium", `Liquidity $${fmt(liquidityUsd)} is thin for size.`, "coingecko:onchain.pools.reserve_in_usd");
  else findings.push({ severity: "ok", text: `Liquidity $${fmt(liquidityUsd)} across ${poolCount ?? "?"} pool(s).`, source: "coingecko:onchain.pools.reserve_in_usd" });

  if (volume24hUsd != null && liquidityUsd) {
    const ratio = volume24hUsd / liquidityUsd;
    if (ratio > 5) add(10, "medium", `24h volume is ${ratio.toFixed(1)}x liquidity: churn/wash-trading pattern.`, "coingecko:onchain.pools.volume_usd.h24");
  }
  if (fdvUsd != null && liquidityUsd && fdvUsd / liquidityUsd > 100)
    add(15, "medium", `FDV/liquidity is ${(fdvUsd / liquidityUsd).toFixed(0)}x: valuation far ahead of exit depth.`, "coingecko:onchain.token.fdv_usd");
  if (topHolderPct != null && topHolderPct > 20)
    add(20, "high", `Top holder controls ${topHolderPct.toFixed(1)}% of supply.`, "coingecko:onchain.token.top_holders");
  if (priceChange24hPct != null && Math.abs(priceChange24hPct) > 50)
    add(10, "medium", `24h move of ${priceChange24hPct.toFixed(1)}%: chasing momentum risk.`, "coingecko:coins.markets.price_change_percentage_24h");
  if (priceUsd == null) add(10, "medium", "No CoinGecko price found for this token.", "coingecko:onchain.token.price_usd");

  score = Math.max(0, Math.min(100, score));
  const verdict = score >= 75 ? "PROCEED_WITH_CARE" : score >= 45 ? "CAUTION" : "AVOID";
  return { score, verdict, findings };
}

export function priceCheck({ marketPriceUsd, quotePriceUsd, maxGapPct = 2 }) {
  if (!(marketPriceUsd > 0) || !(quotePriceUsd > 0)) return { ok: false, gapPct: null, reason: "Missing market or quote price; refusing to bless the trade." };
  const gapPct = ((quotePriceUsd - marketPriceUsd) / marketPriceUsd) * 100;
  const ok = Math.abs(gapPct) <= maxGapPct;
  return { ok, gapPct: round(gapPct), reason: ok ? `Quote within ${maxGapPct}% of CoinGecko market price.` : `Quote is ${gapPct.toFixed(2)}% away from CoinGecko market price (limit ${maxGapPct}%): flag/block.` };
}

const fmt = (n) => Number(n).toLocaleString("en-US", { maximumFractionDigits: 0 });
const round = (n) => Math.round(n * 100) / 100;

export function buildMemo(input) {
  const { score, verdict, findings } = scoreToken(input);
  return {
    agent: "solana-token-guard",
    token: input.address ?? input.id ?? "unknown",
    symbol: input.symbol ?? null,
    generatedAt: new Date().toISOString(),
    dataMode: input.dataMode ?? "live",
    score, verdict,
    figures: {
      priceUsd: input.priceUsd ?? null, liquidityUsd: input.liquidityUsd ?? null,
      volume24hUsd: input.volume24hUsd ?? null, fdvUsd: input.fdvUsd ?? null,
      priceChange24hPct: input.priceChange24hPct ?? null, poolCount: input.poolCount ?? null,
    },
    findings,
    attribution: "Data by CoinGecko API; onchain account data via Solana RPC.",
    disclaimer: "Research aid, not financial advice. Verify before trading.",
  };
}
