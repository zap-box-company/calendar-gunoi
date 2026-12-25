# Film 3: „Cea mai așteptată lansare din comună”

Build plan for the executor. Nothing is rendered yet. Work only in `video/film3/`, plus the listed changes in `video/voce.js` and `video/.gitignore`, and new files in `video/voce/`. Do not touch films 1, 1b or 2.

**Output:** `video/prezentare-aplicatie.mp4`, 1080x1920, 30 fps, H.264 + AAC, **41.0 s**, under 20 MB.

**Idea:** a glossy phone-launch keynote, played completely straight, about a bin app. The look is professional (one phone, clean light, slow moves). The humour is only in the short lines. No cartoon characters and no slipper.

## 1. Screenshots

### Use these (already copied to `video/film3/shots/`)
Clean captures from a real phone, 24 Dec 2026, current app design, light theme, 720x1280 px, without callouts. They are the originals behind `store/graphics/play-1.5.5/`. They existed only in a temporary folder, so they were copied during planning.

| File | Shows | Use |
|---|---|---|
| `pick.png` | „Schimbă strada”, Str. Digului selected, „Salvează” | scene 2 |
| `h1.png` | Home: joke of the day, „în 2 zile”, bag, countdown | scenes 1, 3, 6 |
| `set.png` | Settings: reminder hours 16, 18, 20, 21 and 06, 07, 08 | scene 5 |
| `game.png` | „Jocul meu”: 0 puncte, rules, ranks | scene 7 |
| `h2.png`, `h4.png` | Home scrolled | **Do not show whole.** Only the header and two circles of `h4` are used, in section 4.1. `h4` says „până la 28 decembrie 2026”, from before the 2027 schedule was added. `h2` shows „Vin, 25 dec.” |

### Never use
- `store/graphics/Screenshot_2026-10-01-*.jpg` and `store/graphics/play-1.4.1/*`: old version, with the removed „Export Google Calendar” button and .ics menu, the old word „Rezidual”, old reminder hours (17:00, 19:00, 05:00) or old street lists.
- `store/graphics/play-1.5.5/*`: correct content, but yellow callouts and arrows are burned in and cover text.
- `assets/widget-preview.png`: old date and Str. Magnoliei. The widget is not in this film.

### Missing screens, rebuilt in HTML
Three screens have no usable capture: the 2027 list, the notification, and the diploma. Section 4 gives exact specifications from `src/`.

## 2. Framing system

**Phone** `#phone`, one element reused in scenes 1-7:
- Screen: left 126, top 470, 828x1414 px, radius 52. It shows the capture at **1.15x** with the top 50 source px (status bar with debug icons) cut off.
- Bezel: 18 px, `#0A0A0A`, outer radius 70, shadow `0 40px 90px rgba(0,0,0,.55)`.
- Source to canvas: `X = 126 + 1.15*sx`, `Y = 470 + 1.15*(sy-50)`.

**Lift** (the only zoom): a region of the capture rises from the phone as a floating card, while the phone dims to brightness .45 and blurs 3 px. Scale is **1.4x**; never exceed 1.45x, because the captures are only 720 px wide.

```js
// region in source px, left/top in canvas px
const lift=(id,img,x,y,w,h,left,top,r,k=1.4)=>`<div id="${id}" class="lift" style="left:${left}px;top:${top}px;width:${w*k}px;height:${h*k}px;border-radius:${r*k}px;background:url(shots/${img}) ${-x*k}px ${-y*k}px/${720*k}px ${1280*k}px"></div>`;
```
Entry: opacity 0 to 1, scale .82 to 1, .45 s, `power3.out`. Shadow `0 30px 70px rgba(0,0,0,.45)`.

| Lift | File | Source region x, y, w, h | Canvas left, top | Size | Radius r |
|---|---|---|---|---|---|
| L-street | pick | 32, 583, 656, 97 | 81, 1071 | 918x136 | 28 |
| L-hero | h1 | 32, 473, 656, 611 | 81, 880 | 918x855 | 56 |
| L-hours | set | 48, 820, 624, 282 | 103, 1130 | 874x395 | 24 |
| L-joke | h1 | 32, 203, 656, 246 | 81, 700 | 918x344 | 40 |
| L-early | game | 48, 599, 624, 58 | 103, 1010 | 874x81 | 16 |

**Ring:** 6 px `#FFD54A` outline, radius 24, drawn in .3 s. **Tap:** white 70 px circle at 60% opacity, scale 1.4 to 1, then a fading ripple.

