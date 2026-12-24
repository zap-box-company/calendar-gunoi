# Film 1, versiunea B: „Dăm timpul înapoi”

Build plan for the executor. Nothing is rendered yet. Work only in `video/film1b/`, plus two appended lines in `video/voce.js` and new files in `video/voce/`. Do not change `video/film1/` or `video/niciodata-din-nou.mp4`.

**Output:** `video/niciodata-din-nou-b.mp4`, 1080x1920, 30 fps, H.264 + AAC, **26.0 s**, under 16 MB.

## 1. Idea and difference from A

| | A (42 s) | B (26 s) |
|---|---|---|
| Opening | Dark, two headlights wake up | The truck is already leaving, the neighbour runs after it with a full bin, text readable on frame 0 |
| Structure | Chronological, a week passes | Failure, rewind to the evening before, same morning again with a good ending |
| Device | Film-trailer pacing | A clock on screen: 06:00, back to 20:00, then 06:00 again |
| Ranks tower, monster build-up | Yes | Cut |
| End card | "Program 2027 inclus" | "Gratuit. Fără reclame. Fără cont." |

The film must be understood with the sound off.

## 2. Scenes (seconds, exact)

`S = [0, 2.0, 4.4, 6.8, 11.0, 13.8, 19.2]`, `END = 26.0`. These times hold with or without the new voice lines.

| # | Start-end | Picture | On-screen text (exact) | Source in film1 |
|---|---|---|---|---|
| 1 Hook | 0.0-2.0 | Neighbour running, dragging the full bin. Red tail lights shrink away at right. At 0.9 a slipper flies off. | Clock **06:00**. From frame 0: **AI UITAT GUNOIUL.** At 0.45: **PREA TÂRZIU.** | `scenes[1]` (sc 3) + red glows from `#tail` |
| 2 Stuck | 2.0-4.4 | One slipper, bin leans on him, lid on his shoulder, fly | Clock 06:00. **ÎNCĂ O SĂPTĂMÂNĂ.** At 3.5: **ÎMPREUNĂ.** | `scenes[2]` (sc 4) |
| 3 Rewind | 4.4-6.8 | 4.4-5.2 scene 2 backwards; 5.2-6.2 scene 1 backwards (slipper returns to the foot); 6.2-6.8 near black. Blue tint, scan lines, a drawn "rewind" double triangle. | Clock spins 06:00, 04:30, 02:00, 23:40, 22:10, **20:00**. **DĂM TIMPUL ÎNAPOI.** From 6.2: small **Aseară, 20:00** | new overlay on sc 1 and sc 2 |
| 4 Notification | 6.8-11.0 | Phone lights his face, card rises at 6.95. At 9.0 slow punch-in on the card (scale 1 to 1.04). | Clock 20:00. Card text unchanged from A (see below) | `scenes[4]` (sc 6) |
| 5 Fast cuts | 11.0-13.8 | Slipper 11.0, belt 11.35, hand 11.7, gate 12.05, bins land 12.4, finger taps "Da" 13.15 | Clock 20:00. At 12.5: **+15 PUNCTE**, button **Da** | `scenes[5]` (sc 7), **night** background |
| 6 Same morning | 13.8-19.2 | Dawn. Truck brakes with teeth showing; at 16.2 its face softens; it lifts the bins 17.2-18.8. He drinks coffee. | Clock 06:00. 14.1-16.4: **VINE DIN NOU.** From 16.5: **PUBELA ERA LA POARTĂ.** | `scenes[6]` (sc 8) |
| 7 End card | 19.2-26.0 | Green card. At 22.3 the slipper lost in scene 1 lands on the icon. | Section 5 | `scenes[8]` (sc 10) |

Card text, copied from A without changes: „Ai scos gunoiul?” / „😄 Pune-ți papucii. Misiunea „Poarta” începe acum.” / „🗑️ Menajer + Biodeșeu – Pubelă neagră + Pubelă maro” / [Da] [Snooze 30 min].

