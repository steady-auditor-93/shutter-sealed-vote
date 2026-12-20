// Sealed-ballot primitives: ballots are encrypted locally with the Shutter
// SDK; only ciphertexts enter the ballot box. At reveal time the keypers'
// decryption key is fetched and ballots are decrypted locally and tallied.
import { createRequire } from "node:module";
import { randomBytes } from "node:crypto";
const { encryptData, decrypt } = createRequire(import.meta.url)("@shutter-network/shutter-sdk");

export const toHex = (s) => "0x" + Buffer.from(s, "utf8").toString("hex");
export const fromHex = (h) => Buffer.from(h.replace(/^0x/, ""), "hex").toString("utf8");
export const randomHex32 = () => "0x" + randomBytes(32).toString("hex");

export async function encryptBallot(choice, encData) {
  const sigma = randomHex32();
  const t0 = Date.now();
  const ciphertext = await encryptData(toHex(choice), encData.identity, encData.eon_key, sigma);
  return { ciphertext, encryptMs: Date.now() - t0 };
}

export async function decryptBallot(ciphertext, decryptionKey) {
  const t0 = Date.now();
  const plainHex = await decrypt(ciphertext, decryptionKey);
  return { choice: fromHex(plainHex), decryptMs: Date.now() - t0 };
}

export function tally(choices, options) {
  const counts = Object.fromEntries(options.map((o) => [o, 0]));
  const invalid = [];
  for (const c of choices) (c in counts ? counts[c]++ : invalid.push(c));
  return { counts, invalid };
}
