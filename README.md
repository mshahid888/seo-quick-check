# SEO Quick Check

A free Chrome extension (Manifest V3) that gives a one-click on-page SEO check for any web page: title, meta description, headings, images, links, canonical tag and viewport tag, plus a simple 0–100 score.

All analysis runs locally in your browser. The extension collects no data, sends nothing anywhere, and makes no network requests. See [PRIVACY.md](PRIVACY.md).

Made by [Digital Werk](https://digitalwerkk.de) — a digital agency for SEO, web design and video editing. Need help with SEO? Visit [digitalwerkk.de](https://digitalwerkk.de).

## What it checks

When you click the extension on a page, it reports:

- **Title** — text and character count
- **Meta description** — text and character count
- **H1 headings** — how many, and their text
- **H2 headings** — how many
- **Images** — total count and how many are missing alt text
- **Links** — internal vs external link counts
- **Canonical tag** — present or missing
- **Viewport meta tag** — present or missing
- **Word count**

## How the score works (0–100)

The score is a simple checklist, not a ranking prediction. A page's search ranking depends on many factors this tool does not measure (content quality, backlinks, competition, and more). The rules:

| Check | Points |
|---|---|
| Title present and 30–60 characters | 20 (10 if present but outside that range, 0 if missing) |
| Meta description present and 50–160 characters | 20 (10 if present but outside that range, 0 if missing) |
| Exactly one H1 | 15 (7 if two or more, 0 if none) |
| At least one H2 | 5 |
| Image alt text: all images have alt text (or no images on the page) | 10 (5 if half or fewer are missing alt, 0 if more than half are missing it) |
| Canonical tag present | 10 |
| Viewport meta tag present | 10 |

Word count and link counts are shown for information only and do not affect the score.

## Install (load unpacked)

This extension is not published on the Chrome Web Store yet. To use it:

1. Clone or download this repository.
2. Generate the icons (they are not stored in the repo because the GitHub file API cannot store binary files):
   ```sh
   python3 icons/generate_icons.py
   ```
   Requires Pillow (`pip install Pillow`). This creates `icons/icon16.png`, `icons/icon48.png` and `icons/icon128.png`.
3. Open `chrome://extensions`, switch on **Developer mode**, click **Load unpacked** and select this folder.
4. Click the extension icon on any web page to run the check.

## Files

- `manifest.json` — Manifest V3 definition (permissions: `activeTab` and `scripting` only)
- `popup.html`, `popup.js` — the popup UI and its logic
- `content.js` — the page analysis (pure function `analyzePage`, plus the scoring rules)
- `icons/generate_icons.py` — generates the toolbar icons locally
- `PRIVACY.md` — privacy statement
- `LICENSE` — MIT licence

## Permissions

- `activeTab` — lets the extension run on the tab you click it on.
- `scripting` — lets it inject the analysis script into that tab.

No host permissions, no remote code, no background service worker, no data collection.

## Licence

MIT — see [LICENSE](LICENSE).
