# Google Play preview video

Build plan for the executor. Nothing is rendered or generated yet. Work only in `video/play/`, plus the listed changes in `video/voce.js` and `video/.gitignore`, and new files `video/voce/play-*.wav`.

**Output:** `video/play/play-preview.mp4`, 1080x1920 portrait, 30 fps, H.264 + AAC, **30.0 s**.

**Tone:** calm and factual. No jokes, no comic effects, no game, no diploma, no joke of the day.

## 1. Google's rules and what they decide here

Source, read 25 Dec 2026: https://support.google.com/googleplay/android-developer/answer/9866151 (metadata policy: https://support.google.com/googleplay/android-developer/answer/9898842)

| Rule | Decision |
|---|---|
| One YouTube video URL, no playlist or channel, no extra parameters such as timecodes | Section 8 |
| Public or unlisted, embeddable, not age-restricted, ads off; copyrighted content can bring ads back | Synthesised music only |
| Only the first 30 s autoplay, possibly muted; short is recommended | 30.0 s; captions carry the whole message |
| Core features within the first 10 s | Next pickup at 0 s, street choice at 6 s, no opening logo |
| At least 80% representative of the user experience; limit title screens and logos | App screens 0-26 s = 87%; end card 4 s |
| No people interacting with the device, for example fingers tapping | No hands, tap dots or ripples; only rings and state changes |
| Landscape or portrait, whichever fits the app | Portrait |
| High polish; transitions, music and text work together | One phone, one motion style, soft music |

The page states the next rules for screenshots and the feature graphic, not in the video section. This film follows them anyway:
- No price, promotion, ranking, award, testimonial or store performance. So no „Gratuit”, „0 lei”, „Fără reclame”.
- No call to action. So no „Descarcă”, „Instalează”, „Trimite vecinului”.
- No time-sensitive taglines. So no year in captions or voice. Dates inside app screens are unavoidable.

Our own choice: no Google Play badge or „Pe Google Play”, since the viewer is already there.

## 2. Captures checked (`video/film3/shots/`, 720x1280)

| File | Content | Decision |
|---|---|---|
| `h1.png` | Home, next pickup „în 2 zile”; „Gluma zilei” at the top | Use scrolled, so the joke is off screen (section 4.1) |
| `h2.png` | Home scrolled 706 px further than `h1` | Use only source y 390-835, below the hero card |
| `pick.png` | „Schimbă strada”, Str. Digului selected | Use |
| `set.png` | Settings, reminder hours | Use |
| `h4.png` | Home list, „până la 28 decembrie 2026” (old data) | Do not show whole; film3's list screen takes its header and two icons |
| `game.png` | Game, comic ranks | Do not use |

**List screen:** reuse `screenA` from `video/film3/index.html`. It is a recreation with the real 2027 dates of sector 1 from `docs/program.json`. Its pills count from 1 January („Mâine” = 2 January), which is consistent within that screen. Leave them.

**Notification not shown:** the real app puts a „😄” joke line in every reminder, including snoozed ones (`src/notifications.ts:113` and `:234`). A version without it would not be the real app, and a version with it breaks the brief. The real Settings screen shows the same feature in its own words.

**Widget not shown:** there is no current capture of it.

## 3. Scenes

`S = [0, 6, 11, 18, 26]`, `END = 30`. Captions use film3's `.h` style: Segoe UI Black 72 px, top 240, at most two lines, key words `#FFD54A`. Entry .35 s, opacity plus 30 px rise.

### 1. Next pickup, 0-6
- Screen from section 4.1. **Frame 0 is already bright and complete:** caption visible, L-hero up, phone dimmed behind it. No entry animation.
- L-hero scales 1 to 1.02 over 0-5.6, `sine.inOut`.
- Ring on the bag row 1.0-3.2, ring on the countdown 3.4-5.6.
- Tag 0-5.7: **Exemplu: Str. Digului, sectorul 1**
- Caption 0-5.8: **Vezi ce se ridică / și în ce zi.**

