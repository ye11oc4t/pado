const DEFAULT_RPC_URL = "https://api.devnet.solana.com";

function rpcUrl() {
  return process.env.SOLANA_RPC_URL || DEFAULT_RPC_URL;
}

async function rpcCall(method, params = []) {
  const timeoutMs = Number(process.env.SOLANA_RPC_TIMEOUT_MS || 5000);
  const response = await fetch(rpcUrl(), {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: method, method, params }),
    signal: AbortSignal.timeout(timeoutMs)
  });
  if (!response.ok) throw new Error(`Solana RPC returned HTTP ${response.status}`);
  const payload = await response.json();
  if (payload.error) throw new Error(payload.error.message || "Solana RPC error");
  return payload.result;
}

export async function getSolanaStatus() {
  const startedAt = performance.now();
  try {
    const [health, version, slot] = await Promise.all([
      rpcCall("getHealth"),
      rpcCall("getVersion"),
      rpcCall("getSlot", [{ commitment: "confirmed" }])
    ]);
    return { ok: health === "ok", cluster: process.env.SOLANA_CLUSTER || "devnet", slot, version: version?.["solana-core"] || "unknown", latencyMs: Math.round(performance.now() - startedAt) };
  } catch (error) {
    return { ok: false, cluster: process.env.SOLANA_CLUSTER || "devnet", latencyMs: Math.round(performance.now() - startedAt), error: error instanceof Error ? error.message : "Solana RPC unavailable" };
  }
}
