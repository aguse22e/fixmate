// FixMate — AI IT Support Assistant.
// Real AI: in-browser embeddings (Transformers.js + all-MiniLM-L6-v2).
// The model embeds each guide once at load; the query is embedded on submit;
// guides are ranked by cosine similarity. No server, no API key.
// Security: user text is only ever inserted via textContent, never innerHTML.

import { pipeline, env } from "https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2";

// Keep model files on the Hugging Face hub (default CDN behaviour).
env.allowLocalModels = false;

const MATCH_THRESHOLD = 0.3;
const TOP_RESULTS = 3;

const statusEl = document.getElementById("model-status");
const formEl = document.getElementById("ask-form");
const inputEl = document.getElementById("problem-input");
const askBtn = document.getElementById("ask-btn");
const chipsEl = document.getElementById("chips");
const resultsEl = document.getElementById("results");

let extractor = null;
let guideVectors = []; // [{ guide, vector: Float32Array }]

function setStatus(text, state) {
  statusEl.textContent = text;
  statusEl.dataset.state = state || "";
}

function cosineSimilarity(a, b) {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = text;
  return node;
}

async function loadModel() {
  setStatus("Loading AI model…", "loading");
  try {
    extractor = await pipeline(
      "feature-extraction",
      "Xenova/all-MiniLM-L6-v2"
    );
    guideVectors = [];
    for (const guide of KB) {
      const out = await extractor(guideText(guide), {
        pooling: "mean",
        normalize: true,
      });
      guideVectors.push({ guide, vector: out.data });
    }
    setStatus("AI ready — runs on your device", "ready");
    askBtn.disabled = false;
    inputEl.disabled = false;
    inputEl.focus();
  } catch (err) {
    console.error("Model failed to load:", err);
    setStatus(
      "AI model could not load. Check your connection and reload the page.",
      "error"
    );
  }
}

function rankGuides(queryVector) {
  return guideVectors
    .map(({ guide, vector }) => ({
      guide,
      score: cosineSimilarity(queryVector, vector),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, TOP_RESULTS);
}

function renderResults(ranked, query) {
  resultsEl.replaceChildren();

  const heading = el("h2", null, "Fixes for your problem");
  resultsEl.appendChild(heading);

  const queryLine = el(
    "p",
    "results-query",
    'Showing the closest matches for: "' + query + '"'
  );
  resultsEl.appendChild(queryLine);

  if (ranked.length === 0 || ranked[0].score < MATCH_THRESHOLD) {
    const box = el("div", "no-match");
    box.appendChild(
      el(
        "p",
        null,
        "No confident match found. FixMate only answers from its troubleshooting guides, so it will not guess when nothing fits well enough."
      )
    );
    const tips = el("p", null, "Try one of these:");
    box.appendChild(tips);
    const list = el("ul");
    list.appendChild(
      el("li", null, "Rephrase the problem in different words.")
    );
    list.appendChild(
      el("li", null, "Describe the symptom, not the cause — for example, “screen is black” instead of “graphics card broken”.")
    );
    list.appendChild(
      el("li", null, "Tap a category chip above for a common problem.")
    );
    box.appendChild(list);
    resultsEl.appendChild(box);
    return;
  }

  const list = el("ol", "result-list");
  ranked.forEach((item, index) => {
    const card = el("li", "result-card");

    const head = el("div", "result-head");
    head.appendChild(el("span", "result-rank", String(index + 1)));
    head.appendChild(el("h3", "result-title", item.guide.title));
    head.appendChild(
      el("span", "result-score", Math.round(item.score * 100) + "% match")
    );
    card.appendChild(head);

    const meta = el("p", "result-meta");
    meta.appendChild(el("span", "result-category", item.guide.category));
    meta.appendChild(el("span", null, " · "));
    meta.appendChild(el("span", null, item.guide.time));
    meta.appendChild(el("span", null, " · "));
    meta.appendChild(el("span", null, item.guide.difficulty));
    card.appendChild(meta);

    const steps = el("ol", "result-steps");
    item.guide.steps.forEach((step) => {
      steps.appendChild(el("li", null, step));
    });
    card.appendChild(steps);

    list.appendChild(card);
  });
  resultsEl.appendChild(list);
}

async function ask(query) {
  const trimmed = query.trim();
  if (!trimmed || !extractor) return;

  askBtn.disabled = true;
  inputEl.disabled = true;
  resultsEl.replaceChildren();
  resultsEl.appendChild(el("p", "loading-note", "Finding the closest fixes…"));

  try {
    const out = await extractor(trimmed, {
      pooling: "mean",
      normalize: true,
    });
    const ranked = rankGuides(out.data);
    renderResults(ranked, trimmed);
  } catch (err) {
    console.error("Query failed:", err);
    resultsEl.replaceChildren();
    resultsEl.appendChild(
      el(
        "p",
        "error-note",
        "Something went wrong while analysing your problem. Please try again."
      )
    );
  } finally {
    askBtn.disabled = false;
    inputEl.disabled = false;
    inputEl.focus();
  }
}

formEl.addEventListener("submit", (event) => {
  event.preventDefault();
  ask(inputEl.value);
});

chipsEl.addEventListener("click", (event) => {
  const chip = event.target.closest("[data-query]");
  if (!chip) return;
  inputEl.value = chip.dataset.query;
  ask(chip.dataset.query);
});

loadModel();