### 2. Street, 6-11
- `pick.png`. L-street rises at 6.6 with its ring at 6.9, and returns at 9.0.
- 9.5-10.7: ring on „Salvează” inside the phone. At 10.2 the button dims to brightness .85 for .2 s (a black overlay at 15% over the ring's box).
- Caption 6.1-10.8: **Alegi strada / o singură dată.**

### 3. All pickups, 11-18
- `screenA`. List scrolls down 183 dp-px at 11.5-12.7 and back at 12.9-14.1, `sine.inOut`. The chip row slides at 14.0-14.6.
- At 14.8 the „Sticlă” chip scales to .95 and back in .2 s. At 14.9 it becomes selected and the list switches to glass.
- Caption 11.1-14.5: **Toate ridicările / programate.**
- Caption 14.6-17.8: **Filtrezi lista / după tipul de deșeuri.**

### 4. Reminders, 18-26
- `set.png`. L-rem rises at 18.4 and stays up until 25.7.
- Rings on 16:00, 18:00, 20:00, 21:00 at 18.9, 19.3, 19.7, 20.1; each hides when the next appears, the last at 20.9.
- Rings on 06:00, 07:00, 08:00 at 21.2, 21.7, 22.2; the last hides at 23.3.
- Ring on the hint „Se repetă la … până apeși „Da”” 23.6-25.6.
- Caption 18.1-20.9: **Te anunță / cu o zi înainte.**
- Caption 21.0-23.4: **Și în ziua / ridicării.**
- Caption 23.5-25.8: **Se opresc când / confirmi cu „Da”.**

### 5. End card, 26-30
- Film3's green gradient. Icon 220x220 at left 430, top 560, radius 48. All text is centred:
  - Top 830, 92 px: **Program / Gunoi Sâncraiu**
  - Top 1070, Bold 46 px: **Sâncraiu de Mureș și Nazna**
  - Top 1140, Bold 38 px, opacity .85: **Aplicație neoficială**
- Fade in .3 s at 25.9. Everything stays still from 26.5.
- Remove film3's white button, `#l1` and `#l2`.

## 4. Framing

Phone, bezel, `lift()`, `ring()` and `slide()` stay as in film3. Phone drift is reduced to rotationY ±2°.

### 4.1 Home without the joke
A real scroll position of the app: header fixed, content scrolled by 262 source px. Coordinates are inside `#screen`:

```html
<div style="position:absolute;inset:0;background:#F6FBF4">
  <img src="shots/h1.png" style="position:absolute;left:0;top:-358.8px;width:828px">
  <div style="position:absolute;left:0;top:901.6px;width:828px;height:512.4px;background:url(shots/h2.png) 0 -448.5px/828px 1472px"></div>
  <div style="position:absolute;left:0;top:0;width:828px;height:157.5px;background:url(shots/h1.png) 0 -57.5px/828px 1472px"></div>
</div>
```
Check the seam at 901.6 on a full-size still with the phone undimmed: no line, no doubled card edge.

### 4.2 Lifts (1.4x)

| Lift | File | Source x, y, w, h | Canvas left, top | Size | Radius r |
|---|---|---|---|---|---|
| L-hero | h1 | 32, 473, 656, 611 | 81, 795 | 918x855 | 56 |
| L-street | pick | 32, 583, 656, 97 | 81, 1071 | 918x136 | 28 |
| L-rem | set | 48, 820, 624, 430 | 103, 900 | 874x602 | 24 |

- L-hero covers the game card of the page behind it. At scene ends the lift must leave with the page: slide L-hero to x -1080 with the same .4 s and ease as `slide(0,1,6)`, and only then clear the blur and dim.
- L-hero rings: film3's `r-bag` (62,354,795,160) and `r-cd` (62,553,582,178).
- L-rem rings, source boxes; inside the lift `left=(sx-48)*1.4-4`, `top=(sy-820)*1.4-4`, `width=w*1.4+8`, `height=h*1.4+8`:
  - Evening: (191,868,120,68), (327,868,118,68), (461,868,118,68), (66,952,118,68)
  - Morning: (191,1174,120,68), (327,1174,118,68), (461,1174,118,68)
  - Hint: (60,1034,584,64)
- „Salvează” ring inside `#screen`: left 37, top 1264, 754x123.

## 5. Voice

Gemini TTS through `video/voce.js`. The film must work without it: `mix.py` skips missing files.

Add a style and six lines:

```js
const CALM = 'Citește în română ca un narator de prezentare de produs: calm, clar, natural, ritm moderat. Fără dramatism și fără umor.';
```

| File | Start | Max s | Line |
|---|---|---|---|
| `play-01` | 0.50 | 5.0 | Vezi ce se ridică de pe strada ta și în ce zi. |
| `play-02` | 6.40 | 4.0 | Alegi strada o singură dată. |
| `play-03` | 11.40 | 6.0 | Ai toate ridicările programate și le filtrezi după tipul de deșeuri. |
| `play-04` | 18.40 | 4.6 | Primești mementouri cu o zi înainte și în ziua ridicării. |
| `play-05` | 23.40 | 2.4 | Se opresc când confirmi. |
| `play-06` | 26.40 | 3.2 | Program Gunoi Sâncraiu. Aplicație neoficială. |

Voice `Charon`. Run `node video/voce.js play-`. **Always pass the prefix:** without it the script also generates missing lines of other films and uses the free quota (10 requests a day per model).

## 6. Sound

Reuse film3's helpers in `mix.py`. D major, no `kick`, no `beat`, no `section`, no silence gap.
- Pad: 0-26 in 4 s chords, order D, G, A, D, gain as in `pad()`. Final D chord 26-30 with a 2 s fade.
- `arp(1.0, 25.0, .07)`.
- Effects, only these: `whoosh-short` .15 at 6.0, 11.0, 18.0; `click-soft` .3 at 10.2 and 14.8. No riser, impact, sparkle, chime, pop, ping or notification.
- Limit voice speed-up to 1.12 (film3 allows 1.25). A longer line gets a new take.
- Loudness target -14 LUFS, true peak at most -1.5 dB.

## 7. Build steps

1. Copy from `video/film3/` to `video/play/`: `index.html`, `cues.js`, `mix.py`, `mux.sh`, `frames.sh`, `gsap.min.js`, `icon-512.png`, `fonts/`, `sfx/`, and `shots/` without `game.png`.
2. **Before running anything, fix `mux.sh`:** both `../prezentare-aplicatie.mp4` become `play-preview.mp4`, `-t 41` becomes `-t 30`, `I=-13.1` becomes `I=-14`. Otherwise it overwrites an existing film.
3. `cues.js`: `window.CUES = {"S":[0,6,11,18,26],"END":30};`
4. `mix.py`: new voice list (section 5) and sound (section 6). Delete the 24.0-25.5 silence and the `f1-10` fallback: that voice line says „Pe Google Play”.
5. `index.html`: composition id and `__timelines` key `play`, `data-duration="30"`, new pages, lifts, captions and times. Delete tap elements, notifications, game, diploma, confetti, `✨` in the list, `#src` and all film3 headlines. Recompute drift and sweep durations for 30 s; the green background is on from 0.
6. `voce.js`: add `CALM` and the six lines. Generate the voices.
7. From `video/play/`: `npx hyperframes@0.10.68 render . -o draft.mp4 -q draft -f 30`, then check stills. At most 3 draft rounds.
8. `python mix.py`; `npx hyperframes@0.10.68 render . -o video.mp4 -q high -f 30`; `bash mux.sh`. Delete `draft.mp4`.
9. `video/.gitignore`: add `!voce/play-*.wav`, `!play/plan.md`, `!play/index.html`, `!play/cues.js`, `!play/mix.py`, `!play/mux.sh`, `!play/frames.sh`, `!play/shots/*.png`, `!play/play-preview.mp4`. Commit and push (project rule).

## 8. YouTube

The user uploads it and pastes the link in Play Console, „Preview video”.

- **Title:** Program Gunoi Sâncraiu – prezentarea aplicației
- **Description:**

```
Program Gunoi Sâncraiu îți arată ce deșeuri se ridică de pe strada ta din Sâncraiu de Mureș și Nazna și în ce zi.

• Alegi strada o singură dată
• Vezi următoarea ridicare și toate ridicările programate
• Filtrezi lista după tipul de deșeuri
• Primești mementouri cu o zi înainte și în ziua ridicării

Aplicație neoficială. Nu reprezintă Primăria Sâncraiu de Mureș, operatorul de salubritate sau vreo instituție publică.
Sursa oficială a programului: https://sancraiums.ro/program-de-colectare-deseuri-sancraiu-de-mures/
```

- **Settings:** Public or Unlisted (Unlisted is enough), embedding allowed, no age restriction, monetization off.
- **Link to paste:** `https://www.youtube.com/watch?v=ID`. A vertical 30 s upload may open as a Short; use the `watch?v=` form, without `&t=` or `?si=`. This is a precaution: Google's page does not mention Shorts.
- The feature graphic is the video's cover on Play (`store/graphics/feature-graphic.png`).

## 9. Claims checked

| Claim | Proof |
|---|---|
| What is collected and on which day | `h1.png`; `src/i18n.ts` `nextPickup`; `docs/program.json` |
| Street chosen once | Saved street, shown on Home and changed only from „Schimbă strada”; `store/play-store.md` |
| All scheduled pickups, filter by type | `src/HomeScreen.tsx:203-216` |
| Reminders the day before (16, 18, 20, 21) and on the day (6, 7, 8) | `src/notifications.ts`, `allReminders` |
| Reminders stop after „Da” | `src/notifications.ts`, `isSkipped`; hint in `set.png` |
| Unofficial | `src/i18n.ts`, `unofficialNote` |

The app does not know the truck's arrival time, so never write „când vine mașina” or „ora exactă”.

## 10. Done when

- `ffprobe play-preview.mp4`: 1080x1920, 30 fps, h264 + aac, duration at most 30.0 s.
- Loudness -14 LUFS ±1, true peak at most -1 dB.
- Stills at 0, 2, 4.5, 5.9, 7.5, 10.2, 12.7, 16, 19.5, 22, 24.5, 28 were looked at: nothing clipped or overlapping, diacritics correct, no „Gluma zilei”, no hand or tap dot, seam invisible.
- Frame 0 is bright, with a readable caption and the pickup card.
- Watched muted, the captions alone explain the app.
- Captions, voice lines and YouTube text contain none of: gratuit, preț, lei, reclame, Google Play, descarcă, instalează, nou, top, cel mai.
- `mix.py` prints each voice line as placed, none skipped or overlapping (or all skipped, for a version without voice).
- `git status` shows changes only in the files named above.
- Existing films unchanged (sha256):
  - `niciodata-din-nou.mp4` badf95dcfe142fd4d2f20c1bdeba89b98529ccda13e68d5de8d354c04e785f9b
  - `niciodata-din-nou-b.mp4` b75b430e2c788f0550f968365b14ccd9dce7264c3dc8d926c3182adabb6a7ed9
  - `patimi-la-poarta-ep1.mp4` 3aa7e2ca4aeb7a27412e38b84564633a06502320a59c37a8243330b478bf2f35
  - `prezentare-aplicatie.mp4` 9cb483df772516274eeba08a71258bf390df78eba887e5ac7a7e1461b756c280
