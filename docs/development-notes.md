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

## Model loading

- `window.__3d` (above the library tags in `index.html`) runs a background worker. It starts the graphics card and turns the base64 `.glb` into plain arrays, so neither freezes the page. GLTFLoader is no longer used; meshopt is loaded inside the worker.
- Browsers without worker support, or where the worker fails, run the same `unpack()` on the page.
- `upload()` sends pictures (in strips of 1024 rows) and geometry to the graphics card in pieces and waits for each to finish.
- The light and detailed models contain the same pictures. They are fingerprinted, and the detailed model reuses the ones already uploaded.
- `unpack()` expects this file layout: one mesh, one material, three JPEG pictures, meshopt-compressed Int16 positions, Int8 normals, Uint16 UVs and Uint32 indices. A re-exported model needs the same layout, and new `ED` eye data.

## Hero content

- Availability: edit the text in `.h-status`, or set `data-available="no"` on it to hide the line. The location is the next `<p>`.
- The hero text hangs from one line just above the shirt print (`.hero__txt { bottom }`), so the print is never covered. On phones the buttons and the availability line sit below the print.
- `.hero` is above the Résumé layer but ignores the pointer, except for its buttons, which switch off once faded out.
- "Explore My Work" scrolls to where the first Works column has finished sliding in, not to the section's start, which is empty.
- The name is the headline (`.h-title`); the three-part tagline below it is `.h-tag`.
- If the headline changes, also update the page title, the Open Graph tags and `assets/images/share-card.jpg`.

## Services section

- `#services` sits between Works and Contact. It is a normal (unpinned) block in the Works style, so the pinned Hero, Résumé and Works scroll is unaffected.
- Abhigyan confirmed that he offers all 24 listed services. If one is removed from the folded list, correct its "3 more" text.
- Tools & Technologies and the "Discuss a Project" button on each card were removed (`backups/index.v35-pre-services-trim.html`). The one Contact button is "Let's Discuss Your Project". The five How I Work steps are worded to fit all four services.
- The "View Related Work" links and the script that moved Works to a column (`showCol`) were also removed (`backups/index.v37-pre-related-links.html`).
- Every `#contact` link resets the email link; with `data-ask=""` it sets the subject "Project inquiry".

## Projects section and case studies (approved and live)
- **Source of truth:** `data/projects.mjs` (types are documented at the top). `node tools/build-projects.mjs` writes the `#projects` section of `index.html` (only between its two markers), `work/<slug>/index.html` and `sitemap.xml`. Never edit those by hand. The generator stops on bad slugs, categories, statuses, missing images, or a link to a private repository.
- **Add a project:** put `<file>.webp` and a half-width `<file>-sm.webp` in `assets/projects/<slug>/`, add an object to the data, run the generator. Any field left out hides its section.
- **Filters** appear at 4 or more projects (`FILTERS_FROM`); then every project is a card. Previous/Next appear from 2 projects.
- **Shared by all case studies:** `assets/css/case.css`, `assets/js/case.js` (the pages link them with a content hash, so rerun the generator after editing them).
- **Discuss a Similar Project** opens `/?project=<slug>#contact`; the contact script only accepts projects present on the page.
- **Planora:** role, problem, solution, challenges, results, lessons, future and duration are left out, so those sections are hidden. Add the field to the data to show one. Screenshots are the live app with sample tasks.
- **Rollback:** `backups/index.v34-pre-projects-system.html`, `development-notes.v34-…`, `sitemap.v34-…`; then remove `data/`, `tools/`, `work/`, `assets/css/`, `assets/js/`, `assets/projects/` and the last block of `.vercelignore`.

