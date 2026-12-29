# Handoff — RRGZO 3D Sign (`portfolio/`)

**Handoff date:** 29 December 2026  
**Project root:** `C:\Users\Rohan\Documents\Default Project\portfolio`  
**Current build:** **RRGZO — Since 2027**, interactive 3D neon-sign single page, Vercel-ready static site  
**Last full verification:** 53 / 53 checks passed on 29 Dec 2026 (v2, headless Chrome 159, static server rooted at `portfolio/`, zero console errors)
**Live URL:** https://rrgzo.vercel.app/ (GitHub `rrgonte/rrgzo` main → Vercel)

> This file covers the RRGZO website only. The workspace root is a separate project, **Eraser Shove**; see [`../HANDOFF.md`](../HANDOFF.md). When deploying, **`portfolio/` is the website root — do not deploy the workspace root**.
>
> **Update — 29 Dec 2026 (v2, after first deploy):** live at `https://rrgzo.vercel.app/` (note: the GitHub repo was uploaded without `assets/` at first, so `/assets/*` returned 404 until `assets/` is uploaded). Per user request v2 removes the four corner ticks and every on-screen text except the small `RRGZO` wordmark top-left (no top meta, no `Live 3D` status, no tilt hint, no `Rot Y`/`Rot X` readout), and adds hidden looping background music from YouTube (`https://youtu.be/L8WQINcvUZk`, “ASAP ROCKY - HELICOPTER (INSTRUMENTAL)”) at 10% volume. The header is now absolutely positioned so the logo stays exactly at the viewport centre. **Sections below that mention corners, hints, status, meta or the readout describe v1; §14 is the current source of truth for those changes and the 53-check verification.**

---

## 1. TL;DR

A one-screen site with the supplied **RRGZO — Since 2027** neon logo centred at medium size on a pitch-black background. The logo is a real CSS 3D object, not a tilted image card: the artwork is the front face and 26 solid-core copies stacked behind it form extruded sides. It turns toward the cursor with inertia (up to 32° Y / 23° X), has a moving specular sheen, soft red room light, and a glossy floor reflection.

- **State:** feature-complete, tested, and **Vercel-ready — but not yet deployed.** There is no live `*.vercel.app` URL yet.
- **Why not deployed:** this machine has no Node.js, npm/npx, Vercel CLI, git, or Vercel credentials. Publishing needs the user to log in to their Vercel account (one click after Node.js is installed, or via Vercel Dashboard + GitHub).
- **Zero build:** plain HTML, CSS and JavaScript. No framework, package.json, bundler, backend, database, analytics, or external requests.
- **Works from disk:** double-clicking `index.html` works with zero console errors, including the embedded sheen mask and 3D layers.
- **Also fixed at handoff:** single-finger touch drags now stay pointer events; `touch-action: pinch-zoom` keeps pinch zoom available instead of disabling it.

---

## 2. Run, Operate & Deploy

### View locally

| Method | Command / action | URL |
|---|---|---|
| Direct file | Open `portfolio\index.html` | `file:///.../portfolio/index.html` |
| Workspace server | From workspace root: `python -m http.server 8000 --bind 127.0.0.1` | `http://127.0.0.1:8000/portfolio/` |
| Site-root server | From `portfolio/`: `python -m http.server 8000 --bind 127.0.0.1` | `http://127.0.0.1:8000/` |

All three are supported. Serving from `portfolio/` matches the Vercel deployment root.

### Deploy to Vercel (one-time login required)

**Option A — Windows helper (recommended for this machine)**

1. Install Node.js LTS from <https://nodejs.org>.
2. Double-click `portfolio\deploy.cmd`.
3. In the browser window that opens, log in to Vercel (GitHub / Google / email).
4. Accept the CLI defaults: set up and deploy → your account → new project (no existing link) → project name e.g. `rrgzo` → directory `./`.
5. The first deploy runs with `--prod`; the output ends with the live link `https://<project-name>.vercel.app`.

Equivalent terminal commands:

```powershell
cd "C:\Users\Rohan\Documents\Default Project\portfolio"
npx vercel@latest login
npx vercel@latest --prod
```

Later updates: double-click `deploy.cmd` again or run `npx vercel@latest --prod`.

**Option B — Vercel Dashboard + GitHub**

1. Push `portfolio/` to a GitHub repository (recommended: the repo root *is* the portfolio folder).
2. Vercel → **Add New → Project → Import** the repository.
3. If the repo contains the whole workspace, set **Root Directory = `portfolio`**.
4. Framework Preset: **Other** · Build Command: empty · Output Directory: `./` (auto from `vercel.json`).
5. Deploy. Every push to the main branch then redeploys.

**Important:** deploying the workspace root serves Eraser Shove (root `index.html`), not RRGZO. `portfolio/` exists because both projects share this workspace.

**Custom domain (optional):** Vercel project → **Settings → Domains** → add domain and follow DNS instructions. The `*.vercel.app` URL remains active.

### Current deployment state

- No `.vercel/` directory exists; no project is linked.
- `deploy.cmd` exists and its missing-Node branch was tested (prints the install message and exits `1`). The real `npx vercel ... --prod` path has **not** been executed here because Node is not installed and there are no Vercel credentials.
- `vercel.json` was checked against Vercel's published schema; its live routing/header behaviour has not yet been observed on Vercel.

### Test servers used at handoff

- Both the static server and headless Chrome were stopped at handoff. Ports `8000`, `8010`, `9222`, `9223` are free.
- The ad-hoc verification script and log live only in temp: `C:\Users\Rohan\AppData\Local\Temp\opencode\rrgzo\verify_handoff.py` and `verify_handoff.log`. They are **not** part of the deliverable; see §7 to re-verify.

---

## 3. Feature & Interaction Contract

