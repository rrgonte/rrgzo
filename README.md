# RRGZO — Since 2027

Interactive 3D neon-sign page built from the supplied RRGZO logo. Static site, zero build step, ready for Vercel.

On screen: only the RRGZO neon logo (centred, pitch-black background) and the small `RRGZO` wordmark top-left. A hidden YouTube player streams **ASAP ROCKY – HELICOPTER (INSTRUMENTAL)** as looping background music at **10% volume**.

## Deploy on Vercel (get a `*.vercel.app` link)

This folder (`portfolio/`) is the website root. **Deploy this folder, not the workspace root** — the workspace root belongs to the Eraser Shove game.

### Option A — Windows one-click / CLI (fastest, no GitHub needed)

1. Install **Node.js LTS** from <https://nodejs.org> if you do not already have it.
2. Double-click **`deploy.cmd`** in this folder.
   - A browser window opens for Vercel login (GitHub, Google, email, etc.).
   - Accept the defaults when asked: set up and deploy → your account → new project (no existing link) → project name (e.g. `rrgzo`) → directory `./`.
3. The first deploy is production with `--prod`, so the final line gives your live link:
   `https://<project-name>.vercel.app`

Or run the same thing manually from a terminal:

```powershell
cd "C:\Users\Rohan\Documents\Default Project\portfolio"
npx vercel@latest login
npx vercel@latest --prod
```

Later updates: run `npx vercel@latest --prod` (or double-click `deploy.cmd`) again.

### Option B — Vercel Dashboard + GitHub

1. Push this folder to a GitHub repository.
2. In Vercel: **Add New → Project → Import** the repository.
3. If the repository contains the whole workspace, set **Root Directory** to `portfolio`.
4. Settings: **Framework Preset: Other**, **Build Command: empty**, **Output Directory: `./`** (auto-detected from `vercel.json`).
5. Click **Deploy**. Every push to the main branch then redeploys automatically.

`vercel.json` in this folder sets `framework: null`, clean URLs (no `.html`), long-lived caching for `/assets/*`, and basic security headers.

### Custom domain (optional)

After deploying, open the project in the Vercel dashboard → **Settings → Domains** → add your domain and follow the DNS instructions. The `*.vercel.app` URL keeps working.

## View it locally

- Double-click `index.html` (works directly from `file://`), or
- From this folder run `python -m http.server 8000 --bind 127.0.0.1` and open <http://127.0.0.1:8000/>.

## Interaction

- **Mouse:** move the cursor — the sign tilts toward it (up to 32° on Y, 23° on X) with eased follow-through.
- **Touch:** drag to tilt.
- **Keyboard:** arrow keys nudge the rotation.
- **Idle:** after ~3.2 s without input the sign drifts in a slow sway; any movement takes over again.
- **Reduced motion:** `prefers-reduced-motion` disables the sway and limits tilt to ±9° / ±6°.
- **Background music:** plays looped at 10% volume from the YouTube video `L8WQINcvUZk`. Browsers block audible autoplay before any interaction, so the site tries sound-on first, otherwise starts the player muted and unmutes at 10% on the first click, tap, drag or key press. Playback requires internet access to YouTube.

## Files

| Path | Purpose |
|---|---|
| `index.html` | Page shell: `RRGZO` wordmark, logo stage, hidden `#ytPlayer` audio host. |
| `style.css` | Pitch-black layout, perspective/3D layers, reflection, hidden audio wrapper, responsive rules, reduced motion. |
| `script.js` | Builds the 26 extruded side layers, tracks pointer/touch/keyboard, eases rotation, drives the sheen + ambient light, and runs the YouTube IFrame player at 10% volume. |
| `vercel.json` | Vercel project config (static, clean URLs, cache + security headers). |
| `deploy.cmd` | Windows shortcut that runs `npx vercel@latest --prod` from this folder. |
| `assets/rrgzo-logo.png` | 848×426 transparent front face cut from the supplied 1024×1024 image (logo region only, corner watermark excluded, neon glow preserved). |
| `assets/rrgzo-logo-core.png` | Solid neon strokes only (glow removed); stacked and deeply shaded along Z to create the extrusion. |
| `assets/fonts/dm-sans-latin.woff2` | Local UI font (copied from the project's existing local webfont). |

The sheen mask is embedded as a ~27 KB WebP data URI in `style.css`, so the page stays error-free when opened straight from disk. The only network requests are to YouTube for the background music; no build step or runtime dependencies are required.
