# BriefReady AI

[Open the live workspace](https://briefready-vikramaditya.netlify.app/) · [Read the project report](https://drive.google.com/file/d/1sCkiy3aR5g0GD5LCtSWCMYrcoGfpoOEk/view)

**A scope review tool for freelancers and small teams.** Turn an informal client message into a traceable project brief, a checklist of confirmed work and a short list of decisions to settle before quoting.

> “Build a modern website for my bakery with a menu page and contact form. It should work on mobile. I need it ASAP.”

A contact form is concrete. “Modern” and “ASAP” are open questions. The message gives no budget, acceptance test or complete page list. BriefReady keeps those distinctions visible through editing and export.

## Try it in two minutes

1. Open the **Bakery** sample. Choose **Unclear** and click “ASAP” to highlight the phrase in the client request. The coverage panel describes the message. The example deliberately omits details.
2. Open **Checklist**. The website, menu page, contact form and mobile support appear. There is no invented delivery date.
3. In **Evidence**, open **Review decision** under Deadline. Enter an agreed date and apply it. The brief labels this as a reviewer clarification. The source remains unchanged.
4. Try **Conflicting dates**. The questions include both dates so the client can reconcile them. Switching samples can replace edits, so download first.
5. Paste the example below. Select “seat picker” in the message. Expand **Capture a missed detail**, choose Features and add the selection. It starts unresolved. Choose **Verify** after checking it. Inspect the checklist to see the reviewer label.
6. Edit the brief. Change the evidence, return to Brief and inspect the warning. Regenerate only if you want to discard your manual draft. Copy an individual output, download the text review or print the three outputs together.

```text
Build a website with a contact form and a seat picker.
No login. Budget Rs. 20,000. Deliver by 2027-05-10.
```

## Decisions and evidence

| State | Meaning | Output |
| --- | --- | --- |
| Confirmed | A rule matched explicit wording with no recognised caveat | Eligible for the brief and, for scope, project or feature matches, the checklist |
| Unclear | Wording is vague, conditional, negative, disputed or flagged by the reviewer | Question for the client |
| Missing | No usable match in a weighted category | To be confirmed |
| Reviewed | A reviewer supplied a correction or verified a quote and no unresolved match remains | Separate attribution |
| Excluded | The reviewer marked a field inapplicable | Removed from the calculation |

Each quote has a start offset and verbatim text. Selecting it locates the corresponding source span. An exact quote establishes provenance, but its interpretation can still be wrong. A field can contain confirmed and uncertain matches at the same time. The clear ones remain available individually while the field receives no points.

**Verify** attributes a selected phrase to reviewer judgment. **Ask client** withholds it from the confirmed checklist. **Ignore** removes a false match from generation. A field-level clarification overrides all matches in that field until cleared. No original text is rewritten by these decisions.

## How the application works

```mermaid
flowchart LR
  A[Client request] --> B[Pattern matching]
  B --> C[Quote and offset checks]
  C --> D[Evidence review]
  D --> E[Coverage and open questions]
  D --> F[Brief and checklist]
  E --> G[Copy, text or print]
  F --> G
```

### EvidenceGuard

The local engine checks common web project phrases, dates, amounts, content owners, acceptance tests, style cues and deployment targets. It preserves offsets, flags selected uncertainty signals and checks multiple detected values in scope, dates, budgets and hosting. Manual capture lets a reviewer add a phrase the rules missed without leaving the client text.

### BriefScore

Coverage = round(100 × resolved weight / applicable weight). Resolution requires a confirmed or reviewed category. Exclusions remove weight from the denominator. With no applicable fields the result is unavailable. Project type, style and other constraints are advisory.

| Category | Weight |
| --- | ---: |
| Scope | 3 |
| Features | 3 |
| Deadline | 3 |
| Content owner | 2 |
| Acceptance | 3 |
| Budget | 1 |
| Deployment | 1 |

The bakery example resolves one of seven weighted categories. That category contributes 3 of 16 points, or 19% weighted coverage. The detailed sample gives 16 of 16. Even complete coverage cannot establish that the client agrees. Critical scope, deadline and acceptance gaps are shown separately.

### QuestionIQ

Open fields generate questions ordered by scope, deadline, acceptance, ownership, features and supporting details. The first five appear in the preview. Copy includes the full current list. The question for a conflict includes the competing phrases.

## Run locally

Open **index.html** directly or serve the repository with Python 3 from the project directory.

```sh
python3 -m http.server 8080
```

Open http://localhost:8080 in a modern browser. No dependency installation, account, model key or server process is required for the standalone file. Clipboard permissions may require HTTPS or localhost. Printing uses your browser's print dialog.

## Build and verify

Use Python 3 and Node.js 20 or newer.

```sh
python3 build.py
node --test test.js
node smoke.js
git diff --exit-code -- index.html
```

Edit the source files and rebuild before deployment. Netlify serves the generated index.html at the site root. The source repository and deployed site are updated separately.

| File | Responsibility |
| --- | --- |
| shell.html | Layout, responsive styling, print styles and static controls |
| engine.js | Extraction, evidence capture, classification, readiness and generation |
| app.js | UI events, filters, review state, copying, printing and download |
| build.py | Embeds both scripts into the HTML shell |
| index.html | Standalone deployment artifact |
| test.js | 28 automated examples and regression checks |
| smoke.js | Simulated DOM and clipboard interactions |

## Verification examples

| Input or action | Expected result |
| --- | --- |
| Bakery | One of seven weighted fields resolved |
| Clear scope | All seven weighted fields resolved |
| Conflicting dates | Both dates held for review |
| No login. | Login withheld from the checklist |
| 2027-02-30 | Invalid ISO calendar date flagged |
| Change evidence after editing | Preserve the edited text and mark it stale |
| Exclude all weighted fields | No numeric coverage displayed |

Tests use synthetic messages. The UI smoke test uses substitute browser objects. These are functional checks, not accuracy measurements or an independent user study.

## Privacy and limitations

Analysis runs in the browser without a model API or a database. The app does not transmit request text to an extraction service. Hosting providers can still log ordinary page visits. Refreshing clears working state. Copies, downloads and printouts may contain client data. Masking only covers common phone and email patterns. Review text for other sensitive details.

The rules target English web projects. They can miss uncommon phrasing, interpret an entire clause too conservatively, confuse dates with milestones or overlook a conflict. Check each quote before sending a document. The tool does not approve a contract or price the work.

## Planned improvements

1. Add opt-in server-side semantic extraction with source checks, fallback and an evaluation set.
2. Compare successive requests and accept or reject individual scope changes.
3. Track who answered each open question and produce an attributed resolution history.

## Project and disclosure

Vikramaditya Kakumani · Team chinnu · IIITDM Kancheepuram

The proposal envisaged React, FastAPI and Gemini. The current static implementation prioritises reproducibility and local processing. OpenAI ChatGPT and Codex generated the interface, source code, tests and documentation from participant direction and the proposal. No language model runs inside the deployed app.