Use ș and ț with comma below (U+0219, U+021B), never cedilla.

## 3. Voice

Existing clip lengths, measured with ffprobe: f1-01 2.91, f1-02 4.60, f1-03 3.98, f1-04 4.11, f1-05 2.52, f1-06 5.02, f1-07 2.77, f1-08 6.02, f1-09 4.74, f1-10 3.34 s. All cut points below lie inside silences found with `silencedetect` (-35 dB). Which words lie between the cuts is inferred from the script, so listen to each cut.

| Start | File | In-out | Tempo | Ends | Line |
|---|---|---|---|---|---|
| 0.45 | f1-03 | 2.90-3.98 | 1.0 | 1.53 | Prea târziu. |
| 2.10 | f1-04 | 0-1.80 | 1.15 | 3.67 | Încă o săptămână. |
| 4.50 | **f1b-01 (new)** | whole | 1.0 | max 6.70 | Dăm timpul înapoi. |
| 7.00 | f1-06 | 0-5.02 | 1.15 | 11.37 | Pune-ți papucii. Misiunea Poarta începe acum. (runs over the cut on purpose) |
| 11.45 | f1-07 | 0-2.66 | 1.1 | 13.87 | De data asta, e pregătit. |
| 14.00 | f1-08 | 0-2.55 | 1.15 | 16.22 | Monstrul a venit. |
| 16.50 | f1-08 | 3.25-6.02 | 1.15 | 18.91 | Pubela era deja la poartă. |
| 19.40 | f1-10 | 0-3.34 | 1.0 | 22.74 | Program Gunoi Sâncraiu. Pe Google Play. |
| 23.00 | **f1b-02 (new)** | whole | 1.0 | max 25.60 | Gratuit. Fără reclame. Fără cont. |

Only two new lines. Limits and fallbacks:

- **f1b-01:** maximum 2.20 s after trimming; tempo up to 1.15 is allowed to fit. Fallback: `f1-05`, 0-2.52, tempo 1.15, start 4.50, ends 6.69 („Niciodată din nou.”). With the fallback, the scene 3 text becomes **NICIODATĂ DIN NOU.** so voice and text match.
- **f1b-02:** maximum 2.60 s after trimming, same tempo rule. No existing clip makes this claim. Fallback: split f1-10. Play 0-2.25 at 19.40 („Program Gunoi Sâncraiu.”) and 2.25-3.34 at 23.00 („Pe Google Play.”). The claims stay as on-screen text.

Generation: append to `lines` in `video/voce.js`, then run `node video/voce.js` once from the repo root. Existing files are skipped, so it asks only for these two.

```js
['f1b-01', 'Algenib', TRAILER, 'Dăm timpul înapoi.'],
['f1b-02', 'Algenib', TRAILER, 'Gratuit. Fără reclame. Fără cont.'],
```

The script retries each line up to 4 times. If it reports 429, stop it and use the fallbacks; do not run it again. Keep each raw take in `voce/brut/`, then trim silence at both ends into `voce/`:

`ffmpeg -y -i voce/brut/X.wav -af "silenceremove=start_periods=1:start_threshold=-40dB,areverse,silenceremove=start_periods=1:start_threshold=-40dB,areverse" voce/X.wav`

## 4. Build steps

### 4.1 Copy
From `film1/` to `film1b/`: `index.html`, `mix.py`, `mux.sh`, `frames.sh`, `gsap.min.js`, `icon-512.png`, `fonts/`, `sfx/`. Do not copy mp4 files, `mix.wav` or `.hyperframes/`.

`cues.js`: `window.CUES = {"S":[0,2.0,4.4,6.8,11.0,13.8,19.2],"END":26,"new1":true,"new2":true};`
Set `new1` or `new2` to `false` when that line uses its fallback. Both `index.html` and `mix.py` read these flags.

