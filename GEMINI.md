# TechNicol Productions LLC — Website Architecture & Rules (`technicolproductions.com`)

## Brand & Positioning
- **Operator:** Kevin Nicol — W-2 & Freelance Multi-Department Stagehand (A2 / L2 / V2 / B2 / Carpentry) based in Reynoldsburg, OH (Greater Columbus Area).
- **Business Entity:** TechNicol Productions LLC (State of Ohio Entity #5651932, Validation #202621805304, formed July 23, 2026).
- **Credentials & Insurance:** U.S. DOL OSHA 10-Hour General Industry Card #14-703327842 (CareerSafe #CS-0006366590); American BLS CPR/AED & First Aid #78022; Next Insurance US Company (NAIC #16285) Commercial General Liability $1M/$2M (Policy #NXTJLHHQLR-00-GL).

## Non-Negotiable Technical & Design Rules
1. **Never copy heavy media folders (`assets/portfolio/`, `assets/audio/`, `assets/videos/`) into temporary directories**—OneDrive stalls on large copies. Always inspect or process media in place.
2. **Background Slideshow (`assets/js/background.js` & `technicol-background-slideshows.json`):**
   - Must autoplay immediately on `DOMContentLoaded` (`isPlaying = true`).
   - Must keep `assets/portfolio/02c/chvala-fiji-village-kevin-nicol-boom-mic-ron-chvala-camera-children.webp` locked as Slide 1 on initial load, then shuffle the remaining slides on every refresh.
   - Uses ~8-minute total runtime featuring crisp, naturally enhanced photos (including sharp T.S.O. rehearsal/rigging shots), slow Ken Burns zooms/pans, varied transitions, dark graphite translucent cards for foreground readability, and click-to-lightbox photo inspection.
3. **Hero 3D Logo (`assets/videos/tp-llc-3d-logo.mp4`):** Must remain `muted autoplay loop playsinline preload="auto"` with `defaultMuted = true`.
4. **Work Experience & Field History (`#experience`):**
   - Section heading and primary nav link must read **Work Experience & Field History**.
   - Features expanded resume-led narratives and **9 clickable, resizable company logo thumbnails** opening in new tabs (`target="_blank" rel="noopener noreferrer"`):
     - **RockForce:** `assets/images/logos/logo-rockforce-hires.png` -> `https://rockforce.com/`
     - **TechNicol Productions LLC:** `assets/videos/tp-llc-3d-logo.mp4` (with `assets/images/technicol-logo-poster.png`) -> `https://www.linkedin.com/company/technicol-productions-llc/`
     - **AKAV LLC:** `assets/images/logos/logo-akav-llc-hires.png` -> `https://www.linkedin.com/in/akav-llc-ak-lamoza-826aaa197/`
     - **ON Services:** `assets/images/logos/logo-on-services-hires.png` -> `https://www.onservices.com/`
     - **Rhino Staging:** `assets/images/logos/logo-rhino-staging-hires.png` -> `https://www.rhinostaging.com/`
     - **I.A.T.S.E. Local 42:** `assets/images/logos/logo-iatse-local-42-hires.png` -> `https://iatse42.org/`
     - **Theatrical Media Services (T.M.S.):** `assets/images/logos/logo-tms-hires.png` -> `https://www.tmsomaha.com/`
     - **Trans-Siberian Orchestra (T.S.O.):** `assets/images/logos/logo-tso-hires.png` (Red TSO lightning monogram) -> `https://www.trans-siberian.com/`
     - **Chvala & Company Productions:** `assets/images/logos/logo-chvala-and-company-hires.png` -> `https://www.filmvideo.org/`
5. **Logo Asset Preservation & Quality Standards (`assets/images/logos/`):**
   - **Preserve Existing High-Resolution Logos:** Keep the finalized high-resolution `.png` assets already in `assets/images/logos/` untouched—especially the restored circular `logo-iatse-local-42-hires.png` (`1200×1218`, *"UNION STAGE HANDS • OMAHA, NE • SIOUX CITY, IA"* emblem), `logo-tso-hires.png` (red TSO lightning monogram), and `logo-tms-hires.png`—and do not overwrite them via web search or staged update scripts. All logo links in `index.html` must reference `.png` (no stale `.jpg` copies).
   - **Standard Pipeline for Future Logo Additions/Updates:** If adding or refreshing a company logo PNG in `assets/images/logos/`, trim outer borders with generous uniform margin padding (32–36px on all sides), upscale to high resolution (`>= 1000px` wide) with Lanczos resampling, normalize contrast/background onto clean transparent alpha or crisp uniform `#FFFFFF` matching sibling logos, apply subtle unsharp-mask clarity (`radius=1.2–1.5, percent=135–150, threshold=3–4`), and save as an optimized `.png`.
6. **Production Portfolio (`#work`):** Uses a modular `Pictures | Videos` tab switcher, `4:3` preview thumbnails (`object-fit: cover`), the `Misc` category (never `Pyro`) with the Nebraska Regional Poison Control Center YouTube embed (`https://www.youtube.com/watch?v=PRAMCjP3NI8`), and zoomable/scrollable full-screen press clippings (`Omaha World-Herald` Aug 28, 2011 Pages 1 & 2).
7. **About Me (`#about`) & Original Compositions (`#compositions`):**
   - Preserve the Don Henley custom CMA guitar photo (`2008-11-07_qwest-center-omaha_eagles-cma-tour_kevin-nicol-playing-don-henley-custom-guitar.jpg`) and B-minor story in `#about`.
   - Keep only *My Driving Silence* (Spotify album embed) and *America's Marine Aviators* (IMDb poster + IMDb link `https://www.imdb.com/name/nm3438439/`) as featured thumbnails, paired with the two standalone HTML5 audio players (`#studio-player` 12-track catalog and `#score-player` with *Comets Firing* live as Track 1 of 6).
8. **Typography & Local Preview:** Use strict Title Case on all section headings and navigation links. Preview locally using `npx --yes http-server -p 8080 -c-1`.