**Text:** headlines at top 240, left 70, width 940, centred, Segoe UI Black **72 px**, line height 1.12, `white-space:nowrap` per line, at most two lines, sentence case (measured: the widest line, „Cea mai așteptată lansare”, is 899 px at 72 px, but 1055 px at 84 px), white with the key words in `#FFD54A`. All reading text stays between y 236 and y 460, above the phone. Text enters with opacity plus 30 px rise, .35 s. No bouncing.

**Background:** scene 1 `#050B07` with a soft radial light; scenes 2-7 `linear-gradient(#2E7D32,#0C2A17)` with a slow light sweep; same green as the end card.

**Rings and taps on the phone** (Salvează, the Sticlă chip, the rank rows, „Da”) are children of the phone's screen element and use its coordinates, `x = 1.15*sx`, `y = 1.15*(sy-50)`, so they follow the phone when it tilts. Rings on a lift are children of the lift. Canvas values in section 3 are for checking on stills.

**Motion:** the phone drifts very slightly throughout (rotationY ±4°, `perspective:1800px`). Between scenes the screen content slides horizontally inside the phone in .4 s; the phone itself does not leave until 35.0.

## 3. Scenes

`S = [0, 3.5, 8.0, 13.0, 18.5, 25.5, 28.5, 35.0]`, `END = 41.0`. Every cut lies on the 0.5 s music grid. These times hold with or without voice.

### 1. Teaser, 0-3.5
- Phone with `h1.png`, brightness .22, only a rim of light on the bezel. Slow push-in, scale .94 to 1. A light sweep crosses the glass at 1.2. At 3.0 the screen reaches full brightness.
- **Readable on frame 0 (no entry animation):** `Cea mai așteptată lansare` / `din comună.*`
- At 1.6, small text at top 404, Bold 28 px, line height 1.2, opacity .75: `*Sursa: pubela.` It must end above the bezel, which starts at y 452.

### 2. Street, 3.5-8.0
- `pick.png`. At 4.0 L-street rises with a ring. At 5.9 the lift returns. At 6.4 tap on „Salvează”, canvas (540, 1796).
- 3.6-5.8: **Îți alegi strada. / Atât.**
- 5.9-8.0: **Fără cont. / Fără buletin.**

### 3. Next pickup, 8.0-13.0
- `h1.png`. At 8.5 L-hero rises. Rings inside the lift, in canvas px:
  - 9.3-10.8, bag row: left 143, top 1234, 795x160
  - 10.8-12.6, countdown: left 143, top 1433, 582x178
- 8.1-10.7: **Știi exact / când vine mașina.**
- 10.8-13.0: **Fără să / întrebi vecina.**
- Tag, 8.5-13.0, top 1765, centred pill, Bold 30 px, white on `rgba(0,0,0,.55)`: **Exemplu: Str. Digului, sectorul 1**. It tells viewers that the date in the capture is not today's date.

### 4. Full schedule, 13.0-18.5
- HTML screen A (section 4.1). 13.0-15.2: the list scrolls slowly from „Ianuarie 2027” down by 420 px, `sine.inOut`, then back to the top by 15.2. At 15.3 tap on the „🍾 Sticlă” chip. The chip becomes selected, and the list changes to glass only.
- 13.1-15.2: **Tot programul pe 2027. / Pe culori.**
- 15.4-18.5: **Sticla iese o dată pe lună.** At 17.0, second line: **Ca o divă.**
- At 17.0 a narrow spotlight falls on the first glass card and three small sparkles appear.

### 5. Reminders, 18.5-25.5
- 18.5-20.5: `set.png`, L-hours rises at 18.8. Rings step through 16:00, 18:00, 20:00, 21:00 at 19.2, 19.5, 19.8, 20.1. Source boxes: (191,868,120,68), (327,868,118,68), (461,868,118,68), (66,952,118,68). Inside the lift: `left = 103+(sx-48)*1.4`, `top = 1130+(sy-820)*1.4`.
- 20.5-25.5: the screen becomes a dark lock screen (`linear-gradient(#10251A,#050B07)`, no fake status bar). Notifications arrive at 20.6, 21.2, 21.8, 22.4 (section 4.2). The newest is on top and pushes the others down. The phone shakes by 4 px for .2 s each time.
- At 23.7 tap on „Da” in the top card. At 23.9 all four cards leave together to the right in .35 s.
- 18.6-20.5: **Te anunță / cu o zi înainte.**
- 20.6-22.3: **Și insistă.**
- 22.4-23.8: **Politicos.**
- 24.0-25.5: **Apeși „Da”. / Se face liniște.** All music stops from 24.0 to 25.5.

