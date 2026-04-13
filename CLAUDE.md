# CLAUDE.md — Cipher Platform

This file provides guidance to Claude Code when working in this repository.

---

## The Company: Cipher

**Tagline:** No decoding required.

**What it is:** A suite of browser-based tools that are simple, minimal versions of apps that are normally hard to use (floor planners, photo editors, PDF editors, background erasers, etc.). The name "Cipher" is intentionally ironic — a cipher is something complex to decode, but these tools require zero learning.

**Brand feel:** Clean, minimal, confident. No clutter, no tutorials needed. Think Linear or Notion in simplicity of feel.

**Status:** Free to use while the tools are being built and validated. Monetization to be decided later.

**Target platform:** Web first. Mobile (iOS/Android) later, only once web tools are validated with real users.

---

## Platform Architecture

**Approach:** Shared design system, independent tools.

- `cipher.css` — the single shared design system (colors, fonts, buttons, nav). Every tool imports this first.
- Each tool lives in `apps/<tool-name>/` as a self-contained HTML/CSS/JS project.
- The root `index.html` is the Cipher home page — a clean directory of all tools.
- No build tools, no framework, no bundler. Vanilla HTML5 + CSS3 + ES Modules throughout.

```
Web/
├── index.html              ← Cipher home page / tool directory
├── cipher.css              ← shared design system (imported by all tools)
├── CLAUDE.md               ← this file
├── concept-preview.html    ← dev-only color concept preview (not shipped)
├── docs/
│   └── superpowers/
│       ├── specs/          ← design specs
│       └── plans/          ← implementation plans
└── apps/
    ├── wall-it/            ← 2D floor planner (complete + Cipher integrated)
    └── bg-eraser/          ← background eraser (complete)
```

**Adding a new tool:** Create `apps/<tool-name>/`, add the two lines below to the `<head>` (before its own `style.css`), and add the Cipher nav bar as the first element after `<body>`.

```html
<!-- In <head>, before tool's own style.css -->
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../../cipher.css">

<!-- First element after <body> -->
<nav class="cipher-nav">
  <a href="/" class="cipher-nav-logo">Cipher</a>
  <span class="cipher-nav-tool">Tool Name Here</span>
</nav>
```

Then add the tool card to the grid in `index.html`.

---

## Design System (cipher.css)

**Built and complete.** Do not duplicate these in tool-specific stylesheets.

### Design Tokens (CSS custom properties)

| Token | Value | Usage |
|-------|-------|-------|
| `--accent` | `#1a3a6b` | Dark navy — buttons, links, logo, hover states |
| `--accent-soft` | `#eef2f9` | Accent backgrounds, tag pills, card hover glow |
| `--bg` | `#f9f9f9` | Page background |
| `--surface` | `#ffffff` | Cards, nav bar, panels |
| `--border` | `#e5e7eb` | Dividers, card borders, inputs |
| `--text` | `#111111` | Primary text |
| `--muted` | `#6b7280` | Secondary text, labels, placeholders |
| `--subtle` | `#9ca3af` | Tertiary text, footer |
| `--error` | `#dc2626` | Error messages |
| `--radius` | `8px` | Standard border radius |
| `--radius-sm` | `6px` | Small border radius |
| `--radius-lg` | `10px` | Large border radius (cards) |

### Shared Components

| Class | What it is |
|-------|-----------|
| `.cipher-nav` | Top nav bar — sticky, 52px, white. Font-family is explicitly set to Inter so tool body-font overrides don't bleed in. |
| `.cipher-nav-logo` | "Cipher" brand link — always `href="/"` |
| `.cipher-nav-tool` | Tool name on the right side of nav |
| `.cipher-btn` | Base button — use with a variant |
| `.cipher-btn-primary` | Dark navy filled button |
| `.cipher-btn-ghost` | Transparent button with border |
| `.cipher-card` | White card with border and hover glow |
| `.cipher-tag` | Small uppercase pill (used for tagline) |
| `.cipher-label` | Small uppercase section label |
| `.cipher-footer` | Page footer — flex row |
| `.cipher-footer-logo` | "Cipher" text in footer |

### Layout note for tools with full-height canvases

If a tool uses `height: 100vh` on its main container, subtract the nav height:

```css
#app { height: calc(100vh - 52px); }
```

---

## Tools

### Floor Planner — `apps/wall-it/`

**Status: Complete + Cipher integrated.**

A vanilla JS SVG-based 2D floor planner. See `apps/wall-it/CLAUDE.md` for full architecture details (tools, state, snap logic, known bugs, etc.).

**Cipher integration changes made:**
- Added cipher.css import + Google Fonts to `<head>`
- Added Cipher nav bar as first body element
- Changed `#app { height: calc(100vh - 52px) }` to account for nav

### Background Eraser — `apps/bg-eraser/`

**Status: Complete.**

Removes backgrounds from photos using the remove.bg API. User drops an image → API call → download transparent PNG.

**File structure:**
```
apps/bg-eraser/
├── index.html       ← three-state UI shell (idle / processing / done)
├── style.css        ← drop zone, spinner, result panels, checkerboard
├── js/
│   └── main.js      ← state machine, API call, event listeners
└── tests/
    └── test.html    ← 6 browser unit tests for validateFile()
```

**Key implementation details:**
- State machine: `idle | processing | done | error` — `render()` drives all UI
- `validateFile(file)` is exported for tests — accepts JPEG/PNG/WEBP up to 10MB
- API key lives in `CONFIG.API_KEY` at the top of `js/main.js` — replace `'YOUR_REMOVE_BG_API_KEY'`
- Object URLs are revoked on both new upload and "Try another image" reset
- Error messages use `--error` token via `.error-msg` class
- Open-source alternative (`@imgly/background-removal`) can replace the API call later — no UI changes needed

**To run tests:** `http://localhost:8000/apps/bg-eraser/tests/test.html` (requires HTTP, not file://)

---

## Tools Roadmap

| Tool | Folder | Status | Notes |
|------|--------|--------|-------|
| Floor Planner | `apps/wall-it/` | ✅ Complete | Cipher nav integrated |
| Background Eraser | `apps/bg-eraser/` | ✅ Complete | Needs API key in CONFIG |
| Simple Photo Editor | TBD | Planned | Crop, rotate, brightness/contrast, filters only |
| PDF Editor | TBD | Planned | Annotate, merge, reorder pages — simple only |

---

## Serving Locally

```bash
cd "C:/Users/Tomas/Documents/AI Projects/Web"
python -m http.server 8000
# Home:      http://localhost:8000
# Wall-it:   http://localhost:8000/apps/wall-it/
# BG Eraser: http://localhost:8000/apps/bg-eraser/
# BG Tests:  http://localhost:8000/apps/bg-eraser/tests/test.html
```

ES modules require HTTP — tools will not work from `file://` directly.
After editing JS files, do a hard refresh in the browser (Ctrl+Shift+R).

---

## Bigger Ideas (Parked for Later)

- **Remarketing/voice pattern app** — an app that surfaces what data (voice, writing patterns, behavior) apps like Instagram, Facebook, and Google use to target ads. Bigger, more complex project. Parked until Cipher tools are live.
- **Mobile apps** — wrap the best-performing web tools into native iOS/Android apps once there's user demand.
- **Monetization** — freemium model is the likely direction (free tier with limits, one subscription for unlimited). Not implemented yet.
- **Open-source BG removal** — swap remove.bg API for `@imgly/background-removal` (runs in browser, no key needed). Only `removeBackground()` in `apps/bg-eraser/js/main.js` needs changing.