### 4.2 `index.html`
1. Root: `data-composition-id="film1b"`, `data-duration="26"`; last line `window.__timelines['film1b']`.
2. Delete `scenes[0]` (headlights), `scenes[3]` (t5), `scenes[7]` (ranks), plus `rows` and `steps`. Delete their animation blocks: "signature: truck", "scene 5" and "scene 9". Remaining order: sc0 hook, sc1 stuck, sc2 card, sc3 fast cuts, sc4 truck, sc5 end card.
3. Visibility. Replace the `starts.forEach` line with an explicit list, because sc0 and sc1 appear twice:
   - sc0: 0-2.0 and 5.2-6.2
   - sc1: 2.0-4.4 and 4.4-5.2 (continuous, 2.0-5.2)
   - sc2: 6.8-11.0; sc3: 11.0-13.8; sc4: 13.8-19.2; sc5: 19.2-26
   - Give `#sc0` CSS `opacity:1`, so frame 0 does not depend on a `set` at time 0.
4. Fog list: keep only `#fd` -160 and `#fe` -300 (0-2.0), `#ff` 30 (2.0-4.4), `#fg8` 50 (13.8-19.2). Replace the `starts[sc]` lookup with these times.
5. **Clock**, one overlay above all scenes, visible 0-19.2: pill at top 236, height 80, width 300, centred, background `#0D1524`, border `#FFD54A`, Segoe UI Black 56 px. Stack one element per value and switch opacity with `tl.set`: 06:00 at 0; 04:30 at 4.6; 02:00 at 4.95; 23:40 at 5.3; 22:10 at 5.65; 20:00 at 6.0; 06:00 at 13.8. The first value has CSS opacity 1.
6. **Scene 1** (`B = 0`):
   - Red glows: `<g id="tail0">` with two circles r 110, `url(#rglow)`, at (930,1120) and (1030,1120), after `#st3` and before the hero. Scale 1.2 to 0.3 over 0-1.8, `svgOrigin:'980 1120'`. No rear view of the truck is drawn.
   - Slipper times: `B+2.2` becomes 0.9, and the drift tween starts at 1.9 and lasts 0.1. The spin lasts 1.1. Run loop: 7 steps.
   - `#t3a`: top 340, 118 px, `<span>Ai uitat</span><span>gunoiul.</span>`, **no `pop`**. `#t3b` „Prea târziu.”: top 620, `pop` at 0.45.
7. **Scene 2** (`C = 2.0`): `#t4` top 336. Put an id on the „Împreună.” span and show it at 3.5. Finish the lid by 3.6 and the fly path by 4.4 (step 0.4).
8. **Scene 3:** a full-screen `#rw` div above sc0 and sc1, below the clock, visible 4.4-6.8.
   - Background `rgba(20,50,110,.35)` with horizontal scan lines (`repeating-linear-gradient`); from 6.2 solid `#070B14`.
   - Rewind symbol: two SVG triangles pointing left, centred at y 820, about 200 px wide, hidden from 6.2.
   - Main text: top 380, 130 px. `new1` true: `<span>Dăm timpul</span><span class="y">înapoi.</span>`; false: `<span>Niciodată</span><span class="y">din nou.</span>`. Visible 4.5-6.8.
   - „Aseară, 20:00”: top 720, Segoe UI Bold 56 px, `#9FB0C8`, visible 6.2-6.8.
   - Hide `#t4` at 4.4, and `#t3a` and `#t3b` at 2.0, so old text does not show under the overlay.
   - Reverse tweens with `ft`: 4.4-5.2 `#b4` -9 to 0 and `#b4-lid` -38 to 0. 5.2-6.0 `#fly3` from (200,860) to (535,1470), `#fly3s` 700 to 0 and scale 2 to 1. At 6.0 hide `#fly3` and show `#h3-slL`. 5.2-6.2 `#st3` x 120 to 0, `#tail0` scale 0.3 to 1.2, and `#h3` bouncing as in the run loop.