| Input | Behaviour |
|---|---|
| **Mouse move** | Pointer position is normalised to the viewport: `nx = (clientX / innerWidth) * 2 - 1`, same for Y; multiplied by `POINTER_GAIN = 1.32` and clamped to ±1. Smoothed state drives `rotateY = x * 32°`, `rotateX = -y * 23°`, plus a small camera roll `rotateZ = x * y * -1.2°`. Right turns right, up tilts up. Smoothing: `1 - exp(-dt * 5.2)`. |
| **Touch** | `pointerdown` / `pointermove` from a touch drive the same mapping. Drag toward the top-right to tilt right/up; top-left to tilt left/up, etc. Page uses `touch-action: pinch-zoom`; single-finger drags stay pointer events (no `pointercancel`), two-finger pinch still zooms and cancels the drag. |
| **Keyboard** | Arrow keys nudge `pointerX` / `pointerY` by `0.14` per press and reset the idle timer. No modifier keys required. |
| **Idle** | After 3.2 s without pointer or keyboard input the target blends into a slow auto-sway: `x = sin(s*0.52)*0.2 + sin(s*0.21+1.3)*0.06`, `y = sin(s*0.4+0.4)*0.13` (s in seconds since load). Roughly ±7.4° Y / ±3° X. Any input takes over again. Cursor leaving the window (`mouseleave`) or window blur resumes sway after ~0.4 s. |
| **First interaction** | Adds `has-interacted` to `#page`: hint opacity drops from 0.58 to 0.56 (`opacity: .56` on the hint; effective text dims), mouse-wheel animation pauses, mouse outline takes a red tint. |
| **Live readout** | Bottom-right `Rot Y +00°` / `Rot X +00°` updates only when the rounded degree changes. Negative values use the Unicode minus `−` (`\u2212`). Hidden ≤720 px wide. |
| **Sheen** | `.logo-sheen` gradient position: `backgroundPosition = ${50 - x * 49}% 50%`; opacity `calc(0.05 + var(--tilt) * 0.55)`. Sweeps toward the pointer. |
| **Ambient + reflection** | Ambient light shifts opposite the tilt via `--px` / `--py`; reflection rotates `px * -1.8deg` and its opacity rises with `--tilt`. |
| **Reduced motion** | `prefers-reduced-motion: reduce`: no auto sway, max angles cut to Y 9° / X 6°, roll 0, faster easing (`16` vs `5.2`), CSS entrance/pulse/wheel animations effectively zero-duration. Pointer control still works. |

**Touch hint:** desktop shows a mouse icon + “Move your cursor to tilt the sign”; coarse-pointer/no-hover devices show “Drag to tilt the sign” and hide the icon.

---

## 4. File Map

| Path | Size / lines (approx.) | Role |
|---|---|---|
| `index.html` | 77 lines, 3.0 KB | Page shell: ambient layer, corner ticks, top/bottom HUD, logo stage markup, noscript style, script tag. |
| `style.css` | 678 lines, 40 KB | Tokens, layout, 3D perspective/layers, sheen data URI, reflection, animations, responsive rules, reduced motion. |
| `script.js` | 221 lines, 7.6 KB | Builds 26 side layers, handles pointer/touch/keyboard, idle sway, render loop, sheen/ambient vars, readout. |
| `vercel.json` | 26 lines | Static Vercel config: `framework: null`, `cleanUrls`, `trailingSlash: false`, cache + security headers. |
| `deploy.cmd` | 28 lines | Windows helper: checks for Node, runs `npx --yes vercel@latest --prod`, pauses at the end. |
| `.vercelignore` | 6 lines | Keeps `README.md`, `deploy.cmd`, `.gitignore`, `.vercelignore`, `.vercel` out of deployments. |
| `.gitignore` | 6 lines | Ignores `.vercel`, `.DS_Store`, `Thumbs.db`. |
| `README.md` | 69 lines | Player/developer overview + Vercel steps. |
| `HANDOFF.md` | this file | Engineering handoff. |
| `assets/rrgzo-logo.png` | 848×426 RGBA, 477 KB | Front face cut from the supplied logo; glow preserved, corner watermark excluded. |
| `assets/rrgzo-logo-core.png` | 848×426 RGBA, 41 KB | Solid stroke silhouette only; source texture for the extruded sides. |
| `assets/fonts/dm-sans-latin.woff2` | 62 KB | Local UI font copied from the game's local webfont. |

Not present by design: `package.json`, lockfile, build config, backend, tests folder, `.vercel/`, `.git/`.

The original uploaded 1024×1024 image remains at `C:\Users\Rohan\Downloads\2c5e59f45e7f97629b175499d21104d5.jpg_99f6ae4d.png` on this machine; it is **not** copied into the repo. The two cropped PNGs in `assets/` are the canonical artwork.

---

## 5. Architecture

### 5.1 DOM structure

```
body
└─ .page#page
   ├─ .ambient                      (red radial room light)
   ├─ .corners > 4 × .corner        (camera-style corner ticks)
   ├─ header.hud.hud--top
   │  ├─ a.brand[href="#"] > .brand-dot + .brand-name "RRGZO"
   │  └─ p.top-meta "Interactive 3D sign / Since 2027"
   ├─ main.stage
   │  └─ .logo-scene#logoScene
   │     ├─ .logo-stage             (perspective: 1250px · perspective-origin 50% 50%)
   │     │  └─ .logo-3d#logo3d      (preserve-3d; JS writes rotateX/rotateY/rotateZ)
   │     │     ├─ 26 × img.logo-side  (inserted by JS before the face; z −40 → +23px)
   │     │     ├─ img.logo-face#logoFace (z +26px)
   │     │     └─ span.logo-sheen#logoSheen (z +26.7px)
   │     └─ .logo-reflection#logoReflection
   └─ footer.hud.hud--bottom
      ├─ p.foot-status "Live 3D"
      ├─ p.tilt-hint#tiltHint (mouse icon + desktop/touch copy)
      └─ p.foot-readout#rotY/#rotX
```

Only `#page`, `#logo3d`, `#logoFace`, `#logoSheen`, `#rotY`, `#rotX` are required by `script.js`. If the script fails to find any of them it returns silently. Without JavaScript the front face, reflection and HUD still render; only side layers, sheen sweep and readout stay static.

### 5.2 3D extrusion (`script.js` + `style.css`)

