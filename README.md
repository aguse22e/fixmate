# FixMate — AI IT Support Assistant

**SLAY HACKS 2026 entry.** Describe a computer problem in plain language and get ranked, step-by-step fixes — from a real neural network that runs entirely in your browser.

## What it is

Most people can describe a computer problem ("my Wi-Fi keeps dropping", "the printer won't print") but not fix it. FixMate matches your description against a curated library of 24 step-by-step troubleshooting guides covering Wi-Fi, printers, slow PCs, email, display, sound, storage, Windows Update, app crashes, passwords, malware warnings, battery, Bluetooth, and deleted files — and shows the top 3 matches with an honest match percentage for each.

There is no account, no API key, and no server. Your words never leave your device. And when nothing matches confidently enough, FixMate says so plainly instead of inventing an answer.

## How to run

No build step. Either:

- Open `index.html` directly in a browser, or
- Serve the folder statically, e.g. `python3 -m http.server 8000` and open `http://localhost:8000`.

First load downloads the ~23 MB model from Hugging Face (one time; the browser caches it). Wait for the badge to change from "Loading AI model…" to "AI ready — runs on your device", then type a problem or tap a category chip.

## How the AI works

- **Model:** [Xenova/all-MiniLM-L6-v2](https://huggingface.co/Xenova/all-MiniLM-L6-v2) — a 23 MB quantized sentence-embedding model (384 dimensions).
- **Library:** [@xenova/transformers v2.17.2](https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2) (Transformers.js), loaded from CDN as an ES module; the model runs in WebAssembly in the browser.
- **Method:** at load, the model embeds each guide's title + symptom phrases once and the vectors are cached. On submit, your query is embedded the same way (mean pooling, normalised) and guides are ranked by **cosine similarity**. The top 3 are shown with their similarity as a match percentage.
- **Honesty threshold:** if the best match scores below ~0.30, the app shows a "no confident match" state with suggestions (rephrase, describe the symptom, try a chip) instead of guessing.

Verified 6 Dec 2026 with the real model (Node test, 5/5 correct top matches):

| Query | Top match | Score |
| --- | --- | --- |
| wifi keeps disconnecting | Wi-Fi keeps disconnecting | 0.7986 |
| printer won't print | Printer won't print | 0.8404 |
| laptop is very slow | Computer is very slow | 0.7775 |
| forgot my email password | Forgot email or account password | 0.8585 |
| no sound from speakers | No sound from speakers or headphones | 0.7916 |

## Screenshots

Desktop — ranked results for "wifi keeps disconnecting":

![FixMate desktop results](screenshots/desktop-results.png)

Mobile (360 px) — results for "printer won't print":

![FixMate mobile results](screenshots/mobile-results.png)

Desktop — the honest "no confident match" state:

![FixMate no confident match](screenshots/desktop-no-match.png)

## Demo video

`demo-video/fixmate-demo.mp4` (110 s, 1280×720) — screen recording of the real app: a Wi-Fi query returning ranked fixes, a paraphrase proving semantic matching, category chips, the no-confident-match state, and the on-device privacy note.

## Honest limits

- **English only.** The model and the knowledge base are in English.
- **Retrieval, not a general chatbot.** FixMate only answers from its fixed library of 24 human-written guides. It cannot answer questions outside those topics, and it will say so rather than guess.
- **Generic, safe advice only.** No brand-specific hotlines or download links. Anything involving hardware repair, data loss, or a possibly compromised account should go to a qualified technician.
- **First load needs internet** to fetch the library (~23 MB model + tokenizer) from the CDN / Hugging Face. After that, everything runs on-device.

## Files

- `index.html` — page structure
- `app.js` — model loading, embedding, ranking, rendering (user text via `textContent` only — no `innerHTML` for user-supplied text)
- `kb.js` — the 24-guide knowledge base
- `styles.css` — light, professional, mobile-first styling
- `SUBMISSION_DRAFT.md` — ready-to-paste Devpost submission text