### 6. Joke of the day, 25.5-28.5
- `h1.png`, L-joke rises at 25.8. The card reads: „Gunoiul are și el visuri. Primul e poarta.”
- 25.6-27.0: **Glume incluse în preț.** At 27.0, second line: **Preț: 0 lei.**

### 7. Game, 28.5-35.0
- `game.png`. At 29.1 L-early („Scos cu o seară înainte +15”) rises with a ring. It returns at 31.0. At 31.2 a ring moves up the ranks in the phone: 300, 700, 1200, 2000 at 31.2, 31.5, 31.8, 32.1. Source rows: x 48, w 624, h 58, y 1194, 1136, 1078, 1020.
- At 32.4 the diploma (section 4.3) rises to the centre of the phone screen over a 65% black layer, with modest gold confetti (24 pieces, fixed seed).
- 28.6-31.0: **Scoți gunoiul la timp, / câștigi puncte.**
- 31.1-35.0: **Obiectiv în viață: / Gunoierul Suprem.**

### 8. End card, 35.0-41.0
Copy the end card markup from `film1b/index.html` (lines 103-110) with its positions, **without** the slipper (`#fall`).

| Element | Position | Visible |
|---|---|---|
| Icon | left 450, top 270, 180 px | whole card; scale .7 to 1 at 35.0 |
| **Program / Gunoi Sâncraiu** | top 475, 92 px | whole card |
| Sâncraiu de Mureș și Nazna | top 698, Bold 46 px | whole card |
| Aplicație neoficială | top 762, Bold 38 px | whole card |
| Pill: Pe Google Play | top 835 | whole card |
| **Gratuit. Fără reclame. Fără cont.** (yellow) | top 990, 48 px, one line | from 35.4 |
| **Trimite-l vecinului / care uită mereu.** | top 1080, 68 px | from 38.0 |

Hold still from 38.5 to 41.0.

## 4. HTML recreations

Build at the app's own size, 360 dp wide, then `transform:scale(2.3); transform-origin:0 0` inside the 828 px screen. Values below are dp from `src/HomeScreen.tsx`, `src/GameViews.tsx` and `src/theme.ts`.

Font: the app uses Roboto, which is not on this computer. Use Segoe UI (`segoeui.ttf`, `seguisb.ttf`, `segoeuib.ttf` copied from `C:/Windows/Fonts`) with the emoji font. Do not download fonts.

Colours: background `#F6FBF4`, surface `#FFFFFF`, surfaceHigh `#E5EAE3`, text `#181D18`, muted `#5C6359`, primary `#2E7D32`, primaryContainer `#C8EDC4`, onPrimaryContainer `#002204`, outline `#D5DBD2`.

### 4.1 Screen A: list for 2027
Use real pixels where possible: the header is a crop of `shots/h4.png` (source y 50-186, full width), and the household and plastic circles are crops from the same file (source 72,1063,96,96 and 72,856,96,96). Paper and glass circles use the Segoe emoji.

Imagined day: 1 January 2027. Data: sector 1 in `docs/program.json`, 2027.
- Fixed top bar: the crop named above.
- „Ridicări programate” 20 bold; „până la 27 decembrie 2027” 13 muted.
- Chips in a horizontal row, gap 8, border 1 outline, radius 10, padding 7/12, 13 px: „Toate”, „🗑️ Menajer + Biodeșeu”, „♻️ Plastic și Metal”, „📦 Hârtie și Carton”, „🍾 Sticlă”. Selected: background primaryContainer, bold. The „Sticlă” chip starts off screen: slide the row left by its overflow during 14.6-15.2, before the tap.
- Month title „Ianuarie 2027”, 14 bold primary, padding 8/0.
- Card: white, radius 20, gap 10, soft shadow; 6 wide colour stripe at left; 48 circle (left margin 12) with a 22 px emoji; text padding 12: title 16 semibold, container 13 muted, date 12; pill at right 11 semibold, surfaceHigh, radius 12, padding 4/10.
- Gradients (stripe and circle): household `#2B2F33` to `#6D4C41`; plastic `#FDD835` to `#43A047`; paper `#1E88E5` to `#0D47A1`; glass `#B0BEC5` to `#ECEFF1`.

