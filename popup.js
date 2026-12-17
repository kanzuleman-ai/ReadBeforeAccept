const scanButton = document.getElementById("scanButton");
const statusText = document.getElementById("status");
const results = document.getElementById("results");
const riskLevel = document.getElementById("riskLevel");
const riskSummary = document.getElementById("riskSummary");
const riskIcon = document.getElementById("riskIcon");
const flagsContainer = document.getElementById("flags");

const explanations = {
  data_sharing: "The company may disclose or transfer information about you to other organizations.",
  tracking: "Your activity or device may be monitored to build usage profiles or measure behavior.",
  auto_renewal: "A subscription or plan may renew automatically, potentially charging you again.",
  no_refunds: "You may not be able to get your money back after a purchase or cancellation.",
  arbitration: "Disputes may have to go through private arbitration instead of a court case.",
  content_rights: "You may be granting the service permission to use, modify, distribute, or display content you submit.",
  camera: "The service may request access to your device camera.",
  microphone: "The service may request access to your microphone or audio recordings.",
  contacts: "The service may access or upload people saved in your contacts.",
  location: "The service may collect or use your precise or approximate location."
};

const labels = {
  data_sharing: "Data selling or sharing",
  tracking: "Tracking",
  auto_renewal: "Automatic renewal",
  no_refunds: "No refunds",
  arbitration: "Arbitration",
  content_rights: "Content rights",
  camera: "Camera access",
  microphone: "Microphone access",
  contacts: "Contacts access",
  location: "Location access"
};

const severity = {
  data_sharing: "high", tracking: "medium", auto_renewal: "medium",
  no_refunds: "medium", arbitration: "medium", content_rights: "high",
  camera: "high", microphone: "high", contacts: "high", location: "high"
};

