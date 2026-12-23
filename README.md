# BriefReady AI
 
[Open BriefReady](https://briefready-vikramaditya.netlify.app/)

Vikramaditya Kakumani · chinnu

Open index.html in a modern browser or deploy it as a static site. The app needs no credentials, model API, server, analytics or external resources. Start with the bakery example. Select a quote to inspect its location. Review a decision, add a clarification and switch to Brief, Checklist or Questions to edit and copy your output. Download review exports plain text.

## Reproduce
Run python3 build.py to assemble index.html from shell.html, engine.js and app.js. Run node --test test.js and node smoke.js with Node 20+. The latter uses simulated DOM and clipboard objects, not a real browser. No installation is needed.

## Method
Local English pattern matching extracts source spans. The client message remains visible. Common exclusions, tentative language and multiple detected dates are held for review. A manually supplied note overrides the category in the generated output and is labeled as reviewer input. Notes do not change the original request. Copy unsaved work before leaving the tab.

Scope, features, deadline and acceptance weigh three points each. Content owner weighs two. Budget and deployment weigh one each. Excluding a field removes its weight. Only fully confirmed and reviewer-resolved fields earn points. A coverage score is not client approval.

## Limits
The extractor can miss unfamiliar phrasing or classify a phrase incorrectly. It cannot reliably interpret dates, amounts, negation, contextual meaning or whether requirements are complete. The mask is best effort. Check for sensitive information. Clipboard access depends on browser permissions. Use downloaded text or select manually if copying fails.

## Development disclosure
OpenAI ChatGPT / Codex generated the application code, interface, tests and documentation from the proposal and user directions. This implementation does not call an AI model at runtime.