| Title | Container | Date | Pill |
|---|---|---|---|
| Hârtie și Carton | Sac albastru | Sâmbătă, 2 ianuarie | Mâine |
| Menajer + Biodeșeu | Pubelă neagră + Pubelă maro | Luni, 4 ianuarie | în 3 zile |
| Plastic și Metal | Sac galben / Sac verde | Sâmbătă, 9 ianuarie | în 8 zile |
| Menajer + Biodeșeu | Pubelă neagră + Pubelă maro | Luni, 11 ianuarie | în 10 zile |
| Hârtie și Carton | Sac albastru | Sâmbătă, 16 ianuarie | în 15 zile |
| Menajer + Biodeșeu | Pubelă neagră + Pubelă maro | Luni, 18 ianuarie | în 17 zile |
| Sticlă | Sac transparent | Miercuri, 20 ianuarie | în 19 zile |

After the „Sticlă” tap, month titles stay between cards: Ianuarie 2027: Miercuri, 20 ianuarie, „în 19 zile”, **then the red exception card**, because `buildEntries` keeps exceptions for every filter except household: background `#FFDAD6`, text `#410002`, radius 20, padding 16, ⚠️ 20, „NU se ridică deșeuri din ambalaje” 14 bold, „Sâmbătă, 30 ianuarie” 12, pill „în 29 de zile”. Februarie 2027: Miercuri, 17 februarie, „în 47 de zile”. Martie 2027: Miercuri, 17 martie, „în 75 de zile”. Aprilie 2027: Miercuri, 21 aprilie, „în 110 zile”.

### 4.2 Notification
Android draws the frame, so this is a neutral card, not a copy of one phone brand: white, radius 24, padding 16, width 328 dp, app icon 20 dp, „Calendar Gunoi” (the installed name in `app.json`) 12 muted and the hour. Text comes from `reminderContent` in `src/notifications.ts`; the jokes are real ones from `src/funnyLines.ts`.

All titles: **Ai scos gunoiul?**

| Hour | Joke line |
|---|---|
| 16:00 | 😄 Gunoiul nu iese singur. Am întrebat. |
| 18:00 | 😄 Vecinii au scos deja. Doar zic. |
| 20:00 | 😄 Pubela te privește. Te judecă. Scoate-o. |
| 21:00 | 😄 Mașina de gunoi nu are buton de snooze. |

Older cards are collapsed (title and joke). The newest is expanded and also shows:
„♻️ Plastic și Metal – Sac galben / Sac verde”, „Se ridică mâine (Sâmbătă, 9 ianuarie)”, „📍 Str. Digului”, and the buttons **Da** and **Snooze 30 min**. Give the newest joke line at least 13 dp, so it is about 30 px in the film.

### 4.3 Diploma
From `Diploma` in `src/GameViews.tsx`: white card, radius 20, padding 16, border 2 primary, centred, gap 10, width 312 dp. 🏆 64; „DIPLOMĂ” 12 muted; „Gunoierul Suprem” 22 extra bold; „Se acordă pentru curaj în fața tomberonului și 2000 de puncte.” 14; full-width button primaryContainer, radius 14, padding 14: „📤 Laudă-te vecinilor” 16 bold; „Închide” primary.

## 5. Voice

One voice, **Charon**, eight new lines. Style for all: `Citește în română, ca un prezentator elegant la lansarea unui telefon de lux: calm, sigur, foarte serios, cu pauze scurte. Fără să râzi.`

| File | Start | Max length | Line | Extra note |
|---|---|---|---|---|
| f3-01 | 0.30 | 3.0 | Cea mai așteptată lansare din comună. | solemn |
| f3-02 | 3.80 | 4.0 | Îți alegi strada. Atât. Nu cerem buletinul. | dry on the last sentence |
| f3-03 | 8.30 | 4.4 | Știi exact când vine mașina. Fără să întrebi vecina. | confidential at the end |
| f3-04 | 15.50 | 2.8 | Sticla iese o dată pe lună. Ca o divă. | admiring |
| f3-05 | 18.80 | 4.4 | Te anunță cu o zi înainte. Și insistă. Politicos. | pause before „Politicos” |
| f3-06 | 25.70 | 2.6 | Glume incluse. Preț: zero lei. | proud |
| f3-07 | 28.80 | 5.6 | Scoți gunoiul la timp și urci în rang. Până la Gunoierul Suprem. | grand at the end |
| f3-08 | 35.40 | 4.8 | Program Gunoi Sâncraiu. Gratuit, pe Google Play. | warm |