- **Front face:** `.logo-face`, `translateZ(26px)`, `object-fit: contain`, `backface-visibility: hidden`, single soft bloom `drop-shadow(0 0 42px rgba(255, 8, 55, 0.24))`. Do **not** add heavy drop shadows: earlier double shadows made the artwork look blurred at small scales.
- **Sides:** 26 `<img class="logo-side">` elements using `rrgzo-logo-core.png`. Constants in `script.js`: `FRONT_Z = 26`, `BACK_Z = -40`, `SIDE_COUNT = 26`. Layer `i` (`0` = deepest): `t = i / 25`; `z = -40 + (26 - 3 - (-40)) * t` → −40 → +23 px; `brightness = 0.30 + 0.48 * t^0.8`; inline `filter: brightness(...) saturate(1.12)`. Static filters are cached per layer, so the rAF loop only changes the parent transform and CSS variables.
- **Perspective:** `.logo-stage { perspective: 1250px }`. Depth 66 px (front vs deepest) gives roughly 25–35 px of visible side wall at high tilt angles. At rest, a 2–3 px rim peeks out, hinting at thickness.
- **Sync requirement:** if you change depth constants in JS, also update `.logo-face { transform: translateZ(26px) }` and `.logo-sheen { transform: translateZ(26.7px) }` in CSS (JS overwrites the inline values from `FRONT_Z`, but CSS should stay consistent for the no-JS/pre-hydration paint).
- **Do not confuse with the 2D keyword `perspective` in transforms:** `.stage` has no perspective; the perspective lives on `.logo-stage` so HUD/ambient stay flat.

### 5.3 Render loop

```
requestAnimationFrame(frame)
  dt = clamp((now - lastFrame) / 1000, 0.001, 0.05)
  if (!reduced && now - lastPointerAt > 3200ms):
      targetX/targetY = idle sway functions
  else targetX/targetY = pointerX/pointerY
  easing = 1 - exp(-dt * (reduced ? 16 : 5.2))
  x += (targetX - x) * easing ; y += (targetY - y) * easing
  maxRotY = reduced ? 9 : 32 ; maxRotX = reduced ? 6 : 23
  rotY = x * maxRotY ; rotX = -y * maxRotX ; rotZ = reduced ? 0 : x * y * -1.2
  logo3d.style.transform = rotateX(rotX) rotateY(rotY) rotateZ(rotZ)
  root.style.setProperty('--px', x) ; '--py', y ; '--tilt', min(1, hypot(x, y))
  sheen.style.backgroundPosition = `${50 - x * 49}% 50%`
  if rounded rotX/rotY changed → update readout text
```

`--px` / `--py` / `--tilt` are consumed only by CSS:
- `.ambient`: `translate3d(calc(-50% + var(--px) * -2.2rem), calc(-50% + var(--py) * -1.5rem), 0) scale(calc(1.02 + var(--tilt) * 0.055))`.
- `.logo-sheen`: `opacity: calc(0.05 + var(--tilt) * 0.55)`.
- `.logo-reflection`: `opacity: calc(0.2 + var(--tilt) * 0.08)`, `transform: scaleY(-1) rotate(calc(var(--px) * -1.8deg))`.

`script.js` runs in an IIFE with `"use strict"`, no globals, no debug API.

### 5.4 Input details

- `window` listens to `pointermove` and `pointerdown` (`passive: true`) and calls `setFromPointer`.
- First pointer/keyboard interaction adds `has-interacted` to `#page`.
- `document` `mouseleave` and `window` `blur` set `lastPointerAt = now - (IDLE_BEFORE_SWAY - 0.4) * 1000`, so sway resumes in ~0.4 s.
- Keyboard `keydown` handles ArrowLeft/Right/Up/Down; calls `preventDefault()` only when handled.
- No pointer capture, no drag state, no pointerup handler; pointer/touch movement works anywhere on the page.
- Body and `.page` set `touch-action: pinch-zoom` and `user-select: none` (`-webkit-user-select`, `-webkit-touch-callout` too).

### 5.5 Asset pipeline (how the supplied image became the 3D assets)

Source: uploaded 1024×1024 PNG, neon red logo centred with a gray four-point star watermark around `(819..888, 819..888)`; pure black elsewhere. Processed with Pillow + NumPy (temp script, not checked in):

1. **Crop** `(88, 300, 936, 726)` → 848×426 (2:1-ish, logo centred, watermark excluded, outer glow fully included).
2. **`rrgzo-logo.png` (front face):**
   - Let `R,G,B` be source pixels. `alpha = clip(R / 190, 0, 1)`; solid pixels `R >= 190` get `alpha = 1` and exact source RGB.
   - Non-solid pixels are un-premultiplied: `RGB = source / alpha`.
   - Over pure black this reproduces the supplied crop (measured max abs channel difference 3, mean 0.066); solid tubes/text are fully opaque so extrusion layers never show through them.
3. **`rrgzo-logo-core.png` (extrusion side texture):**
   - `alpha = smoothstep(R, 150, 232)`, flat colour `RGB(250, 22, 58)`.
   - Drops the soft glow, keeps crisp anti-aliased edges of the solid tubes and lettering. This is why the sides read as solid extruded walls instead of fuzzy glow copies.
4. **Sheen mask (embedded in `style.css`):**
   - `rrgzo-logo-core.png` alpha channel at 848×426, packed as lossless `LA` WebP (20,098 bytes) and base64-encoded (~26.8 KB) into `--sheen-mask` on `.logo-sheen`.
   - Why embedded: external CSS mask images were blocked by CORS on `file://`; the data URI keeps disk-opened copies error-free and removes one request.

If the artwork ever needs regenerating, preserve the 848:426 aspect ratio and the filenames; also regenerate the embedded mask (and update `.logo-sheen` mask) if the silhouette changes.

### 5.6 CSS design system

**Tokens (`:root`)**

| Token | Value | Use |
|---|---|---|
| `--black` | `#000000` | Body/page background (pitch black) |
| `--red` | `#ff1744` | Base accent |
| `--red-hot` | `#ff2d55` | Brand dot, mouse wheel, status dot, focus outline |
| `--white` | `#f5f1f2` | Text |
| `--muted` | `rgba(255,255,255,.46)` | HUD labels |
| `--faint` | `rgba(255,255,255,.3)` | Readout keys |
| `--line` | `rgba(255,255,255,.15)` | Corner ticks |
| `--pad-x` | `clamp(1.75rem, 3.2vw, 2.75rem)` | HUD horizontal padding |
| `--pad-y` | `clamp(1.6rem, 3vw, 2.5rem)` | HUD vertical padding |
| `--px`, `--py`, `--tilt` | JS-written | Ambient/sheen/reflection drivers |

