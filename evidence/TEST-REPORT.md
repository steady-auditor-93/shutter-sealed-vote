# Test report — shutter-sealed-vote (Chiado, 2026-12-21)

- Started: 2026-12-20T21:32:45.295Z · Finished: 2026-12-20T21:41:30.790Z
- API base: https://shutter-api.chiado.staging.shutter.network/api
- End-to-end runs: **24** ballots across 4 elections · decrypted correctly: **24/24** · failures: 0
- Local encrypt latency: min 95ms / avg 170ms / max 389ms
- Local decrypt latency: min 28ms / avg 72ms / max 182ms
- Identity registration latency (ms): [1453, 224, 173, 197]
- Key fetch after reveal (ms, incl. retries): [7848, 15544, 1264, 1840]
- API calls: 20 · non-2xx responses: 4 (pre-reveal key rejection + key-release retries, all recovered)

## Elections

### Election 0
- Identity: `0x4f1839a33048db13000c1b865ff02b927949e2d8c8e1cab2d2f09d526ea815a8` (eon 16, prefix `0x8ba2e33fd0f4f0de391007d809c59d33aefe6d91a8b1fc1d195ce700d4c04295`)
- Registration tx: [0xd7a83d29cef9529a3b648e928b633977bd52cfb18467546e88d02ff9ee9fc923](https://gnosis-chiado.blockscout.com/tx/0xd7a83d29cef9529a3b648e928b633977bd52cfb18467546e88d02ff9ee9fc923)
- Reveal timestamp: 1797802440 · key attempts: 2 · identity match (register vs encryption-data): True
- Pre-reveal key request: obtained=False — GET /time/get_decryption_key -> HTTP 400: {"description":"identity has not been registerd yet","statusCode":400}
- API cross-check (/decrypt_commitment): {'decrypted': 'Alpha', 'match': True, 'ms': 2079}
- Tally: {'Alpha': 3, 'Beta': 2, 'Gamma': 1} · plaintext control: {'Alpha': 3, 'Beta': 2, 'Gamma': 1} · match: True
- Ballots matched: 6/6 · ciphertext size: 161 bytes

### Election 1
- Identity: `0x82e93e5311e2bb2b8d9cc060f1f55e53fd15df3fdc6b1d93faca392bf1f582b8` (eon 16, prefix `0xa694dc5c752d6079b00bbf0644959867e54e0b3acf34716369576a60245fc47e`)
- Registration tx: [0x8667e6c62fc35d308f7949242ae3218ab34319a860d3ad0bfaffe08a76f2942d](https://gnosis-chiado.blockscout.com/tx/0x8667e6c62fc35d308f7949242ae3218ab34319a860d3ad0bfaffe08a76f2942d)
- Reveal timestamp: 1797802558 · key attempts: 3 · identity match (register vs encryption-data): True
- API cross-check (/decrypt_commitment): {'decrypted': 'Gamma', 'match': True, 'ms': 1985}
- Tally: {'Alpha': 1, 'Beta': 2, 'Gamma': 3} · plaintext control: {'Alpha': 1, 'Beta': 2, 'Gamma': 3} · match: True
- Ballots matched: 6/6 · ciphertext size: 161 bytes

### Election 2
- Identity: `0x54fdadee1db9bf6c2ad328b6c7de23407439177445a5125e140d44113c521bbc` (eon 16, prefix `0xc6c39155ebfa4a7535ba6565a349c177c1702160a0828e7c317161995b62a195`)
- Registration tx: [0x6ad4e29d0abcf0e53a75b840b229c25c3ba96300ce40e0b6d2af42474f66ae7a](https://gnosis-chiado.blockscout.com/tx/0x6ad4e29d0abcf0e53a75b840b229c25c3ba96300ce40e0b6d2af42474f66ae7a)
- Reveal timestamp: 1797802713 · key attempts: 1 · identity match (register vs encryption-data): True
- API cross-check (/decrypt_commitment): {'decrypted': 'Beta', 'match': True, 'ms': 1961}
- Tally: {'Alpha': 2, 'Beta': 3, 'Gamma': 1} · plaintext control: {'Alpha': 2, 'Beta': 3, 'Gamma': 1} · match: True
- Ballots matched: 6/6 · ciphertext size: 161 bytes

### Election 3
- Identity: `0xa59616ed4dac3cc1466a4631bfb000d3db0e7fc9ff56cb48b7f26921abd6d7de` (eon 16, prefix `0xe2adca18678b91b10bccfdd7b253f633f3a0d99f4c2fefe8b76a49aff28db0f5`)
- Registration tx: [0x9df9b48f1c6f5d66f4bfbdfe491f41a7db7a0ca6132240232ed7b31b8c85a2d2](https://gnosis-chiado.blockscout.com/tx/0x9df9b48f1c6f5d66f4bfbdfe491f41a7db7a0ca6132240232ed7b31b8c85a2d2)
- Reveal timestamp: 1797802884 · key attempts: 1 · identity match (register vs encryption-data): True
- API cross-check (/decrypt_commitment): {'decrypted': 'Alpha', 'match': True, 'ms': 1467}
- Tally: {'Alpha': 3, 'Beta': 1, 'Gamma': 2} · plaintext control: {'Alpha': 3, 'Beta': 1, 'Gamma': 2} · match: True
- Ballots matched: 6/6 · ciphertext size: 161 bytes

Full machine-readable log: `test-runs.json` in this folder.