9. **Scene 4** (`E = 6.8`): card top 345; entry at 6.95. Add the punch-in on `#card`: scale 1 to 1.04, 9.0-10.8.
10. **Scene 5** (`F = 11.0`):
    - In `s7d` and `s7e` replace `fill="url(#dawn)"` with `fill="#10182A"`. This is the evening before; the +15 points are only for that.
    - Cut step 0.35 instead of 0.5: 11.0, 11.35, 11.7, 12.05, 12.4. Every tween inside a cut lasts at most 0.3 and starts with its cut.
    - Bins fall at 12.4 and 12.5. `#t7` at 12.5, top 340. `#da7` and `#finger` appear at 12.8; button press at 13.15.
11. **Scene 6** (`H = 13.8`): arrival unchanged. Eyebrows soften at 16.2; mouth, smile, lids and pupils at 16.4; arm at 17.0; lift 17.2-18.8. Add `#t8a` „Vine din nou.”, yellow, top 340, 118 px, `pop` at 14.1, hidden at 16.4. `#t8` top 340, `pop` at 16.5.
12. **End card** (`J = 19.2`): section 5. Slipper falls 21.7-22.3 and squashes at 22.3.

### 4.3 `mix.py`
Keep the helpers, ducking and output code. Replace the voice loop, the music block and the effects block, because all of them are tied to A's scene indexes. Also delete the line `mus[int((S[2]+3.7)*SR):int(S[3]*SR)]=0`.

- **Voice:** a list of `(file, in, out, start, tempo)` from section 3, chosen by `new1` and `new2`. Load with `-af atrim=IN:OUT,asetpts=PTS-STARTPTS,atempo=T`, with 10 ms fades at both ends. For new clips use the whole file. Keep the assert that no line starts before the previous one ends, assert that the last ends before 26.0, and assert the maximum lengths of the new clips.
- **Music:**

| Time | Music |
|---|---|
| 0-2.0 | `beat(0,2.0,D)`, full energy from the first frame |
| 2.0-4.4 | `drone` at 0.05 and three sad `pluck` notes at 2.3, 3.0, 3.7 |
| 4.4-6.8 | `drone` rising: D to 5.6, then D*1.189 |
| 6.8-11.0 | silence until 9.0 for the joke, then a quiet `drone` at 0.06 |
| 11.0-13.8 | `beat(11.0,13.8,D)` |
| 13.8-16.4 | `drone` D at 0.12 |
| 16.4-19.2 | `beat(16.4,19.2,D*2,.5)` |
| 19.2-26 | A's final D major chord at 19.3, `beat(19.2,24,D*2,.6)`, `drone` D at 0.10 to the end |

- **Effects** (file or helper, time, gain):

| Time | Effect |
|---|---|
| 0.0 | `impact-bass-1` 0.6; `engine` fading out 0-2.0, `ramp` 0.6 to 0.05 |
| 0-1.8 | `splat()` every 0.3, 0.4 |
| 0.9 | `whoosh-cinematic` 0.5, cut to 1.1 s with a fade |
| 2.3 | fly buzz from A, 2.0 s, 0.04 |
| 4.4 | `glitch-1` 0.35, cut to 2.0 s with a fade |
| 4.6, 4.95, 5.3, 5.65, 6.0 | `click-soft` 0.5, one per clock change |
| 6.2 | `impact-bass-2` 0.6 |
| 6.95 | `notification` 0.7 |
| 11.0, 11.35, 11.7, 12.05 | `whoosh-short` 0.5 |
| 12.7, 12.8 | `kick()` 0.7 as the bins land |
| 12.5 | `sparkle` 0.5 |
| 13.15 | `click` 0.6 |
| 13.8 | `engine` 1.0 s, 0.5; air brake from A at 14.65, 0.25 |
| 16.4 | `pop` 0.5; purr from A 16.4-19.2, 0.13 |
| 22.3 | slipper landing from A (`noise` 0.7 + `kick` 0.4) |

### 4.4 `mux.sh`
**Two dangerous lines:** the copied file writes over the approved film A. Change both `../niciodata-din-nou.mp4` to `../niciodata-din-nou-b.mp4`, and `-t 42` to `-t 26`. Do this before running anything.