## Video section and video case studies (approved and live)
- **Source of truth:** `data/videos.mjs` (types at the top). `node tools/build-projects.mjs` also writes the `#videos` section (between its two markers in `index.html`) and `work/video/<slug>/index.html`. Components live in `tools/videos.mjs`, the player in `assets/js/video.js`, the styles in `assets/css/video.css`. The development pages do not load either file.
- **Add a video:** an H.264 MP4 in `assets/videos/` (not HEVC, which some browsers cannot play; index at the front of the file), `poster.webp` at the video's own size in `assets/projects/<slug>/`, optionally a silent clip of a few seconds for `preview`, then an object in the data. `width` and `height` decide the shape on the page.
- **Hidden until there is something real to show:** showreel (`showreel` is null), category filters (from 4 videos, `FILTERS_FROM`), and editing tools (`software`). They were tested with temporary clips outside the project.
- **Loading:** no video is requested until hover (the silent clip; mouse only, never with reduced motion) or a click. One video plays at a time; leaving the screen pauses it; stopping frees it and keeps the place. YouTube (no-cookie) and Vimeo load only after a click.
- **Sources:** `patisserie` uses `promo-h264.mp4`, made from `promo.mp4`. The Works rows still use `music.mp4` and `promo.mp4` (HEVC).
- **Case studies have two parts only:** title, video, description, details and checked links (`links`); then related videos and navigation. The template in `tools/videos.mjs` gives every video the same page.
- **Previewing:** use a local server that supports byte ranges, or seeking will not work (`python -m http.server` does not).
- **Rollback:** restore `index.html`, `sitemap.xml`, `tools/build-projects.mjs` and this file from the `v39-pre-video` copies in `backups/`; remove `data/videos.mjs`, `tools/videos.mjs`, `assets/css/video.css`, `assets/js/video.js`, `assets/projects/rooh/`, `assets/projects/patisserie/`, `work/video/`, and `promo-h264.mp4`, `rooh-preview.mp4`, `patisserie-preview.mp4` in `assets/videos/`.
- **Services** now has three cards (Photography removed): three columns from 900px, one row per card from 700px, stacked on phones. **Undo this step only:** copy everything in `backups/v40-pre-video-trim/` back over the project.

## Contact and project inquiry (approved and live)
- **Start a Project** downloads `assets/js/inquiry.js` and `assets/css/inquiry.css` on first use and opens a four-step drawer on the left, so the ape stays visible. If that download fails, the button opens an email instead.
- **Sending:** the form posts to `api/inquiry.mjs`, a Vercel Function that checks everything again and emails it through Resend (plain `fetch`, no package). The service, budget and timeline lists are in both files: change both. Nothing is stored or logged.
- **Protection:** same-site requests only, size limit, hidden trap field, three-second minimum, five inquiries per visitor in ten minutes, and repeats sent once. The visitor limit lives in each server instance's memory, so it stops bursts, not a determined attacker.
- **Settings:** `.env.example` lists them. Locally they go in `.env.local` (ignored by Git), online in Vercel > Settings > Environment Variables, then redeploy. Without them the form shows its error and offers an email link.
- **Preview:** `node tools/serve.mjs` serves the site on http://localhost:8765 and runs the inquiry address.
- **Ape phrases:** the `lines` list in `index.html`. The availability line under Contact is copied from the hero's, and "Recent work" from the projects and videos on the page.
- **Events:** `assets/js/track.js` names them. No analytics service is connected, so nothing is sent. Open the site with `?events` to see them in the console. It must never receive anything a visitor types.
- **Version numbers:** rerun `node tools/build-projects.mjs` after changing `inquiry` or `track` files.
- **Rollback:** copy `backups/v41-pre-contact/` back over the project; remove `api/`, `.env.example`, `tools/serve.mjs`, `assets/js/inquiry.js`, `assets/js/track.js` and `assets/css/inquiry.css`.

## Résumé PDF and profile links (approved)
- **PDF:** `data/resume.mjs` holds the words, `node tools/build-resume.mjs` makes `assets/resume/Abhigyan_Das_Resume.pdf` (A4, real text and links) and `preview.png` with the installed Chrome. Run `node tools/build-projects.mjs` afterwards, so the page gets the new version number. It warns if the résumé passes one page.
- **Viewer:** "View Résumé" loads `assets/js/resume.js` and `assets/css/resume.css` on first use. A mouse computer with a PDF reader shows the real PDF; phones and other browsers show a picture that opens the PDF. If the script fails, the link opens the PDF itself.
- **Profiles:** `data/profiles.mjs` is the only place to edit a profile address. The build writes the "Find Me Elsewhere." group, the Contact links, links marked `data-profile="id"` (Works) and the `sameAs` list; the PDF reads it too. A profile needs a checked address and `visible: true`.
- **Scroll:** the buttons share the heading's fade in and out. The profile group is inside `.r-list`, so the pinned length and camera did not change; the list moves slightly faster.
- **Links at the end of the Résumé on phones:** the Works pin wrapper covered them, so it now lets taps through.
- **Rollback:** restore `index.html`, `data`, `tools`, `work`, `docs`, `assets/js/track.js` and `sitemap.xml` from `backups/v42-pre-resume/`, then remove `assets/resume/`, `assets/js/resume.js`, `assets/css/resume.css`, `data/resume.mjs`, `data/profiles.mjs` and `tools/build-resume.mjs`.

