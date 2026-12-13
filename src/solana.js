// Solana RPC checks (no key needed): mint/freeze authority of the token mint.
export async function fetchMintAuthorities(address, env = process.env) {
  const rpc = env.SOLANA_RPC_URL || "https://api.mainnet-beta.solana.com";
  try {
    const r = await fetch(rpc, {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "getAccountInfo", params: [address, { encoding: "jsonParsed" }] }),
    });
    const j = await r.json();
    const info = j?.result?.value?.data?.parsed?.info;
    if (!info) return { mintAuthority: null, freezeAuthority: null, rpcError: "mint account not parsed" };
    return { mintAuthority: info.mintAuthority ?? null, freezeAuthority: info.freezeAuthority ?? null };
  } catch (e) {
    return { mintAuthority: null, freezeAuthority: null, rpcError: String(e.message || e) };
  }
}
