import test from "node:test";
import assert from "node:assert/strict";
import { scoreToken, priceCheck, isSolanaAddress, buildMemo } from "../src/agent.js";

test("validates Solana addresses", () => {
  assert.equal(isSolanaAddress("EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v"), true);
  assert.equal(isSolanaAddress("not an address"), false);
});
test("thin liquidity + live mint authority = AVOID", () => {
  const r = scoreToken({ priceUsd: 0.01, liquidityUsd: 500, volume24hUsd: 100, fdvUsd: 1e8, mintAuthority: "x", freezeAuthority: "y", poolCount: 1 });
  assert.equal(r.verdict, "AVOID"); assert.ok(r.findings.every(f => f.source));
});
test("deep liquidity, authorities renounced = PROCEED_WITH_CARE", () => {
  const r = scoreToken({ priceUsd: 1, liquidityUsd: 5e6, volume24hUsd: 1e6, fdvUsd: 4e10, mintAuthority: null, freezeAuthority: null, poolCount: 12 });
  assert.equal(r.verdict, "PROCEED_WITH_CARE");
});
test("price check blocks wide quote gap", () => {
  assert.equal(priceCheck({ marketPriceUsd: 100, quotePriceUsd: 101 }).ok, true);
  assert.equal(priceCheck({ marketPriceUsd: 100, quotePriceUsd: 110 }).ok, false);
  assert.equal(priceCheck({ marketPriceUsd: null, quotePriceUsd: 1 }).ok, false);
});
test("memo carries attribution and data mode", () => {
  const m = buildMemo({ address: "x", dataMode: "sample-fixture-not-live", priceUsd: 1, liquidityUsd: 1e6, poolCount: 3 });
  assert.match(m.attribution, /CoinGecko/); assert.equal(m.dataMode, "sample-fixture-not-live");
});
test("unverified authorities are never reported as renounced", () => {
  for (const input of [
    { priceUsd: 1, liquidityUsd: 5e6, poolCount: 12 },
    { priceUsd: 1, liquidityUsd: 5e6, poolCount: 12, mintAuthority: null, freezeAuthority: null, rpcError: "mint account not parsed" },
  ]) {
    const r = scoreToken(input);
    assert.ok(r.findings.some(f => /not verified/.test(f.text)));
    assert.ok(!r.findings.some(f => /renounced or absent/.test(f.text)));
  }
});