- Tempo up to 1.15 may be used to fit the maximum length. If a line is still too long, leave it out.
- **Missing line:** skip it. The on-screen text already carries the meaning. Only f3-08 has a replacement: `f1-10`, 0-3.34 s, start 35.40.
- **Quota (10 requests a day, retries included).** `video/voce.js` would also request the missing `f1b-02`. Before running, add a filter as the first line in the `for` loop: `if (process.argv[2] && !name.startsWith(process.argv[2])) continue;`. The current `assert(attempt < 4, …)` stops the whole run at the first bad line. Replace it for this run: on status 429, stop everything; on any other error, log it and go on to the next line. After the first pass, at most 2 failed lines may be tried once more (8 + 2 = 10 requests). Then run `node video/voce.js f3-` once from the repo root. On error 429, stop and use what exists.
- Trim both ends with the `silenceremove` command from `film1b/plan.md` section 3, keeping raw takes in `voce/brut/`.
- This is the only online step, and the user's existing pipeline already uses it.

## 6. Music and effects (`mix.py`)

Keep the helpers, ducking and output code from `film1b/mix.py`. Replace the voice, music and effects blocks. Change the hard-coded `b<26.0` to `b<END`. Print and skip missing files, and assert no overlaps and the maximum lengths. If no voice exists at all, skip the division in the voice normalising line.

Mood: clean, warm technology advert, D major, 120 BPM. Add `pad(a,b,root)`: root, major third (1.26) and fifth (1.498) using `tone` with .3 s fades, gain .06.

**Avoid a clash:** `beat()` has a fixed bass pattern with a minor third (1.189), which clashes with the D major pad. Add a parameter `r=(1,1,1.189,1.335)` to `beat` and use it instead of the fixed list. In this film always pass `r=(1,1,1,1)` and call `beat` once per chord with that chord's root: D 146.83, G 196.00, A 220.00.

| Time | Music |
|---|---|
| 0-3.0 | low `drone(0,3.0,73.42,.10)`; `riser` fitted to end at 3.5, gain .25 |
| 3.5-13.0 | `beat(…,146.83,.45)` + `pad`, chords D, G, A, D, changing every 2 s |
| 13.0-18.5 | same + `pluck` arpeggio every .5 s, gain .10; from 17.0 to 18.5 only pad and a high pluck for the diva |
| 18.5-24.0 | `beat(…,146.83,.55)`, no arpeggio |
| 24.0-25.5 | **silence** (joke: the phone is finally quiet) |
| 25.5-28.5 | plucks only, playful, gain .16 |
| 28.5-35.0 | `beat(…,146.83,.6)` + pad; at 32.4 a D major fanfare: tones 293.66, 369.99, 440, 587.33, 2 s fade |
| 35.0-41.0 | final D major chord as in film1b at 35.0, quiet beat to 39.0, pad to the end |

| Time | Effect, gain |
|---|---|
| 3.5 | `impact-bass-1` .5 |
| 4.0, 8.5, 18.8, 25.8, 29.1 | `whoosh-short` .35 (lift) |
| 6.4, 15.3, 23.7 | `click` .6 (tap) |
| 17.0 | `sparkle` .5 |
| 19.2, 19.5, 19.8, 20.1 | `click-soft` .4 |
| 20.6, 21.2, 21.8, 22.4 | `notification` cut to .5 s with a fade, .45, .5, .55, .6 |
| 23.9 | `whoosh` .5 |
| 27.0 | `pop` .5 |
| 31.2, 31.5, 31.8, 32.1 | `ping` cut to .3 s, .3 |
| 32.4 | `chime` .5 |
| 38.0 | `pop` .4 |

## 7. Build steps