**Fonts:** `DM Sans` via local `@font-face` (weight range 100–1000, `font-display: swap`); mono labels use the system monospace stack (`ui-monospace`, `SFMono-Regular`, `Cascadia Mono`, `Roboto Mono`, `Consolas`, monospace). No network fonts.

**Key sizes**
- `.logo-scene`: `width: clamp(17rem, 43vw, 34rem); max-width: 86vw; aspect-ratio: 848 / 426;` → 544 px wide on 1280/1366/1440/1920, 330 px at 768, 272 px at 390.
- `.ambient`: `width: min(78rem, 128vw); aspect-ratio: 1.6; top: 48%; left: 50%; filter: blur(22px);` radial gradient `rgba(255,20,66,.25) → transparent 69%`.
- `.page`: `display: grid; grid-template-rows: auto minmax(0,1fr) auto; height: 100vh; height: 100dvh; overflow: hidden; background: #000;`.
- `.corners`: inset `clamp(0.65rem, 1.7vw, 1.25rem)`; ticks `0.7rem` with 1 px borders.
- `.hud--bottom`: 3-column grid `1fr auto 1fr` (status left, hint centre, readout right).

**Entrance motion:** `.logo-scene` `scene-in` 1.6 s (opacity + translateY 1.6rem + scale 0.93); `.hud--top` / `.hud--bottom` slide/fade in with 0.15 s / 0.45 s delays; `.logo-reflection` `reflection-in` 1.9 s; `.brand-dot` / `.status-dot` pulse 2.8 s; `.mouse-wheel` scroll hint 1.9 s.

**Breakpoints (in order at the end of `style.css`)**
- `max-width: 720px`: bottom HUD switches to flex centred; status + readout hidden; hint 0.6 rem; logo `clamp(17rem, 68vw, 24rem)`.
- `max-width: 520px`: top long meta + separator hidden (only “Since 2027”); smaller brand/meta.
- `(hover: none), (pointer: coarse)`: touch hint shown, mouse copy/icon hidden.
- `max-height: 560px`: reflection hidden, tighter vertical padding, logo `clamp(15rem, 37vw, 27rem)`.
- `max-height: 400px`: logo `clamp(13rem, 34vw, 22rem)`; smaller hint/readout/foot text.
- `max-width: 380px` and `max-height: 700px`: reflection shorter/weaker, logo 68vw.
- `prefers-reduced-motion: reduce`: CSS animations/transitions collapsed to 0.001 ms, one iteration; JS reduces tilt and stops sway.

**Do not remove/rename** without updating JS/CSS/docs: IDs `page`, `logo3d`, `logoFace`, `logoSheen`, `logoReflection`, `rotY`, `rotX`, `tiltHint`; classes `logo-scene`, `logo-stage`, `logo-face`, `logo-side`, `logo-sheen`, `has-interacted`, `hint-mouse`, `hint-touch`, `logo-reflection`.

### 5.7 Accessibility & semantics

- `<html lang="en">`, viewport meta without `user-scalable=no`, `theme-color #000`, `color-scheme dark`.
- Logo wrapper has `role="img"` + descriptive `aria-label`; decorative images/ambient/reflection/corners are `aria-hidden` or empty `alt`.
- Brand is a real anchor with `aria-label` and visible `:focus-visible` outline. Readout and status are `aria-hidden="true"`/decorative and not announced.
- Keyboard arrows control tilt; reduced motion mode respected via media query listeners.
- `touch-action: pinch-zoom` preserves pinch zoom; single-finger drags are reserved for rotation. `user-select: none` prevents text-selection artifacts while dragging (trade-off: HUD text is not selectable).
- No formal screen-reader or WCAG contrast audit was run.

---

## 6. Vercel Configuration Reference

`portfolio/vercel.json`:

| Key | Value | Effect |
|---|---|---|
| `$schema` | `https://openapi.vercel.sh/vercel.json` | Editor validation only; ignored by Vercel. |
| `framework` | `null` | No framework preset/build detection. |
| `cleanUrls` | `true` | HTML files served without `.html` (308 redirect from `.html`). |
| `trailingSlash` | `false` | Non-root paths with trailing slash redirect to slashless. |
| `headers` `/assets/(.*)` | `Cache-Control: public, max-age=86400, stale-while-revalidate=604800` | Cache images/font for 1 day, serve stale up to 7 days. Filenames are not content-hashed, so **not** immutable. |
| `headers` `/(.*)` | `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: SAMEORIGIN`, `Permissions-Policy: camera=(), microphone=(), geolocation=()` | Basic hardening. |

- `.vercelignore` excludes `README.md`, `deploy.cmd`, `.gitignore`, `.vercelignore`, `.vercel` from uploads.
- `.gitignore` ignores `.vercel/` (local CLI link state) and OS clutter.
- No build command / install command is configured; Vercel serves the folder as static files. No serverless functions, rewrites, redirects or environment variables.
- Deploy target = contents of `portfolio/` at the domain root, so asset URLs are `/style.css`, `/script.js`, `/assets/...` (all source references are relative, so both root deployment and `/portfolio/` local serving work).

---

## 7. Verification Snapshot

### Final verification — 29 Dec 2026

```
TOTAL: 47  PASSED: 47  FAILED: 0
```

