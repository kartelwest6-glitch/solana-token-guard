import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { buildMemo, priceCheck, isSolanaAddress } from "./agent.js";
import { fetchToken } from "./coingecko.js";
import { fetchMintAuthorities } from "./solana.js";

const port = process.env.PORT || 8787;
createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  if (url.pathname === "/api/check") {
    const address = url.searchParams.get("address") || "";
    if (!isSolanaAddress(address)) return json(res, 400, { error: "Invalid Solana address" });
    try {
      const [token, auth] = await Promise.all([fetchToken(address), fetchMintAuthorities(address)]);
      const memo = buildMemo({ ...token, ...auth });
      const quote = Number(url.searchParams.get("quote"));
      if (quote > 0) memo.tradePriceCheck = priceCheck({ marketPriceUsd: token.priceUsd, quotePriceUsd: quote });
      return json(res, 200, memo);
    } catch (e) { return json(res, 502, { error: String(e.message || e) }); }
  }
  const html = await readFile(new URL("../public/index.html", import.meta.url), "utf8");
  res.writeHead(200, { "content-type": "text/html; charset=utf-8" }); res.end(html);
}).listen(port, () => console.log(`Solana Token Guard on http://localhost:${port}`));
const json = (res, code, obj) => { res.writeHead(code, { "content-type": "application/json" }); res.end(JSON.stringify(obj, null, 2)); };
