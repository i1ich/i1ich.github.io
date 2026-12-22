# Tests

Node 20 or newer. No dependencies to install.

```
node --test                       # all tests
SEED=42 node --test               # other random inputs (PowerShell: $env:SEED=42; node --test)
node tests/generate-vectors.mjs   # rewrite tests/vectors/cobro.jsonl after changing the model
```

CI (`.github/workflows/checks.yml`) runs the same tests on every push to `main` and every pull request.
It also fails if `cobro.jsonl` is not what the model produces.

## How Cobro QR is checked

A wrong digit or an unreadable link means a payment goes wrong, so its rules are checked against a separate model.

| File | Role |
|---|---|
| `cobro-qr.html`, between `core:start` and `core:end` | The rules themselves: link format, amount, required fields, page address. No DOM, no network. |
| `model.mjs` | The same encoding, field and amount rules written a second time, in a different way. |
| `vectors/cobro.jsonl` | Known cases: input, expected output, category tag. **Generated, do not edit.** For page addresses and link parsing, the expected values are written by hand in `generate-vectors.mjs`. |
| `vectors/published-links.jsonl` | Links made by the version that was live before these tests existed. **Never change these**: people have printed QR codes in this format. |
| `cobro.test.mjs` | Runs the vectors, then compares page and model on random inputs. |
| `site.test.mjs` | All pages: anchors and local files exist, ids are unique, scripts parse, CDN scripts have an integrity hash, headings are in order. |

To change a rule: change `model.mjs`, regenerate the vectors, then change `cobro-qr.html` until the tests pass.
If a test finds a mismatch, add that input to `generate-vectors.mjs`.

## What the tests do not prove

- The model is a second opinion, not a formal proof.
- The QR image comes from the `qrcodejs` library. Scan a downloaded QR with a phone after changing that part.
- Layout, clipboard, the share menu and animations need a check in a browser.
- Whether an account number exists. The page cannot know; the payer confirms the holder's name in their bank.
- External links (LinkedIn, GitHub, CloudFront) are not requested.