- **Method:** headless Chrome 159.0.8154.113 via CDP (`tests/cdp_client.py`), static server rooted at `portfolio/` on `127.0.0.1:8010`, cache disabled, device emulation for touch/mobile. Ad-hoc script `C:\Users\Rohan\AppData\Local\Temp\opencode\rrgzo\verify_handoff.py` (not checked in).
- **Assets:** all 5 resources HTTP 200 (`/assets/rrgzo-logo.png`, `/assets/rrgzo-logo-core.png`, `/style.css`, `/script.js`, `/assets/fonts/dm-sans-latin.woff2`), favicon resolves, DM Sans loaded, 26 side layers built and decoded at 848 px, embedded mask active.
- **Desktop 1440×900:** logo scene **544×273.3** centred at `(448, 312.6)`; no scroll/overflow; body background `rgb(0, 0, 0)`; mouse hint visible, touch hint hidden.
- **Mouse:** pointer to upper-right `(1200, 200)` → **Y +28.14°, X +16.18°** (readout `+28° / +16°`); pointer to lower-left `(240, 700)` → **Y −27.65°, X −16.84°**; sheen background-position **6.91% → 92.34%**; hint opacity → **0.56**; reflection opacity ≈ **0.233**.
- **Idle:** after 4.9 s without input, rotation drifted from strong negative tilt to **Y +2.94°, X −5.58°** (auto sway resumed).
- **Keyboard:** 3 × ArrowRight from centre → **Y +13.36°, X 0.0°**.
- **Touch 390×844:** first drag bottom-left → top-right: 10 `pointermove` events, **0 `pointercancel`**, final **Y +31.87°, X +5.12°**; second drag top-right → bottom-left → **Y −26.91°, X −16.31°**.
- **Reduced motion 1440×900:** idle 2.3 s → `(0, 0, 0)`; pointer movement clamped to **Y 9.0°, X 5.07°**; 3.8 s later unchanged (no drift).
- **`file://` load:** 26 layers loaded, mask embedded, font loaded, mouse interaction reached Y +22.27°, **zero console errors**.
- **Layout matrix (all no-overflow, HUD inside viewport, no console errors):**

| Viewport | Input mode | Logo width | Reflection | Notes |
|---|---|---|---|---|
| 1920×1080 | desktop | 544.0 | shown | readout + status visible |
| 1366×768 | desktop | 544.0 | shown | — |
| 1280×720 | desktop | 544.0 | shown | — |
| 1024×768 | touch DPR2 | 440.3 | shown | hint copy = touch |
| 768×1024 | touch DPR2 | 330.2 | shown | hint copy = touch |
| 390×844 | touch DPR2 | 272.0 | shown | readout/status hidden, touch hint |
| 360×640 | touch DPR2 | 244.8 | shown (weaker) | readout/status hidden, touch hint |
| 320×568 | touch DPR2 | 217.6 | shown (weaker) | readout/status hidden, touch hint |
| 844×390 | touch DPR2 | 287.0 | hidden | short-landscape rules active, readout kept |

- **Physics/perf note:** an earlier headless measurement counted ~145 rAF frames/s; this is not a real-device benchmark. No dropped-frame or low-end GPU profiling was done.
- **Vercel checks:** `vercel.json` parsed and schema fields checked manually; Vercel-ready files present; `deploy.cmd` missing-Node branch tested. Live Vercel deployment not performed.

### Not verified yet

- Actual Vercel build/deploy, clean-URL redirects, headers and CDN caching on `*.vercel.app`.
- Real iOS Safari, Android Chrome device, Firefox, Samsung Internet, or Windows touch hardware (only Chrome 159 headless emulation was used).
- Screen-reader behaviour, formal contrast audit, Lighthouse/Core Web Vitals.
- Visual regression snapshots after future artwork/HUD changes.

### Manual re-verification (5 minutes)

1. Double-click `portfolio\index.html` → logo visible, no console errors; move mouse around all four corners; logo tilts and `Rot Y` / `Rot X` update; stop moving for ~4 s → gentle sway returns.
2. Start `python -m http.server 8010 --bind 127.0.0.1 --directory portfolio`; open `http://127.0.0.1:8010/` → same result. Resize to 390 px and 844×390.
3. In Chrome DevTools device mode (iPhone-ish 390×844, touch): drag from bottom-left to top-right → tilt right/up; confirm pointer events are not cancelled and pinch zoom still works. Hint reads “Drag to tilt the sign”.
4. DevTools → Rendering → Emulate `prefers-reduced-motion: reduce` → no idle sway; tilt range visibly smaller.
5. Press Tab → brand link receives visible red outline; press arrow keys → tilt nudges.
6. After deploying: open the `https://<project>.vercel.app` link on desktop and phone; check `/assets/rrgzo-logo.png` returns 200 and page is served at `/` (not `/portfolio/`).

---

## 8. Key Decisions & Constraints

1. **Real 3D, not a tilted card:** layered Z-stack with a transparent face and dedicated solid-core side texture. This preserves the supplied image pixel-for-pixel on the face while producing believable extrusion thickness at rest and strong 3D at 20–32°.
2. **Two derived assets instead of one:** `rrgzo-logo.png` handles glow/crisp face; `rrgzo-logo-core.png` strips glow for clean stacked sides. Keeping them separate avoided fuzzy walls and reduced per-layer texture size.
3. **Self-contained `portfolio/` folder:** the workspace root belongs to the Eraser Shove game, which was left untouched. The website is isolated so it can be deployed as its own Vercel project without exposing or disturbing the game. The trade-off is that `portfolio/` must be the deploy root (or Vercel Root Directory).
4. **Embedded sheen mask:** the smallest external-file approach was blocked by CORS under `file://`; embedding a lossless 20 KB WebP as a data URI keeps double-click usage clean at the cost of ~27 KB of CSS.
5. **Modest sheen/drop shadow:** heavy shadows made the logo look blurry in early screenshots; the final front bloom is a single 42 px drop shadow and sheen is barely visible at rest, strengthening with tilt.
6. **`touch-action: pinch-zoom` rather than `none`:** `none` works for drag but blocks pinch zoom; `pinch-zoom` keeps single-finger pointermoves (verified: 0 pointercancel) while retaining pinch-zoom accessibility.
7. **No external runtime dependencies:** works offline/from disk, deploy needs no build. Trade-off: the Vercel config is minimal and there is no framework tooling, tests, or linting.
8. **Color and motion budget:** pure black page, one accent family (red/pink), one display object; ambient glow stays close to the sign so corners remain true black. HUD uses small mono labels so the logo stays the focal point.
9. **True medium size:** capped at `34rem` (544 px) from 1280 px upward; on 1920 it is the same 544 px rather than scaling into a billboard.

---

## 9. Known Limitations & Gotchas

