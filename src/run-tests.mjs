// End-to-end sealed-ballot test runs on Chiado via Shutter API.
// 4 elections x 6 ballots = 24 encrypt->reveal->decrypt runs, plus a
// plaintext control tally and a pre-reveal key-request negative test.
import { ShutterApi, CHIADO } from "./api.mjs";
import { encryptBallot, decryptBallot, tally, randomHex32, fromHex } from "./vote.mjs";
import { writeFileSync, mkdirSync } from "node:fs";

const OPTIONS = ["Alpha", "Beta", "Gamma"];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const now = () => Math.floor(Date.now() / 1000);

async function runElection(api, idx, revealDelaySec, votes) {
  const prefix = randomHex32();
  const revealAt = now() + revealDelaySec;
  const reg = await api.registerIdentity(revealAt, prefix);
  const d = reg.data;
  const election = {
    election: idx, identityPrefix: prefix, identity: d.identity, eon: d.eon,
    eonKey: d.eon_key, txHash: d.tx_hash, txUrl: CHIADO.explorerTx(d.tx_hash),
    revealAt, registerMs: reg.ms, ballots: [], failures: [],
  };
  const enc = await api.getDataForEncryption(prefix);
  election.encDataMs = enc.ms;
  election.epochId = enc.data.epoch_id;
  election.identityMatches = enc.data.identity === d.identity;

  for (const [i, choice] of votes.entries()) {
    try {
      const { ciphertext, encryptMs } = await encryptBallot(choice, enc.data);
      election.ballots.push({ voter: `voter-${idx}-${i}`, choice, ciphertext, encryptMs, ciphertextBytes: (ciphertext.length - 2) / 2 });
    } catch (e) { election.failures.push({ stage: "encrypt", voter: i, error: String(e.message).slice(0, 200) }); }
  }

  // Negative test (first election only): key must not be available pre-reveal.
  if (idx === 0) {
    try {
      const early = await api.getDecryptionKey(d.identity);
      election.earlyKey = { obtained: true, status: early.status, note: "UNEXPECTED: key served before reveal time" };
    } catch (e) {
      election.earlyKey = { obtained: false, error: String(e.message).slice(0, 200) };
    }
  }

  const waitMs = Math.max(0, revealAt * 1000 - Date.now()) + 3000;
  await sleep(waitMs);

  let key = null, keyAttempts = 0, keyMs = null;
  const keyT0 = Date.now();
  while (keyAttempts < 30) {
    keyAttempts++;
    try { const k = await api.getDecryptionKey(d.identity); key = k.data.decryption_key; keyMs = Date.now() - keyT0; break; }
    catch { await sleep(5000); }
  }
  election.keyAttempts = keyAttempts; election.keyFetchMs = keyMs;
  election.keyObtained = !!key;
  if (!key) { election.failures.push({ stage: "key", error: "key not obtained after 30 attempts" }); return election; }

  for (const b of election.ballots) {
    try {
      const { choice, decryptMs } = await decryptBallot(b.ciphertext, key);
      b.decrypted = choice; b.decryptMs = decryptMs; b.match = choice === b.choice;
    } catch (e) { b.match = false; election.failures.push({ stage: "decrypt", voter: b.voter, error: String(e.message).slice(0, 200) }); }
  }
  // Cross-check one ballot through the API's own decrypt endpoint.
  try {
    const x = await api.decryptCommitment(d.identity, election.ballots[0].ciphertext);
    const xHex = typeof x.data === "string" ? x.data : x.data.decrypted_message;
    election.apiCrossCheck = { decrypted: fromHex(xHex), match: fromHex(xHex) === election.ballots[0].choice, ms: x.ms };
  } catch (e) { election.apiCrossCheck = { error: String(e.message).slice(0, 200) }; }

  election.tally = tally(election.ballots.map((b) => b.decrypted).filter(Boolean), OPTIONS);
  election.plaintextControl = tally(votes, OPTIONS);
  election.tallyMatchesControl = JSON.stringify(election.tally.counts) === JSON.stringify(election.plaintextControl.counts);
  return election;
}

const api = new ShutterApi();
const voteSets = [
  ["Alpha", "Beta", "Alpha", "Gamma", "Beta", "Alpha"],
  ["Gamma", "Gamma", "Beta", "Alpha", "Gamma", "Beta"],
  ["Beta", "Alpha", "Beta", "Beta", "Gamma", "Alpha"],
  ["Alpha", "Alpha", "Gamma", "Beta", "Alpha", "Gamma"],
];
const delays = [75, 105, 135, 165];
const startedAt = new Date().toISOString();
const elections = [];
for (let i = 0; i < 4; i++) {
  console.log(`election ${i}: registering (reveal in ${delays[i]}s)...`);
  elections.push(await runElection(api, i, delays[i], voteSets[i]));
  console.log(`election ${i}: done, ballots=${elections[i].ballots.length} matches=${elections[i].ballots.filter(b=>b.match).length}`);
}

const allBallots = elections.flatMap((e) => e.ballots);
const stats = {
  runs: allBallots.length,
  matched: allBallots.filter((b) => b.match).length,
  failures: elections.flatMap((e) => e.failures),
  encryptMs: { min: Math.min(...allBallots.map(b=>b.encryptMs)), max: Math.max(...allBallots.map(b=>b.encryptMs)), avg: Math.round(allBallots.reduce((s,b)=>s+b.encryptMs,0)/allBallots.length) },
  decryptMs: { min: Math.min(...allBallots.map(b=>b.decryptMs ?? 0)), max: Math.max(...allBallots.map(b=>b.decryptMs ?? 0)), avg: Math.round(allBallots.reduce((s,b)=>s+(b.decryptMs??0),0)/allBallots.length) },
  registerMs: elections.map((e) => e.registerMs),
  keyFetchMs: elections.map((e) => e.keyFetchMs),
  apiCalls: api.log.length,
  apiErrors: api.log.filter((l) => !l.ok).length,
};
const out = { network: "Chiado testnet", apiBase: CHIADO.baseUrl, startedAt, finishedAt: new Date().toISOString(), options: OPTIONS, elections, stats };
mkdirSync("evidence", { recursive: true });
writeFileSync("evidence/test-runs.json", JSON.stringify(out, null, 2));
console.log(JSON.stringify(stats, null, 2));