1. Record the hashes in section 8. Copy from `film1b/` to `film3/`: `mix.py`, `mux.sh`, `frames.sh`, `gsap.min.js`, `icon-512.png`, `fonts/`, `sfx/`. Add the three Segoe fonts from section 4.
2. **Before running anything, fix `mux.sh`:** both `../niciodata-din-nou-b.mp4` become `../prezentare-aplicatie.mp4`, and `-t 26` becomes `-t 41`. Otherwise it overwrites an approved film.
3. `cues.js`: `window.CUES = {"S":[0,3.5,8,13,18.5,25.5,28.5,35],"END":41};`
4. Make the voice lines (section 5).
5. Write a new `index.html`. Take the font rules, `ft`, `pop`, `show`, `hide` and the last timeline lines from `film1b/index.html`. Root: `data-composition-id="film3"`, `data-duration="41"`, `window.__timelines['film3']`. Use fixed random seeds only; no `Date`, no timers.
6. `npx hyperframes@0.10.68 render . -o draft.mp4 -q draft -f 30`, then check stills. At most 3 draft rounds.
7. `python mix.py`; `npx hyperframes@0.10.68 render . -o video.mp4 -q high -f 30`; `bash mux.sh`. Delete `draft.mp4`.
8. `video/.gitignore` ignores new files by default. Add: `!voce/f3*.wav`, `!prezentare-aplicatie.mp4`, `!film3/plan.md`, `!film3/index.html`, `!film3/cues.js`, `!film3/mix.py`, `!film3/mux.sh`, `!film3/frames.sh`, `!film3/shots/*.png`.

## 8. Done when

**Stills** from the draft with `frames.sh` at 0.0, 1.8, 3.3, 4.6, 6.4, 7.5, 9.8, 11.5, 13.3, 14.8, 15.8, 17.4, 19.3, 20.2, 20.8, 22.8, 23.7, 24.4, 26.2, 27.5, 29.8, 31.9, 33.5, 35.2, 36.5, 38.5, 40.9:
- 0.0: headline readable, phone outline visible.
- No text is cut off, touches the phone, or leaves the 70 px margins. Two headlines never show together.
- All ă, â, î, ș, ț and „ ” are correct (comma below, U+0219 and U+021B).
- Rings surround the correct row in 4.6, 9.8, 11.5, 19.3, 20.2, 29.8 and 31.9.
- 13.3 and 15.8: dates and pills match section 4.1. Recreated screens look like the same app as `shots/h4.png` when compared side by side.
- 22.8: four notifications, with the newest text readable at phone size. 24.4: no notifications left.
- Nowhere: „Export Google Calendar”, „.ics”, „Rezidual”, 17:00 or 19:00, „până la 28 decembrie 2026”, status bar icons.
- The story is clear from the stills alone, without sound.

**Final file:**
- `mix.py` ends without an assert error and lists used and skipped lines.
- ffprobe: h264, 1080x1920, 30/1, yuv420p, aac, 41.0 s (±0.05), under 20 MB. Loudness -14 LUFS ±1, true peak at most -1.0 dBFS.
- `contact.png` from the final film exists in `film3/`.
- Other films unchanged (sha256):
  - `niciodata-din-nou.mp4` `badf95dcfe142fd4d2f20c1bdeba89b98529ccda13e68d5de8d354c04e785f9b`
  - `niciodata-din-nou-b.mp4` `b75b430e2c788f0550f968365b14ccd9dce7264c3dc8d926c3182adabb6a7ed9`
  - `patimi-la-poarta-ep1.mp4` `3aa7e2ca4aeb7a27412e38b84564633a06502320a59c37a8243330b478bf2f35`
- The user listens to the voice and approves before anything is posted.

## 9. Claims checked against the source

| Claim | Source |
|---|---|
| Free, no account, no ads | `docs/index.html`, `docs/privacy.html`, `store/play-store.md` |
| Unofficial | `src/i18n.ts` (`unofficialNote`) |
| Street choice, countdown to 06:00, bag shown | `src/StreetPicker.tsx`, `NextPickupHero` in `src/HomeScreen.tsx` |
| 2027 schedule; glass exactly once a month | `docs/program.json`, every sector checked for 2027 |
| Filter by waste type; exceptions stay visible | `buildEntries`, `Chip` in `src/HomeScreen.tsx` |
| Reminders the day before at 16, 18, 20, 21 (default) | `EVE_SERIES`, `DEFAULT_TIMES` in `src/settings.ts` |
| „Da” cancels the rest and clears shown notifications | `clearRemindersFor` in `src/notifications.ts` |
| A different random joke per notification; joke card on Home | `reminderContent`, `FunnyCard`, `src/funnyLines.ts` |
| +15 the evening before; top rank at 2000 points; diploma text | `src/game.ts`, `src/i18n.ts` |

„Cea mai așteptată lansare” is a joke, and „*Sursa: pubela” makes that clear. Do not add other claims (user numbers, ratings, the town hall, the operator).

**Known difference:** the app header says „Calendar Gunoi”, but the store name is „Program Gunoi Sâncraiu”. The film shows both, as the app does today.