- **Not yet live on Vercel.** Needs user login (and Node.js for `deploy.cmd`/CLI). No `*.vercel.app` URL exists yet.
- **No git history:** workspace is not a git repo. If using GitHub import, initialize/push `portfolio/` separately or set Root Directory to `portfolio`.
- **Wrong deploy root trap:** deploying the workspace root shows Eraser Shove, not RRGZO. Always deploy `portfolio/` (or set Root Directory).
- **No automated test suite checked in:** the workspace `tests/` belong to Eraser Shove (`e2e_cdp.py`); do not run them as site tests. The site's 47 checks were ad hoc in temp; recreate from §7 if needed.
- **Browser coverage:** verified only in Chrome 159 headless (desktop + emulated touch). Safari/iOS/Firefox may differ in 3D layer rendering, `mask` behavior, `100dvh`, and inertial touch handling.
- **Pinch zoom interrupts drag by design:** when a second finger starts a pinch, the browser cancels the touch pointer; single-finger rotation is unaffected.
- **Text selection disabled:** `user-select: none` on `body` means HUD text cannot be selected/copied.
- **Short screens hide pieces:** reflection hidden at `max-height: 560px`; status/readout hidden at `max-width: 720px`; long meta hidden at `max-width: 520px`. Empty black bands are intentional on tall tablets/phones.
- **Front face weight:** 477 KB PNG — fine on Vercel CDN but optimizable (WebP/AVIF with alpha, or serving the original WebP if regenerated). Sheen data URI adds ~27 KB to CSS; first paint waits for CSS and the 477 KB face.
- **Cache headers:** `/assets/*` caches for a day without hashed filenames; after replacing artwork, bump filenames/query or tell users to hard-refresh, or shorten `max-age`.
- **Vercel config not battle-tested live:** `cleanUrls`, `trailingSlash`, headers and `deploy.cmd`'s real deploy path still need one successful run on Vercel.
- **Link previews:** page has `description` meta only; no Open Graph/Twitter image tags, so shared links show title/description (and no bespoke preview image).
- **No analytics, error reporting, cookie banner, sitemap, robots.txt, or 404 page.** Single static route only; brand `href="#"` just scrolls/resets hash.
- **Asset provenance:** original supplied image sits in `Downloads`, outside the repo; if that file disappears, only the processed 848×426 assets remain. Keep the PNGs in `portfolio/assets/` as canonical.

---

## 10. Backlog / Next Steps

### P0 — Publish and confirm

1. Install Node.js LTS if needed; double-click `deploy.cmd` (or CLI) and log in; record the live URL and Vercel project name here.
2. Open the live `*.vercel.app` URL on desktop + a real phone; confirm HTTPS, logo at `/`, correct MIME types for `.webp`-mask/PNG/WOFF2, no mixed-content or CORS errors.
3. If using GitHub: create repo from `portfolio/` contents, import to Vercel, confirm production branch + Root Directory `portfolio`; push triggers new deploys.
4. If the user supplies a custom domain, add it in Vercel → Domains and verify TLS.

### P1 — High-value polish

1. **Open Graph card:** add `og:title`, `og:description`, `og:type`, `twitter:card` and a 1200×630 `assets/og-image.png`; make image URL absolute after the deployment domain is known.
2. **Image optimisation:** export `rrgzo-logo.png` as lossless/alpha WebP or AVIF; update preload and reflection/mask references; re-run visual checks. Target under 120 KB.
3. **Checked-in test:** add a compact `tests/verify_rrgzo.py` (or Playwright if tooling is added) covering the 47 checks above; wire it into a simple command documented in README.
4. **Real-device pass:** iOS Safari (touch drag, pinch zoom, 100dvh), Android Chrome, Firefox; fix any `-webkit-mask` or 3D sorting quirks.
5. **Lighthouse pass** after deploy (performance/accessibility/best practices/SEO) and record scores here.

### P2 — Optional enhancements

1. Copy affordance for HUD text or restrict `user-select: none` to the stage if sharing/copying labels becomes useful.
2. Add inertial spin or drag-velocity carry-through if the interaction should feel more physical; keep reduced-motion limits.
3. Add a minimal `robots.txt`/`sitemap.xml` (or intentionally omit for a personal landing page) and a custom `404.html` that returns to `/`.
4. PWA manifest/app icons if the sign should be installable.
5. Consider a subtle share-image generator (e.g. static screenshot) for social posts.

---

## 11. Starter Walkthrough for the Next Developer

1. **See it:** double-click `portfolio\index.html`; move the mouse in circles, then leave it idle for ~5 s. Try 390×844 device mode and drag.
2. **Read:** this file → `README.md` → `index.html` (77 lines) → `script.js` (221 lines, constants at top, layer build, input, render loop) → `style.css` (search section banners: Page frame, HUD, Stage & 3D sign, Motion, Responsive, Reduced motion).
3. **Tweak safely:**
   - Rotation feel: `POINTER_GAIN`, `IDLE_BEFORE_SWAY`, easing `5.2`, sway functions, `maxRotY` / `maxRotX` in `script.js`.
   - Depth/thickness: `FRONT_Z`, `BACK_Z`, `SIDE_COUNT` in `script.js` plus `.logo-face` / `.logo-sheen` `translateZ` values in `style.css`.
   - Look: tokens, `.ambient`, `.logo-reflection`, `.logo-sheen`, HUD sizes at the top/middle of `style.css`.
   - Copy/layout: `index.html` and relevant breakpoint blocks in `style.css`.
   - Artwork: replace `assets/rrgzo-logo.png` (848×426, RGBA, transparent background, glow included) and `assets/rrgzo-logo-core.png` (solid silhouette), then regenerate the embedded `--sheen-mask` if the silhouette changed.
4. **Verify:** start site-root server + headless Chrome; repeat the §7 manual checklist or rebuild the ad-hoc CDP script (breakpoints 1440, 390, 844×390; mouse, touch drag, idle, reduced motion, `file://`).
5. **Deploy:** `deploy.cmd` or `npx vercel@latest --prod`; record URL here under §2 and update §7 verification.
6. **Hand off again:** update §2 deployment state/URL, §7 results, §9 limitations, and §10 backlog.

---

## 12. Ownership & Credits

