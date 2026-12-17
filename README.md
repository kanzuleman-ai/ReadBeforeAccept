# ReadBeforeAccept

A lightweight Chrome extension (Manifest V3) that scans the visible text of the active webpage for potentially risky terms and privacy clauses.

## Features

- Runs locally in the browser; no server, API key, external library, or network request.
- Scans page text after the user clicks **Scan this page**.
- Checks for:
  - Data selling or sharing
  - Tracking and monitoring
  - Automatic renewal / recurring billing
  - No-refund language
  - Binding or mandatory arbitration
  - Rights or licences over user-submitted content
  - Camera, microphone, contacts, and location access
- Shows a risk level, a matching sentence, and a short plain-language explanation for each detected category.
- Attempts to ignore common negated statements, such as “We do not sell your personal information.”
- Uses “No red flags found” rather than claiming a page is safe.

## Install in Chrome

1. Unzip `ReadBeforeAccept.zip`.
2. Open `chrome://extensions`.
3. Turn on **Developer mode**.
4. Select **Load unpacked**.
5. Choose the unzipped `ReadBeforeAccept` folder (the folder containing `manifest.json`).
6. Open a terms/privacy page and click the extension icon.
7. Click **Scan this page**.

## Demo

Open `demo/sample-terms.html` in Chrome (or serve it locally), click the extension icon, and scan the page. The sample deliberately includes several positive and negative examples.

## Permissions

- `activeTab`: grants temporary access to the current tab after the user invokes the extension.
- `scripting`: allows the popup to inject a small text-extraction function into that tab.

No host permissions are requested. The extension does not persist page text, contact a remote service, or transmit scan results.

## How detection works

The scanner splits extracted text into sentence-like segments and applies local regular expressions. A category is reported at most once, using the first matching sentence. Common explicit negations are checked before a match is accepted.

This is a heuristic, not a semantic or legal analysis. Wording can be ambiguous, negation can be complex, and page layouts can affect text extraction. A match means “review this clause,” not that a company is necessarily acting unlawfully or unfairly.

## Risk level

The displayed Low / Medium / High label is a simple heuristic based on the number and severity of matched categories. It is not a legal, financial, or security rating.

## Disclaimer

ReadBeforeAccept is provided for informational and educational purposes only. It is not legal advice and does not replace reading the complete agreement or consulting a qualified professional. It can produce false positives and false negatives. “No red flags found” means only that this scan did not match its current patterns; it does **not** mean the terms are safe.

## Project structure

```text
ReadBeforeAccept/
├── manifest.json
├── popup.html
├── popup.css
├── popup.js
├── README.md
├── icons/
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── demo/
    └── sample-terms.html
```
