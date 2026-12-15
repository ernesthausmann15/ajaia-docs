---
tags: [feature, stretch]
status: done (branch stretch/export-markdown, merged after live DoD)
---
# Stretch: Export to Markdown

Back to [[00 Home]] · Allowed only after [[Definition of Done]] · Listed in [[Scope and Non-Goals]]

## Why this one
Of the options in the brief (presence, comments, version history, export, richer permissions), export is:
- **Low risk**: read-only, it can't damage data
- **Quick**: about 30–45 minutes
- **Easy to show** in the video
- **Matches the upload feature**: Markdown in, Markdown out

## How
- `GET /api/documents/:id/export?format=md` (anyone with access)
- Server: TipTap JSON → HTML (`generateHTML`) → Markdown (`turndown`)
- Response: `Content-Type: text/markdown`, `Content-Disposition: attachment; filename="<title>.md"`
- Editor menu: **Download → Markdown (.md)**

## Test
Round trip: import `fixtures/sample.md` → export → headings and lists are still there.

## If we skip it
Write it in [[Status - Working vs Incomplete]] under "Next 2–4 hours".