- **Artwork / brand:** supplied by the user as a 1024×1024 PNG (`2c5e59f45e7f97629b499d21104d5.jpg_99f6ae4d.png` in Downloads) and the RRGZO name/concept.
- **Site implementation:** built in this session — static HTML/CSS/JS, asset extraction, Vercel scaffolding, touch and file:// hardening, verification.
- **Font:** `dm-sans-latin.woff2` copied from the workspace's existing local webfonts (`assets/fonts/`, DM Sans, SIL OFL); no external font requests.
- **Local test helper reused:** `tests/cdp_client.py` from the Eraser Shove project (not modified).
- **Unrelated project preserved:** workspace-root `index.html`, `styles.css`, `game.js`, `README.md`, `HANDOFF.md`, `Run.txt`, `tests/` remain the Eraser Shove game and were not changed for the website (apart from a one-line pointer added at the top of `HANDOFF.md`).

---

## 13. Quick Reference Card

```
Website root:      C:\Users\Rohan\Documents\Default Project\portfolio
Direct open:       portfolio\index.html                         (file:// OK, zero errors)
Site-root local:   python -m http.server 8000 --bind 127.0.0.1   (run inside portfolio/)  → http://127.0.0.1:8000/
Workspace URL:     python -m http.server 8000 --bind 127.0.0.1   (run at workspace root)  → http://127.0.0.1:8000/portfolio/
Deploy (Windows):  install Node.js LTS → double-click portfolio\deploy.cmd → log in → choose name e.g. rrgzo
Deploy (CLI):      cd portfolio ; npx vercel@latest login ; npx vercel@latest --prod
Deploy (GitHub):   import repo → Root Directory = portfolio → Framework Other → Deploy
Live URL:          NOT DEPLOYED YET — add https://<project>.vercel.app here once published
Rotation limits:   Y ±32° (reduced ±9°), X ±23° (reduced ±6°); pointer gain 1.32; ease k=5.2; idle sway after 3.2 s
Extrusion:         26 side layers, z −40 → +23 px; face z +26 px; perspective 1250 px
Logo size:         clamp(17rem, 43vw, 34rem), max 34rem = 544 px; 848:426 aspect
Brand palette:     #000000 background, #ff1744 / #ff2d55 red accents, #f5f1f2 text
Vercel config:     framework null, cleanUrls true, trailingSlash false, /assets cache 86400s, 4 security headers
Last verification: 47/47 passed, 29 Dec 2026, Chrome 159 headless — test script is ad hoc in %TEMP%\opencode\rrgzo\
Processes:         none left running; ports 8000/8010/9222/9223 free
Tooling missing:   node, npm/npx, vercel CLI, git, Vercel credentials
```

---

## 14. v2 Update (29 Dec 2026) — minimal screen + YouTube background music

### 14.1 What changed

| Area | v1 | v2 (current) |
|---|---|---|
| Corner ticks | `.corners` with 4 white L-shaped ticks | **Removed** from HTML and CSS |
| Header right | `Interactive 3D sign / Since 2027` (`.top-meta`) | **Removed** |
| Footer | `Live 3D` status, mouse/drag tilt hint, `Rot Y` / `Rot X` readout | **Entire `<footer>` removed** |
| Visible text | Brand + meta + status + hint + readout | **Only `RRGZO`** (brand wordmark top-left, with its pulsing red dot) + the logo artwork |
| Layout | Grid rows `auto / 1fr / auto`; header & footer in flow | Stage fills the viewport; `.hud` header is `position: absolute; top: 0; left/right: 0`; `.page` grid is one `minmax(0, 1fr)` row → logo exactly centred at `(vw/2, vh/2)` |
| Background music | none | Hidden YouTube IFrame player (`.yt-audio` 1×1 px, `opacity: 0`, `pointer-events: none`, fixed bottom-right) playing video `L8WQINcvUZk` looped at **volume 10%** |
| `script.js` guard | required `#rotY`, `#rotX` | requires only `#logo3d`, `#logoFace`, `#logoSheen`; readout + `has-interacted` logic deleted |
| CSS tokens | `--muted`, `--faint`, `--line`, `--font-mono` | deleted (unused after HUD trim); kept `--black`, `--red`, `--red-hot`, `--white`, `--font-sans`, `--pad-x`, `--pad-y`, `--px`, `--py`, `--tilt` |
| Keyframes | `scene-in`, `reflection-in`, `hud-top-in`, `hud-bottom-in`, `pulse`, `wheel` | `hud-bottom-in` and `wheel` deleted; `pulse` still drives `.brand-dot` |
| Responsive rules | had bottom-HUD / meta / hint overrides | only logo sizing, brand size ≤520 px, `--pad-y` on short screens, reflection hidden ≤560 px height, phone tweaks |

Files touched in v2: `portfolio/index.html`, `portfolio/style.css`, `portfolio/script.js`, `portfolio/README.md`, `portfolio/HANDOFF.md`. Assets, `vercel.json`, `deploy.cmd`, `.gitignore`, `.vercelignore` unchanged.

### 14.2 Visible text contract

`document.body.innerText.trim()` must equal `RRGZO`. Verified on desktop and all 9 responsive viewports. Removed DOM hooks: `#rotY`, `#rotX`, `#tiltHint`, `.corners`, `.corner`, `.top-meta`, `.foot-status`, `.foot-readout`, `.tilt-hint`, `.mouse`, `.readout`, `.status-dot`, `footer`.

### 14.3 Background music implementation

- **Video:** `L8WQINcvUZk` — “ASAP ROCKY - HELICOPTER (INSTRUMENTAL)” by Winiss Beats (157 s, verified via oEmbed and the live player).
- **Host markup:** `<div class="yt-audio" aria-hidden="true"><div id="ytPlayer"></div></div>`.
- **Player:** YouTube IFrame Player API (`https://www.youtube.com/iframe_api`), `YT.Player` with `width: 1`, `height: 1`, `videoId`, `playerVars`: `autoplay: 0, controls: 0, disablekb: 1, fs: 0, iv_load_policy: 3, loop: 1, playlist: <id>, modestbranding: 1, playsinline: 1, rel: 0` plus `origin: location.origin` only on `http(s):` (omitted on `file://`).
- **Volume:** `ytPlayer.setVolume(10)` (YT scale 0–100); `ytPlayer.setLoop(true)` called on ready / level apply.
- **Autoplay strategy in `script.js`:**
  1. `onReady` → `applyMusicLevel()`, `startAudible()` (`unMute`, `setVolume(10)`, `playVideo()`).
  2. `onStateChange(1)` clears the fallback timer.
  3. If still not playing after 1000 ms (`!isPlaying()`, i.e. state not 1/3), `playMutedFallback()` calls `mute()` + `playVideo()` — muted autoplay is always allowed.
  4. `nudgeAudible` is bound (capture, passive) to `pointerdown`, `mousedown`, `touchstart`, `click`, `keydown`: if muted → `unMute()`, force volume to 10, and `playVideo()` if not already playing. So a muted start becomes audible at 10% on the first click/tap/drag/key; where the browser permits audible autoplay it is already playing at 10%.