### 4.5 Order
1. Record A's hash (section 6).
2. Copy the files; fix `mux.sh`.
3. Make the two voice clips or set the fallbacks. Settle the flags.
4. Edit `index.html`.
5. From `film1b/`: `npx hyperframes@0.10.68 render . -o draft.mp4 -q draft -f 30`.
6. Make the stills (section 6) and fix problems. At most 3 draft rounds.
7. `python mix.py`.
8. `npx hyperframes@0.10.68 render . -o video.mp4 -q high -f 30`, then `bash mux.sh`.
9. Run the final checks and delete `draft.mp4`.

## 5. End card (19.2-26.0)

Meta places buttons and the caption over the lower part of a Reel. This card therefore keeps all text above y = 1250. That limit is from memory and was not checked against Meta's current guide.

| Element | Position and size | Visible |
|---|---|---|
| App icon | left 450, top 270, 180 px, radius 40 | whole card |
| **Program / Gunoi Sâncraiu** | top 475, 92 px, two lines | whole card |
| Sâncraiu de Mureș și Nazna | top 698, Bold 46 px | whole card |
| Aplicație neoficială | top 762, Bold 38 px | whole card |
| Pill: Pe Google Play | top 835, 500 px wide, 56 px | whole card |
| **Gratuit. Fără reclame. Fără cont.** (yellow, one line) | top 990, 48 px, `white-space:nowrap`; use 44 px if wider than 940 px | from 19.6 to the end |
| **Trimite-l vecinului / în papuci.** (white) | top 1080, 68 px, two lines | from 22.3 to the end |

The slipper (scale 0.8) lands on the icon's top right corner, at about x 605, y 280. Adjust by eye on the still at 22.5.

**Truth of the claims:** free and no account are stated in `docs/index.html`; no ads and no account in `docs/privacy.html`; unofficial in `src/i18n.ts`; the joke is in `src/funnyLines.ts`; 20:00 is an evening reminder hour in `src/settings.ts`; +15 is `POINTS.early` in `src/game.ts`. Do not add other claims, street names, collection dates, the operator's logo or the commune's coat of arms.

## 6. Done when

**On the draft**, with `bash frames.sh draft.mp4 sheet.jpg <times>` (view at full size if text is unclear):
- Stills at 0.0, 0.5, 1.4, 1.9, 2.1, 3.8, 4.3, 4.5, 5.6, 6.1, 6.5, 6.7, 7.5, 10.9, 11.1, 11.5, 11.9, 12.2, 13.3, 13.7, 14.6, 16.3, 17.0, 19.1, 19.3, 21.0, 22.5, 25.9.
- 0.0: neighbour, full bin, red lights, clock and „AI UITAT GUNOIUL.” all visible and readable.
- 5.6: reads as a rewind; no text from scenes 1 or 2 remains.
- 12.2 and 13.3: night, not dawn. 14.6: dawn, clock 06:00, teeth visible. 17.0: friendly face.
- 25.9: all seven end-card elements visible, none overlapping.
- No text cut off, overlapping the clock, or outside the 70 px side margins. All ă, â, î, ș, ț and „ ” correct.
- Shown only the stills, the story is clear without sound.

**On the final file:**
- `mix.py` ends without an assert error and prints the voice times.
- ffprobe: h264, 1080x1920, 30/1 fps, yuv420p, aac, 26.0 s (±0.05), size under 16 MB.
- Loudness -14 LUFS ±1, true peak at most -1.0 dBFS (`mux.sh` prints both).
- Film A is unchanged. `sha256sum ../niciodata-din-nou.mp4` must still give:
  `badf95dcfe142fd4d2f20c1bdeba89b98529ccda13e68d5de8d354c04e785f9b`
- `contact.png` of the final film exists in `film1b/`.
- The executor cannot judge the voice by ear. The user listens to the film, especially the cuts at 0.45, 2.10, 14.00 and 16.50, before it counts as finished. Nothing is posted without the user's approval.

`video/` is excluded from git locally, so there is nothing to commit.
