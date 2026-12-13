// CoinGecko client: Demo key (free) or Pro/Analyst key via env.
// Demo:  COINGECKO_API_KEY + COINGECKO_PLAN=demo  -> api.coingecko.com, x-cg-demo-api-key
// Pro:   COINGECKO_API_KEY + COINGECKO_PLAN=pro   -> pro-api.coingecko.com, x-cg-pro-api-key
// No key: sample mode (fixture clearly labelled, never presented as live).

export async function fetchToken(address, env = process.env) {
  const key = env.COINGECKO_API_KEY;
  if (!key) return sampleToken(address);
  const pro = env.COINGECKO_PLAN === "pro";
  const base = pro ? "https://pro-api.coingecko.com/api/v3" : "https://api.coingecko.com/api/v3";
  const headers = pro ? { "x-cg-pro-api-key": key } : { "x-cg-demo-api-key": key };
  const get = async (path) => {
    const r = await fetch(base + path, { headers });
    if (!r.ok) throw new Error(`CoinGecko ${r.status} on ${path}`);
    return r.json();
  };
  const [token, pools] = await Promise.all([
    get(`/onchain/networks/solana/tokens/${address}`),
    get(`/onchain/networks/solana/tokens/${address}/pools?page=1`),
  ]);
  const a = token?.data?.attributes ?? {};
  const poolList = pools?.data ?? [];
  const liquidityUsd = poolList.reduce((s, p) => s + (parseFloat(p.attributes?.reserve_in_usd) || 0), 0);
  const volume24hUsd = poolList.reduce((s, p) => s + (parseFloat(p.attributes?.volume_usd?.h24) || 0), 0);
  return {
    address, symbol: a.symbol ?? null, dataMode: pro ? "live-pro" : "live-demo",
    priceUsd: num(a.price_usd), fdvUsd: num(a.fdv_usd),
    liquidityUsd: poolList.length ? liquidityUsd : null,
    volume24hUsd: poolList.length ? volume24hUsd : null,
    poolCount: poolList.length,
    priceChange24hPct: null, topHolderPct: null,
  };
}

const num = (v) => (v == null || v === "" ? null : Number(v));

// Clearly-labelled fixture so judges can run the full pipeline offline.
// Values are illustrative sample data, NOT live market data.
export function sampleToken(address = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v") {
  return {
    address, symbol: "SAMPLE", dataMode: "sample-fixture-not-live",
    priceUsd: 1.0, liquidityUsd: 4_200_000, volume24hUsd: 900_000,
    fdvUsd: 42_000_000, priceChange24hPct: 0.1, poolCount: 12, topHolderPct: null,
  };
}