// Patterns describe affirmative clauses. A nearby negation suppresses a match.
const detectors = [
  {
    key: "data_sharing",
    patterns: [
      /\b(?:sell|rent|lease|trade|monetiz\w*)\b.{0,75}\b(?:personal\s+)?(?:data|information|details)\b/i,
      /\b(?:share|disclose|provide|transfer|make available)\b.{0,85}\b(?:personal\s+)?(?:data|information|details)\b.{0,65}\b(?:third[- ]part(?:y|ies)|partners?|advertisers?|brokers?)\b/i,
      /\b(?:third[- ]part(?:y|ies)|partners?|advertisers?)\b.{0,65}\b(?:data|information)\b/i
    ],
    negatives: /\b(?:do not|don't|does not|doesn't|never|will not|won't|shall not|cannot|can't|not)\b.{0,45}\b(?:sell|rent|lease|trade|share|disclose|provide|transfer)\b/i
  },
  {
    key: "tracking",
    patterns: [
      /\b(?:track|tracking|monitor|monitoring|record|recording)\b.{0,65}\b(?:your\s+)?(?:activity|behavior|browsing|location|usage|movements?)\b/i,
      /\b(?:cookies|web beacons|pixels|device identifiers)\b.{0,90}\b(?:track|tracking|monitor|collect|advertis\w*)\b/i,
      /\b(?:collect|use)\b.{0,55}\b(?:browsing|usage|device)\s+(?:data|information)\b/i
    ],
    negatives: /\b(?:do not|don't|does not|doesn't|never|will not|won't|shall not|not)\b.{0,35}\b(?:track|monitor|record)\b/i
  },
  {
    key: "auto_renewal",
    patterns: [
      /\b(?:automatically|auto(?:matic)?ally)\s+(?:renew|renewed|renews|renewing)\b/i,
      /\b(?:subscription|membership|plan)\b.{0,70}\b(?:renews?|renewal)\b.{0,50}\b(?:automatically|each month|annually|yearly)\b/i,
      /\b(?:recurring|repeating)\s+(?:billing|payments?|charges?)\b/i
    ],
    negatives: /\b(?:does not|doesn't|do not|don't|will not|won't|not)\b.{0,35}\b(?:automatically\s+)?renew/i
  },
  {
    key: "no_refunds",
    patterns: [
      /\b(?:no|non[- ]?)\s*refunds?\b/i,
      /\b(?:all\s+)?sales\s+are\s+final\b/i,
      /\b(?:refunds?|returns?)\b.{0,55}\b(?:not available|not permitted|will not be issued|are not provided)\b/i
    ],
    negatives: /\b(?:refunds?|returns?)\b.{0,40}\b(?:available|provided|accepted|permitted|issued)\b/i
  },
  {
    key: "arbitration",
    patterns: [
      /\b(?:binding|mandatory)\s+arbitration\b/i,
      /\b(?:disputes?|claims?)\b.{0,80}\b(?:resolved|settled|decided)\b.{0,45}\barbitration\b/i,
      /\bagree\s+to\s+arbitrat(?:e|ion)\b/i
    ],
    negatives: /\b(?:no|not|required to opt out of)\b.{0,25}\b(?:binding|mandatory)?\s*arbitration\b/i
  },
  {
    key: "content_rights",
    patterns: [
      /\b(?:grant|give|provide)\b.{0,55}\b(?:us|company|service|licensor)\b.{0,75}\b(?:license|licence|right)\b/i,
      /\b(?:royalty[- ]free|perpetual|irrevocable|worldwide)\b.{0,55}\b(?:license|licence|right)\b/i,
      /\b(?:use|reproduce|modify|distribute|display|publish)\b.{0,55}\b(?:content|user content|submissions|uploads)\b/i
    ],
    negatives: /\b(?:do not|don't|does not|doesn't|will not|won't|no)\b.{0,40}\b(?:claim|take|receive|obtain|use)\b/i
  },
  {
    key: "camera",
    patterns: [/\b(?:access|use|permission to use|enable)\b.{0,35}\bcamera\b/i, /\bcamera\s+(?:access|permission|permissions)\b/i],
    negatives: /\b(?:do not|don't|does not|doesn't|never|will not|won't|no)\b.{0,30}\b(?:access|use|require|request)\b.{0,20}\bcamera\b/i
  },
  {
    key: "microphone",
    patterns: [/\b(?:access|use|permission to use|enable)\b.{0,35}\b(?:microphone|mic)\b/i, /\b(?:microphone|mic)\s+(?:access|permission|permissions)\b/i],
    negatives: /\b(?:do not|don't|does not|doesn't|never|will not|won't|no)\b.{0,30}\b(?:access|use|require|request)\b.{0,20}\b(?:microphone|mic)\b/i
  },
  {
    key: "contacts",
    patterns: [/\b(?:access|upload|collect|sync|import)\b.{0,45}\b(?:your\s+)?contacts\b/i, /\bcontacts\s+(?:access|permission|list)\b/i],
    negatives: /\b(?:do not|don't|does not|doesn't|never|will not|won't|no)\b.{0,30}\b(?:access|upload|collect|sync|import)\b.{0,20}\bcontacts\b/i
  },
  {
    key: "location",
    patterns: [/\b(?:collect|access|use|store|share|track)\b.{0,45}\b(?:precise\s+|approximate\s+|device\s+)?location\b/i, /\blocation\s+(?:data|services|access|permission)\b/i],
    negatives: /\b(?:do not|don't|does not|doesn't|never|will not|won't|no)\b.{0,30}\b(?:collect|access|use|store|share|track)\b.{0,20}\blocation\b/i
  }
];

function splitSentences(text) {
  return text
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+(?=[A-Z0-9“"'(])/)
    .map(s => s.trim())
    .filter(s => s.length >= 20);
}

function isNegated(sentence, detector, match) {
  if (detector.negatives && detector.negatives.test(sentence)) return true;

  // Generic local negation guard: only inspect the words immediately before the matched phrase.
  const before = sentence.slice(0, match.index);
  if (/\b(?:not|never|no|without|don't|doesn't|do not|does not|will not|won't|cannot|can't)\b(?:\s+\w+){0,4}\s*$/i.test(before)) {
    return true;
  }
  return false;
}

function scanText(pageText) {
  const sentences = splitSentences(pageText);
  const found = new Map();

  for (const sentence of sentences) {
    for (const detector of detectors) {
      if (found.has(detector.key)) continue;
      for (const pattern of detector.patterns) {
        const match = pattern.exec(sentence);
        if (match && !isNegated(sentence, detector, match)) {
          found.set(detector.key, {
            key: detector.key,
            sentence: sentence.length > 420 ? sentence.slice(0, 417) + "…" : sentence,
            severity: severity[detector.key]
          });
          break;
        }
      }
    }
  }
  return [...found.values()];
}

function renderResults(flags) {
  results.hidden = false;
  flagsContainer.replaceChildren();

  if (flags.length === 0) {
    riskLevel.textContent = "No red flags found";
    riskSummary.textContent = "No clauses matched the checks in this scan.";
    riskIcon.textContent = "✓";
    riskIcon.className = "risk-icon";
    const empty = document.createElement("div");
    empty.className = "empty";
    const strong = document.createElement("strong");
    strong.textContent = "No red flags found";
    const p = document.createElement("p");
    p.textContent = "This does not mean the page is safe or risk-free. The scanner may miss wording or context.";
    empty.append(strong, p);
    flagsContainer.append(empty);
    return;
  }

  const high = flags.filter(f => f.severity === "high").length;
  const medium = flags.filter(f => f.severity === "medium").length;
  const level = high >= 2 || (high >= 1 && flags.length >= 4) ? "High" :
    high >= 1 || medium >= 2 ? "Medium" : "Low";
  riskLevel.textContent = `${level} risk`;
  riskSummary.textContent = `${flags.length} clause type${flags.length === 1 ? "" : "s"} matched.`;
  riskIcon.textContent = level === "High" ? "!" : level === "Medium" ? "⚠" : "i";
  riskIcon.className = `risk-icon ${level.toLowerCase()}`;

  for (const flag of flags) {
    const card = document.createElement("article");
    card.className = "flag";
    const top = document.createElement("div");
    top.className = "flag-top";
    const heading = document.createElement("h3");
    heading.textContent = labels[flag.key];
    const pill = document.createElement("span");
    pill.className = `pill ${flag.severity}`;
    pill.textContent = `${flag.severity} concern`;
    top.append(heading, pill);

    const quote = document.createElement("p");
    quote.className = "match";
    quote.textContent = `“${flag.sentence}”`;

    const explanation = document.createElement("p");
    explanation.className = "explanation";
    explanation.textContent = explanations[flag.key];

    card.append(top, quote, explanation);
    flagsContainer.append(card);
  }
}

scanButton.addEventListener("click", async () => {
  scanButton.disabled = true;
  statusText.textContent = "Scanning the visible page text…";
  results.hidden = true;

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) throw new Error("No active tab was found.");

    const injection = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        const root = document.body || document.documentElement;
        if (!root) return "";
        const clone = root.cloneNode(true);
        clone.querySelectorAll("script, style, noscript, svg, canvas, iframe, nav, footer, header, form, button").forEach(el => el.remove());
        return (clone.innerText || clone.textContent || "").slice(0, 250000);
      }
    });

    const pageText = injection?.[0]?.result || "";
    if (!pageText.trim()) throw new Error("No readable page text was found. Try a normal webpage with visible terms text.");
    const flags = scanText(pageText);
    renderResults(flags);
    statusText.textContent = `Scanned ${pageText.length.toLocaleString()} characters from this page.`;
  } catch (error) {
    statusText.textContent = error?.message || "Could not scan this page. Try another tab.";
  } finally {
    scanButton.disabled = false;
  }
});