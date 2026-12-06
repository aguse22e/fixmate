# SLAY HACKS 2026 — Devpost submission draft (DO NOT SUBMIT — draft only)

## Project name

FixMate — AI IT Support Assistant

## Tagline

Describe a computer problem in plain language. Get ranked, step-by-step fixes — from an AI that runs entirely in your browser.

## Overview

Most people know how to describe a computer problem — "my Wi-Fi keeps dropping", "the printer won't print" — but not how to fix it. Search results are generic, forums assume technical knowledge, and AI chatbots need an account, an API key, and your data sent to a server.

FixMate closes that gap. You describe the problem in plain language, and it returns the three most relevant step-by-step troubleshooting guides, ranked by how closely they match what you described. The AI is real and runs entirely on your device: a neural embedding model loaded in the browser understands the meaning of your words and matches them against a curated library of 24 troubleshooting guides covering Wi-Fi, printers, slow PCs, email, display, sound, storage, updates, crashes, passwords, malware warnings, battery, Bluetooth, and deleted files.

There is no account, no API key, and no server. Your words never leave your device. And when nothing matches confidently enough, FixMate says so plainly instead of inventing an answer — because a wrong fix wastes more time than no fix at all.

## Problem

- Everyday computer problems block people who are not technical, and existing help is either too generic (search results) or too demanding (forums, chatbots that need accounts and send your data to a server).
- Many users cannot or will not install software, create accounts, or share data with a cloud AI just to fix their Wi-Fi.

## Solution

FixMate is a single-page web app that works from a static page:

1. Type the problem in plain language, or tap a chip for a common problem.
2. A small neural network running in the browser converts your words into a meaning vector (an embedding).
3. The same model has already embedded every troubleshooting guide. FixMate ranks the guides by cosine similarity and shows the top 3, with an honest match percentage for each.
4. If the best match scores below the confidence threshold, the app says plainly that it found no confident match and suggests how to rephrase — it never invents an answer.

## AI implementation

- **Model:** Xenova/all-MiniLM-L6-v2 (a 23 MB quantized sentence-embedding model, 384 dimensions).
- **Library:** @xenova/transformers v2 (Transformers.js), loaded from CDN as an ES module.
- **How it works:** at load, the model embeds each guide's title and symptom phrases once and the vectors are cached. On submit, the query is embedded the same way, and guides are ranked by cosine similarity. The top 3 are shown with their similarity as a match percentage. A threshold of ~0.30 separates a confident match from the honest "no confident match" state.
- **Privacy by design:** the model downloads from Hugging Face on first load and then runs fully client-side in WebAssembly. No API key, no server, no data leaves the device.
- **Responsible use:** FixMate is retrieval over a fixed, human-written knowledge base — not a general chatbot. Its advice is generic and safe; it never invents brand-specific hotlines or download links, and it refuses to guess when no guide fits.

## Built with

HTML, CSS, vanilla JavaScript, Transformers.js, Xenova/all-MiniLM-L6-v2.

## Demo link

[TODO — paste the GitHub Pages URL after Pages is enabled]

## Repository

[TODO — paste the public GitHub repo URL]

## Video

Demo video (ready to upload to Devpost): `demo-video/fixmate-demo.mp4` — 110 seconds (1:50), 1280×720. Screen recording of the real app (local build, same files as deployed), with caption overlays. Shows: page load and model status, a Wi-Fi query returning ranked fixes, a paraphrase proving semantic matching, category chips, the honest no-confident-match state, and the on-device privacy note.

## Try it

Open the demo link, wait for the "AI ready" badge, and try: "wifi keeps disconnecting", "printer won't print", or "laptop is very slow".
