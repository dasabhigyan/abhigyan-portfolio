# Development notes

Technical notes recovered from the chat. The original build scripts were lost in a sandbox reset; `index.html` is the source of truth.

## Model pipeline (how hi/lo were made)
1. Source `newmonkey.glb` (50.9 MB, 886,882 vertices, textures 4096/2048/4096).
2. `gltf-transform` + meshoptimizer: hi = full topology, quantised, resized textures (11.4 MB); lo = about 12% of triangles (4.3 MB).
3. Each saved as base64 text (`glb_hi.b64.txt` 15.2 MB, `glb_lo.b64.txt` 5.7 MB) because the Artifact host only accepted text/base64 assets.
4. Eye data: eyeball vertices found by position/colour near the two eye centres, lid vertices by height around the eye; stored in `ED` as vertex indices per LOD. Indices depend on the exact output files. Do not regenerate the GLBs without regenerating `ED`.
5. Locally you may switch to serving the binary `.glb` files directly, but that changes the loader and is a separate task.

## Loader notes
- Meshopt-quantised GLBs use interleaved, normalised int16 attributes; read with stride/offset and de-quantise manually (a first attempt that ignored stride rendered giant triangles).
- Runtime skinning: 2 bones (spine, head), weights from a smoothstep of vertex height (-.30 → .25).
- `fx` vertex attribute (4 bytes): eye id, eyeball flag, lid weight.

## Camera
See `HANDOFF.md` §3. Debug hooks: `window.__cam`, `window.__face`, `window.__LOD`, `window.__resView`.

## Testing method used in the chat
- Playwright (Chromium, software WebGL via swiftshader) against a local static server. Renders at 1–2 fps, so use it for layout and state checks, not smoothness.
- Sandbox blocked CDNs, so libraries were mirrored from npm (three@0.128.0, gsap@3.12.5, lenis@1.1.18, fontsource fonts) and requests routed to them in Playwright. On a normal machine the CDNs work.
- Checks that were run: console errors, failed requests, horizontal overflow, scroll through every section, cursor gaze via `__face`, `__cam` values over scroll, reduced-motion static fallback, link clickability, at 1440×900, 1280×720, 820×1180, 390×844.
- Not measured: real-GPU frame rate, real-time blink, phone performance.

## Gotchas
- A GSAP tween at time 0 of a scrubbed timeline applies its start values at load. Offset by `.004`.
- Works pan uses `margin-top:-60svh` and a `--scrim` CSS variable fade to avoid a dead scroll beat before Works.
- Skip rendering when the first Works column fully covers the canvas.
- Keep `.w-name.ph{color:#e9e8df}`; otherwise names inherit cream.
- Screenshot ghosting mid-pan is a software-render artefact.

## Reverted ideas
Hero redesign (frame, "+" corners, "Abhigyan Das" headline, extra lights) → `backups/index.v14-hero.html`. Not to be reapplied unless requested.

## Loading, sharing and accessibility

- Fonts: the Latin `@font-face` rules from Google Fonts are written into the page, so no font stylesheet blocks the first paint. To add a weight or family, copy its `/* latin */` rule from the Google Fonts CSS.
- Libraries use `defer` and the inline scripts are `type="module"`, so they run in order after the page is parsed.
- Works photos: the page uses `creative-work.webp` and `content-creation.webp`, made from `cwplaceholderimage.png` and `profile.jpg` (the originals stay in the repo but are not deployed).
- `ape-fallback.webp` is only downloaded when WebGL is unavailable (`html.no-gl`).
- `vercel.json` sets caching. Models are cached for 30 days: if a model file changes, give it a new file name.
- If the site moves to another domain, update the canonical, Open Graph and JSON-LD URLs in `index.html`, plus `robots.txt` and `sitemap.xml`.
- Screens at exactly 3:4 (iPad portrait) use the phone layout in both CSS and JS.
- After a phone is rotated, the canvas is measured again once the pinned sections have been laid out.