- **Verification evidence:** real player under strict autoplay policy (`--autoplay-policy=document-user-activation-required`): before any gesture `state 1, volume 10, muted true` (fallback); after a real click `state 1, volume 10, muted false` with playback time advancing; loaded video id/title/duration confirmed from `infoDelivery` postMessages. A simulated blocked-autoplay fake `YT.Player` test confirmed the call sequence: `setVolume:10 → unMute → playVideo:BLOCKED(unmuted) → mute → playVideo:PLAYING(muted)` then click → `unMute`, final state `1 / muted false / volume 10`.
- **Gotchas:** requires internet + YouTube availability; if the uploader removes the video or disables embedding, audio stops (the 3D page is unaffected). Console shows zero errors locally; YouTube is the only external request. On `file://` the iframe still loads and zero console errors were recorded.
- **No on-screen audio controls** (the user asked for no extra text/UI); a mute/unmute affordance would be the first thing to add if requested.

### 14.4 v2 verification — 53 / 53 passed

Command: static server rooted at `portfolio/` on `http://127.0.0.1:8010/`, headless Chrome 159 on CDP `:9223` with `--autoplay-policy=document-user-activation-required`; ad-hoc script `C:\Users\Rohan\AppData\Local\Temp\opencode\rrgzo\verify_v2.py` (not checked in); log `verify_v2.log`. Screenshots: `v2-1440.png`, `v2-390x844.png`, `v2-844x390.png`, `v2-320x568.png` in the same temp folder.

Key results:
- Desktop 1440×900: visible text exactly `"RRGZO"`; no corners/old HUD nodes/footer; scene `544×273.3` at `(448, 313.36)` → centre `(720, 450)` exact; brand at `(44, 43.2)` 78.5×23.3; 26 layers + face loaded; DM Sans loaded; mask embedded; site resources all 200; no console errors.
- Music (real YT player): iframe `youtube.com/embed/L8WQINcvUZk…enablejsapi=1`, rendered 1×1, wrapper `pointer-events: none; opacity: 0`; video id `L8WQINcvUZk`, title `ASAP ROCKY - HELICOPTER (INSTRUMENTAL)`, duration 157 s; pre-gesture `state 1 / volume 10 / muted true`; time 1.82 → 3.42 s; after click `state 1 / volume 10 / muted false` (t 14.91 s).
- Mouse: upper-right → Y +28.14°, X +16.18°; lower-left → Y −27.65°, X −16.84°; sheen 6.92% ↔ 92.34%; reflection 0.28; idle sway resumed (Y 3.2°, X 1.11°); ArrowRight ×3 → Y +13.37°, X 0°.
- Responsive matrix (all: no overflow, exact viewport, logo centred both axes, brand in viewport, text `RRGZO`, 0 `.corner`, no console errors): 1920×1080 (544), 1366×768 (544), 1280×720 (544), 1024×768 (440.3), 768×1024 (330.2), 390×844 (272), 360×640 (244.8), 320×568 (217.6, reflection shown weaker), 844×390 (287, reflection hidden). Centres: e.g. 1920×1080 → (960, 540), 390×844 → (195, 422), 844×390 → (422, 195).
- Touch 390×844: 10 pointermoves, 0 pointercancel; drag right-up → Y +31.85°, X +5.11°; drag back lower-left → Y −26.91°, X −16.31°; no errors.
- Reduced motion 1440×900: idle `(0,0,0)`; pointer clamped to Y 9.0°, X 5.07°; no drift 3.8 s later; no errors.
- `file://`: 26 layers, mask, font, text `RRGZO`, YT iframe present, rotation Y +22.27°, zero console errors.
- Blocked-autoplay simulation: muted fallback call sequence + unmute on real click at volume 10 (see §14.3).
- `vercel.json` static checks + Vercel-ready files present.

Not verified in v2: live Vercel build after re-uploading changed files; real phone audio (iOS Safari may require the tap gesture to unmute — the first tap/drag should trigger `nudgeAudible`); audible autoplay in normal non-headless browsers (policy differs per browser/profile; fallback covers it).

### 14.5 Deployment state & how to update the live site

- **Live URL:** https://rrgzo.vercel.app/ (Vercel project linked to GitHub `rrgonte/rrgzo`, branch `main`, repo root = site root, so **no** Root Directory change needed).
- **Uploaded repo state at 29 Dec 2026:** root files only (`.gitignore`, `.vercelignore`, `HANDOFF.md`, `README.md`, `deploy.cmd`, `index.html`, `script.js`, `style.css`, `vercel.json`). **`assets/` was missing** — live checks showed `/assets/rrgzo-logo.png`, `/assets/rrgzo-logo-core.png`, `/assets/fonts/dm-sans-latin.woff2` returning **404**, while `/`, `/style.css`, `/script.js` returned 200 and `/index.html` → 308 `/` (cleanUrls working). The `assets/` folder must be uploaded preserving `assets/` and `assets/fonts/` paths.
- **To publish v2:** upload the updated `index.html`, `style.css`, `script.js` (and `README.md` / `HANDOFF.md` if desired) to the repo root, commit → Vercel redeploys `main` automatically. Then check `/assets/*` return 200 and the page shows only the logo + `RRGZO`, no corner ticks, and plays music at 10% after the first click/tap/drag/key.
- Once re-uploaded and verified live, update this section and §7/§14.4 with the live result.

---

*End of handoff. Keep §2 (deployment state/URL), §7 (verification), §9 (limitations) and §10 (next steps) current when the next milestone lands; §14 is the latest milestone (v2).*
