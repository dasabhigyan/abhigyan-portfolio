# Abhigyan — 3D scroll portfolio

A one-page, scroll-driven 3D personal portfolio (Code · Video · Photo) by Abhigyan Das.
Single hand-written file: `index.html`. Vanilla Three.js r128, GSAP 3.12.5 + ScrollTrigger, Lenis 1.1.18. No build step.

Sections: Hero → Résumé → Works → Contact. A fixed 3D monkey (`newmonkey.glb`) follows the cursor with its eyes and head while a real 3D camera moves with the scroll.

## Folder

| Path | What it is |
|---|---|
| `index.html` | The site (copy of published version 20). |
| `HANDOFF.md` | Full project context. Read first. |
| `CLAUDE.md` | Rules for Claude Code. |
| `docs/development-notes.md` | Technical notes, testing method. |
| `assets/models/newmonkey.glb` | Original character model (do not modify). |
| `assets/models/compressed/` | `glb_hi.b64.txt` and `glb_lo.b64.txt`, the compressed runtime copies the page loads. |
| `assets/videos/` | Reserved for `store-promotion.mp4` (not yet available). |
| `assets/images/` | Ape reference images. |
| `backups/` | Earlier versions of `index.html` (v13–v19). |

## Run locally

`index.html` still points at claude.ai asset URLs for the model, so the monkey will not load until the `ASSETS` map is changed to the local files (see `HANDOFF.md` §11, task 1). After that:

```
cd abhigyan-portfolio
python -m http.server 8000     # or: npx serve .
```

Open http://localhost:8000. Do not open the file with `file://` (the model is fetched).

## Continue with Claude Code

```
cd "E:\My 3d Portfolio\abhigyan-portfolio"
claude
```
Then say: "Read HANDOFF.md and CLAUDE.md, then wait for my first task."