## Navigation and scrolling (approved)
- **Where:** all in `index.html`: the header, `.n-menu` and `.n-prog` markup, the "section links" styles, and the script block that starts "Getting around".
- **Header:** section links show from 73.75rem (1180px); below that a menu button opens a modal `<dialog>`. It hides after about 70px down and returns after about 24px up, and never hides while a key-focused item or the Work list is in use.
- **Active section:** section positions are measured when the layout changes (ResizeObserver, ScrollTrigger refresh), not while scrolling. An observer alone cannot judge the two pinned sections.
- **Landing points:** `__land("resume" | "work")` gives the place where a pinned section has its content on screen. Other sections land on their top edge.
- **Addresses:** existing ids are unchanged. `#development`, `#video-editing`, `#works`, `#about` and `#home` are also accepted (the last two open the top). A link click adds one history entry; scrolling adds none. The scroll position is stored on leaving and corrected on return.
- **Spacing:** only Contact's top padding changed, `clamp(6rem,18vh,12rem)` to `clamp(5rem,12vh,8rem)`.
- **Rollback:** restore `index.html` and `docs` from `backups/v43-pre-navigation/`.

## Interface refinement (approved)
- **One column:** `.serv` and `.contact` share `--pad`, the same 86rem column as the case study pages. Works stays full width on purpose: it is a sideways stage.
- **Labels:** text that carries information is at least 11px, except the hero status on phones (kept, so it fits one line) and the address bar drawn on the Planora picture.
- **Résumé:** `--b` starts the list's fade below the View and Download buttons on short screens.
- **Hero:** the description is heavier with a tighter shadow; nothing in the hero moved.
- **Works pictures** grow with the window from about 1760px. **Contact heading** stays on one line on phones.
- **Case studies:** eight facts sit in two rows of four. **Video cards:** links end on one line.
- **404.html** is made by `tools/build-projects.mjs`; the local preview serves it too.
- **Known limit:** the videos are 640x360 and 720x406, so their posters look soft when shown large.
- **Rollback:** restore `index.html`, `tools`, `work`, `docs` and `assets/css` from `backups/v44-pre-polish/`, then remove `404.html`.

## Mobile responsiveness (approved)
- `index.html`: one block at the end of the styles, "phones, tablets and touch screens". Desktop rules are untouched (checked element by element at 1280, 1440, 1920 and 2560).
- Phones on their side (`max-height:29rem`): hero, resume, Works and Contact are composed for the low height.
- `--pad` includes the side safe areas (notch) everywhere; the hero is pulled back under a top notch so it lines up with the 3D scene.
- `pointer:coarse`: tap areas are at least 44px and links answer a press.
- Larger browser text wraps or stops at the screen edge (checked at 125, 150 and 200%).
- `assets/js/inquiry.js` `fit()`: the drawer follows `visualViewport`, so the phone's keyboard does not cover the field or the buttons.
- Navigation script: turning a touch device returns to the same place in the same section, also when a dialog was open.
- Case studies: screenshots share one height on phones.
- Rollback: copy `backups/v46-pre-mobile/` back over the project, then run `node tools/build-projects.mjs`.

## CodeHub logo in the header (green code logo, approved)
- `assets/images/codehub-mark.webp` (128 x 128): the round green `</>` logo. It replaced the black "CH" logo. Use a new file name when the logo changes, so browsers do not show a saved old one.
- `index.html`: a link before the GitHub icon (`.nav .ch`), same size and shape, opening https://codehub-xi.vercel.app/ in a new tab, tooltip "Explore CodeHub".
- Below 360px wide the header has no room, so the same link sits at the top of the menu instead (`.n-menu .n-ch`).
- Only the homepage header; the case study pages are unchanged.
- Rollback: the CH logo is in `backups/v49-pre-green-logo/`, the long logo in `backups/v48-pre-ch-logo/`.
