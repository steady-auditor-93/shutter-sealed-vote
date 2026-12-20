// Shutter API client — Chiado testnet (free, no auth; API account pays gas).
// Endpoints per https://github.com/shutter-network/shutter-api (README, accessed 2026-12-21).
export const CHIADO = {
  baseUrl: "https://shutter-api.chiado.staging.shutter.network/api",
  apiAddress: "0xd150bbf86C686de1a25820A94c2C2397e0bC54ab",
  registry: "0x2693a4Fb363AdD4356e6b80Ac5A27fF05FeA6D9F",
  explorerTx: (h) => `https://gnosis-chiado.blockscout.com/tx/${h}`,
};

export class ShutterApi {
  constructor(net = CHIADO) { this.net = net; this.log = []; }

  async call(method, path, { query, body } = {}) {
    const url = new URL(this.net.baseUrl + path);
    for (const [k, v] of Object.entries(query ?? {})) url.searchParams.set(k, v);
    const t0 = Date.now();
    const res = await fetch(url, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    const ms = Date.now() - t0;
    const text = await res.text();
    let json = null; try { json = JSON.parse(text); } catch {}
    const entry = { method, path, status: res.status, ms, ok: res.ok };
    this.log.push(entry);
    if (!res.ok) {
      const err = new Error(`${method} ${path} -> HTTP ${res.status}: ${text.slice(0, 300)}`);
      err.entry = entry; err.body = json ?? text; throw err;
    }
    const data = json && typeof json === "object" && "message" in json ? json.message : json;
    return { data, raw: json, ms, status: res.status };
  }

  // POST /time/register_identity — API registers on-chain and pays Chiado gas.
  registerIdentity(decryptionTimestamp, identityPrefix) {
    return this.call("POST", "/time/register_identity", { body: { decryptionTimestamp, identityPrefix } });
  }
  getDataForEncryption(identityPrefix, address = this.net.apiAddress) {
    return this.call("GET", "/time/get_data_for_encryption", { query: { address, identityPrefix } });
  }
  getDecryptionKey(identity) {
    return this.call("GET", "/time/get_decryption_key", { query: { identity } });
  }
  decryptCommitment(identity, encryptedCommitment) {
    return this.call("GET", "/decrypt_commitment", { query: { identity, encryptedCommitment } });
  }
}
