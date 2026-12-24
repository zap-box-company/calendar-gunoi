# Scenarii: două filme scurte pentru „Program Gunoi Sâncraiu”

Plan de producție. Nimic nu este randat încă. Execuția: HyperFrames (HTML + SVG + GSAP).

| | Film 1 | Film 2 |
|---|---|---|
| Titlu | **Niciodată din nou** | **Patimi la Poartă**, ep. 1: „Sâmbăta” |
| Gen | trailer de acțiune | telenovelă, serie |
| Durată | 37,0 s | 38,5 s |
| Ideea vizuală | un film „desenat cu farurile”: vezi doar ce luminează monstrul | obiecte jucate ca la teatru, cu zoomuri de telenovelă exagerate |

---

## 1. Reguli comune

**Format.** 1080×1920, 30 fps, H.264 + AAC, sub 16 MB (ca să meargă ușor pe WhatsApp), sunet la circa −14 LUFS. Textul important stă între y = 250 și y = 1580, cu margini laterale de minimum 70 px.

**Fără sunet.** Filmele se înțeleg complet doar din imagine și text. Vocea este un strat opțional: dacă lipsește, producția merge înainte.

**Aplicația pe ecran.** Interfața se reconstruiește în HTML, cu textele exacte de mai jos și culorile din `src/theme.ts`. Capturile din `store/graphics/play-1.5.5/` sunt numai referință vizuală, din patru motive:
- au titluri, săgeți și etichete galbene peste interfață;
- arată strada utilizatorului, iar `.gitignore` le ține intenționat locale;
- `3-tot-programul.png` arată „până la 28 decembrie 2026”, ceea ce contrazice programul 2027;
- `4-joc.png` arată 0 puncte și ranguri gri.

**Nu apar niciodată:** numele unei străzi, antetul „Calendar Gunoi” (numele din Google Play este „Program Gunoi Sâncraiu”), sigla operatorului, stema comunei, numere reale de înmatriculare.

**Ce afirmăm și de unde știm**

| Afirmație din film | Sursa |
|---|---|
| Memento cu o seară înainte, cu glumă, butoane „Da” și „Snooze 30 min” | `src/notifications.ts`, `src/i18n.ts` |
| 20:00 este una dintre orele de memento | `5-mementouri.png` |
| +15 puncte dacă scoți pubela cu o seară înainte | `src/game.ts` |
| Șase ranguri: 0, 100, 300, 700, 1200, 2000 de puncte | `src/game.ts`, `src/i18n.ts` |
| Galbenul și albastrul se ridică sâmbăta, niciodată în aceeași zi | `docs/program.json`, 2027, verificat în toate zonele |
| Pubela neagră se ridică săptămânal, în zile diferite după zonă | la fel; de aceea nu-i spunem ziua |
| Sticla se ridică o dată pe lună, miercurea | la fel |
| A cincea sâmbătă: fără ambalaje (30 ian., 29 mai, 31 iul., 30 oct. 2027) | la fel |

**Fonturi.** Segoe UI Black (`seguibl.ttf`) pentru text mare, Segoe UI Bold (`segoeuib.ttf`) pentru interfață, Georgia Bold Italic (`georgiaz.ttf`) pentru titlul telenovelei. Toate conțin ș, ț și „ cu virgulă dedesubt (verificat). Se încarcă prin `@font-face` din fișiere locale. Fișierele de font nu se urcă pe GitHub.

**Reguli tehnice.** Un singur `gsap.timeline({ paused: true })` pe compoziție, înregistrat în `window.__timelines`. Fără `repeat: -1`, fără `Math.random` nesemănat, fără ceas real. Ceața, scuturatul și particulele au poziții fixe sau generate cu sămânță fixă.

**Cartonul final, comun ambelor filme** (5,5 s, fundal verde `#2E7D32` → `#0C2A17`):
1. Pictograma aplicației (`store/graphics/icon-512.png`), 260 px.
2. **Program Gunoi Sâncraiu** (Segoe UI Black, pe două rânduri, minimum 100 px).
3. „Sâncraiu de Mureș și Nazna”.
4. „Pe Google Play” într-o pastilă albă. Text simplu, nu insigna Google redesenată.
5. O linie care se schimbă: întâi „Program 2027 inclus”, apoi îndemnul filmului.
6. „Aplicație neoficială”, minimum 34 px, vizibil pe toată durata cartonului.

---

## 2. Film 1: „Niciodată din nou”

**Conceptul într-o frază.** Un vecin în papuci ratează mașina de gunoi, filmată ca un monstru; peste o săptămână telefonul îl avertizează la timp, iar monstrul devine blând ca un cățel.

### Stil

- **Regula vizuală:** ecranul este aproape negru. Lumina vine numai de la farurile mașinii, de la telefon și, la final, de la răsărit. Conurile farurilor sunt măști: descoperă decorul și textul.
- **Paletă:** noapte `#070B14`, ceață `#5E7188`, far `#FFD54A`, stop de frână `#E5392F`, verdele aplicației `#2E7D32`. Roșul apare doar la pericol, verdele doar după ce sosește mementoul.
- **Text:** Segoe UI Black, majuscule, 110–150 px, alb sau galben far.
- **Eroul (Vecinul):** siluetă rotundă, halat în carouri, păr ciufulit, papuci verzi, supradimensionați, cu talpa care plescăie. Fața are doar ochi, sprâncene și o mustață mică. Este un personaj original, fără trimitere la vreun actor sau film.
- **Monstrul (mașina):** văzută mereu din față, simetrică, de trei ori mai înaltă decât eroul. Farurile sunt ochi cu pleoape metalice, grila este o gură cu dinți, ștergătoarele sunt sprâncene, țevile scot aburi. Fără nicio siglă.
- **Pubela:** neagră, cu capacul ca o gură. Nu vorbește, dar se uită la cameră. În scenele 7–9 stă lângă ea și pubela maro, pentru că se ridică împreună.

### Cadrul-semnătură: „Farurile se trezesc” (0,0–5,5 s)

Straturi, din spate în față: cer negru; siluete de case cu gard; trei benzi de ceață SVG cu viteze diferite (40, 90 și 160 px/s); mașina; două conuri de lumină cu `mix-blend-mode: screen`; textul mascat de conuri.

1. La 0,1 s se aprind două puncte galbene, la 520 px distanță.
2. La 0,3 s „clipesc”: pleoapele se închid și se deschid în 0,25 s. Atunci se înțelege că sunt ochi.
3. Între 0,4 și 0,8 s conurile mătură ecranul și descoperă textul.
4. Între 2,0 și 5,0 s mașina crește de la scara 0,35 la 1,25 (`power2.in`), iar grila se deschide în dinți la 3,6 s.
5. La 4,6 s motorul „rage”: ecranul se scutură 0,5 s, cu maximum 14 px, după valori fixe.

### Scene

| # | Secunde | Ce se vede | Text pe ecran (exact) | Voce | Sunet |
|---|---|---|---|---|---|
| 1 | 0,0–2,0 | Întuneric. Două faruri se deschid ca ochii și mătură textul. | **EL A UITAT O DATĂ.** | „El a uitat... o dată.” | impact-bass-1 la 0,3; motor grav, foarte încet |
| 2 | 2,0–5,5 | Mașina iese din ceață, grila devine gură cu dinți. În colț se aprinde o fereastră: ochii eroului, mari. | **ORA 6:00.** apoi (3,8) **VINE.** | „Șase dimineața. Ceva vine pe strada ta.” | riser; motorul crește; răget la 4,6 |
| 3 | 5,5–9,5 | Cadru lateral. Eroul aleargă prin ceață trăgând pubela. La 7,5 lumea încetinește: un papuc zboară, rotindu-se prin tot ecranul. | **ÎN PAPUCI.** apoi (7,9) **PREA TÂRZIU.** | „A alergat. În papuci. Prea târziu.” | pași plescăiți; whoosh-cinematic la 7,5; liniște bruscă la 9,2 |
| 4 | 9,5–12,0 | Stopurile roșii se sting în ceață. Eroul într-un singur papuc, pubela plină lângă el. Ea își lasă capacul pe umărul lui. O muscă. | **ÎNCĂ O SĂPTĂMÂNĂ. ÎMPREUNĂ.** | „Încă o săptămână. Împreună.” | bâzâit de muscă; o notă tristă de chitară |
| 5 | 12,0–14,0 | Negru. Textul cade ca un oblon metalic, apoi apare rândul mic de dedesubt. | **NICIODATĂ DIN NOU.** / Săptămâna următoare, 20:00 | „Niciodată din nou.” | impact-bass-2 la 12,1; începe ritmul |
| 6 | 14,0–18,5 | Telefonul se aprinde în întuneric și îi luminează fața de jos. Cardul notificării urcă și ocupă lățimea ecranului. | Notificarea de mai jos | „Pune-ți papucii. Misiunea Poarta începe acum.” | notification la 14,2; muzica se oprește pentru glumă |
| 7 | 18,5–21,5 | Patru cadre scurte pe ritm, a câte 0,5 s: papucul intră în picior, cordonul se strânge, mâna prinde mânerul, poarta se deschide. Apoi pubelele aterizează la poartă, iar degetul apasă „Da”. | **+15 PUNCTE** (de la 20,0) | „De data asta, e pregătit.” | whoosh-short pe fiecare tăietură; impact la 20,0; sparkle |
| 8 | 21,5–25,5 | Dimineață, ceață aurie. Monstrul frânează la un metru de erou, care bea cafea fără să clipească. Ochii lui se înmoaie, sprâncenele urcă, gura cu dinți zâmbește. Ridică pubela delicat. | **PUBELA ERA LA POARTĂ.** | „Monstrul a venit. Pubela era deja la poartă.” | frână cu aer; motorul devine tors de pisică |
| 9 | 25,5–31,5 | Camera urcă pe un turn de șase trepte. La fiecare 0,9 s se aprinde o treaptă, iar cele vechi rămân vizibile. Eroul sare de pe una pe alta; ceața rămâne jos. Sus, coroană și răsărit. | **MULTE PUBELE MAI TÂRZIU...** plus rangurile de mai jos | „De la Boboc la Pubelă... la Gunoierul Suprem.” | un ton mai sus la fiecare treaptă; chime pe ultima |
| 10 | 31,5–37,0 | Cartonul final. La 34,5 papucul pierdut în scena 3 cade din cer și aterizează pe pictogramă. | Cartonul comun; îndemn (de la 34,6): **Trimite-l vecinului în papuci.** | „Program Gunoi Sâncraiu. Pe Google Play.” | acord final; plesc de papuc la 34,6 |

**Notificarea din scena 6** (texte exacte din aplicație; se omit rândul cu strada și rândul „Se ridică mâine (data)”, ca filmul să nu expire):

> **Ai scos gunoiul?**
> 😄 Pune-ți papucii. Misiunea „Poarta” începe acum.
> 🗑️ Menajer + Biodeșeu – Pubelă neagră + Pubelă maro
> [Da] [Snooze 30 min]

Titlul și gluma au minimum 54 px. Gluma este vizibilă de la 14,6 până la 18,5 s.

**Rangurile din scena 9** (de jos în sus, cu contor de puncte):
🐣 Boboc la Pubelă, 0 · 🥉 Ucenic de Tomberon, 100 · 🟡 Maestru al Sacului Galben, 300 · 🧹 Gunoierul Străzii, 700 · 🏅 Gunoierul Satului, 1200 · 👑 **Gunoierul Suprem**, 2000 (rămâne 1,5 s, cel mai mare).

### Elemente de construit

- SVG: erou (corp, brațe, picioare, papuci, sprâncene separate), mașină (pleoape, grilă, sprâncene, brațe), pubelă neagră, pubelă maro, stradă cu case și poartă, muscă, coroană, turnul de trepte.
- HTML: cardul notificării, contorul de puncte, cartonul final.
- Fișier existent: `store/graphics/icon-512.png`.
- Imagini generate: **niciuna necesară**.

### Când este gata (cadre de verificat)

- **0,8 s:** farurile se citesc ca ochi și textul este complet lizibil.
- **4,8 s:** monstrul umple lățimea; dinții se văd; nu există siglă.
- **8,3 s:** papucul în aer și „PREA TÂRZIU.” nu se suprapun.
- **16,5 s:** notificarea se citește pe un telefon ținut la distanță de braț; fără nume de stradă.
- **24,0 s:** expresia blândă a mașinii este clar diferită de cea de la 4,8 s.
- **31,0 s:** toate cele șase ranguri se văd, scrise corect.
- **36,0 s:** nume, sat, Google Play, „Aplicație neoficială” și papucul pe pictogramă, fără suprapuneri.
- Vizionare integrală fără sunet: povestea se înțelege.

---

## 3. Film 2: „Patimi la Poartă”, episodul 1: „Sâmbăta”

**Conceptul într-o frază.** Sacul galben și sacul albastru se ceartă pentru aceeași sâmbătă, sub privirea pubelei negre care iese în fiecare săptămână, până când aplicația, judecător cu perucă, citește programul.

### Stil

- **Regula vizuală:** telenovelă luată complet în serios de niște saci. Poartă de fier forjat, trandafiri, apus permanent, vânt din senin, lumină difuză pe margini. Umorul vine din contrast, nu din glume explicate.
- **Paletă:** apus `#FF9E6D` → `#B5305C`, vișiniu `#5A1033`, auriu `#F3C969`, plus culorile din aplicație: galben `#FDD835`, albastru `#1E88E5`, antracit `#2B2F33`.
- **Text:** titlul în Georgia Bold Italic auriu; replicile în Segoe UI Black, 80–100 px, alb pe bandă vișinie, mereu la y ≈ 1350–1550. Numele personajului stă deasupra replicii, în culoarea lui.
- **GALBEN** (plastic și metal): sac umflat și lucios, toarte ca o coamă dată pe spate, medalion din capac de PET. Orgolios. Foșnește la fiecare gest.
- **ALBASTRU** (hârtie și carton): sac mai înalt, papion din carton ondulat, mustață din hârtie ruptă. Poet rănit. Din el cad foi când suspină.
- **DOAMNA NEAGRĂ** (menajer): pubelă, capacul este pălărie cu voal, colier de perle, evantai, roțile sunt pantofi cu toc. Nu se grăbește niciodată.
- **JUDECĂTORUL** (aplicația): telefon cu perucă albă și ciocănel, ecran verde. Este un personaj de teatru, nu o autoritate: fără stemă, robă oficială sau steag.
- **TRANSPARENTA** (sticlă): sac transparent, elegant; se vede prin ea. Apare numai în final.

### Cadrul-semnătură: „Triplul zoom” (15,5–18,5 s)

1. 15,5: fața lui GALBEN, trei salturi de scară (1,0 → 1,5 → 2,2) în 0,6 s; la fiecare salt, o lovitură de sunet.
2. 16,1: la fel pentru ALBASTRU, oglindit.
3. 16,7: la fel pentru DOAMNA NEAGRĂ, dar ea doar ridică o sprânceană la ultimul salt.
4. 17,3: ecranul se împarte în trei fâșii oblice cu toți trei. Fulger alb la 60% opacitate, o singură dată, 0,1 s. Pe fâșii trece o petală de trandafir, foarte încet.
5. Textul apare la 17,0 și rămâne până la 18,5.

### Scene

| # | Secunde | Ce se vede | Text pe ecran (exact) | Voce | Sunet |
|---|---|---|---|---|---|
| 1 | 0,0–2,0 | Direct în ceartă: zoom brusc pe GALBEN; ALBASTRU îi dă o palmă cu o bucată de carton la 1,2. | GALBEN: **Sâmbăta e a mea!** | „Sâmbăta e a mea!” | impact-bass-1 la 0,1; palmă la 1,2 |
| 2 | 2,0–4,5 | Imaginea îngheață cu GALBEN în mijlocul palmei. Titlul auriu se scrie peste, cad petale. | **Patimi la Poartă** / Episodul 1: Sâmbăta | „Patimi la Poartă. Episodul unu.” | chitară, tema principală |
| 3 | 4,5–8,0 | ALBASTRU se întoarce spre cameră, vântul îi flutură foile. | ALBASTRU: **Minți, Galbenule! Sâmbăta e a mea!** | „Minți, Galbenule! Sâmbăta e a mea!” | vânt; foșnet de hârtie |
| 4 | 8,0–11,5 | GALBEN își deschide pieptul: zeci de PET-uri strălucesc ca o comoară. Unul cade și sare de trei ori. | GALBEN: **Am strâns PET-uri pentru ziua asta!** | „Am strâns PET-uri pentru ziua asta!” | foșnet de plastic; pop de trei ori |
| 5 | 11,5–15,5 | DOAMNA NEAGRĂ coboară aleea rulând lent, cu evantai. Cei doi se dau la o parte. | DOAMNA NEAGRĂ: **Băieți... eu ies în fiecare săptămână.** | „Băieți... eu ies în fiecare săptămână.” | roți pe pietriș; acord grav |
| 6 | 15,5–18,5 | Cadrul-semnătură: triplul zoom. | **CINE IESE SÂMBĂTĂ?** (de la 17,0) | „Cine iese sâmbătă?” | trei lovituri pe fiecare față; tunet la 17,3 |
| 7 | 18,5–22,0 | Poarta se deschide în lumină verde. Intră JUDECĂTORUL. Ciocănelul lovește de trei ori; la a treia îi sare peruca și revine. | JUDECĂTORUL: **Liniște! Se citește programul.** | „Liniște! Se citește programul.” | trei bătăi de lemn; notification |
| 8 | 22,0–26,0 | Ecranul lui umple cadrul: cardul galben-verde din aplicație. GALBEN plânge de fericire cu dopuri. | Cardul de mai jos | „Sâmbăta asta iese sacul galben!” | chime; ploaie de dopuri |
| 9 | 26,0–29,5 | ALBASTRU leșină lent, într-un nor de foi. Judecătorul îi arată rândul lui din listă. Se ridică instantaneu; cei doi se îmbrățișează. | ALBASTRU: **Și eu?!** apoi (27,5) JUDECĂTORUL: **Ai și tu sâmbăta ta.** | „Și eu?!” / „Ai și tu sâmbăta ta.” | corp de hârtie care cade; tema, major |
| 10 | 29,5–33,0 | Clinchet. Toți se întorc. În poartă, o siluetă prin care se vede apusul: TRANSPARENTA. Imaginea îngheață. | TRANSPARENTA: **Și de mine ați uitat?** apoi (31,8) **VA URMA...** | „Și de mine ați uitat?” | clinchet de sticlă; lovitură finală tăiată brusc |
| 11 | 33,0–38,5 | Cartonul final. JUDECĂTORUL bate o dată cu ciocănelul lângă pictogramă. | Cartonul comun; îndemn (de la 35,8): **Știe a cui e ziua.** | „Program Gunoi Sâncraiu. Știe a cui e ziua. Pe Google Play.” | bătaie de lemn; coda la chitară |

**Cardul din scena 8** (gradient `#FDD835` → `#43A047`, ca în aplicație):

> URMĂTOAREA RIDICARE
> **Sâmbătă**
> ♻️ **Sac galben / Sac verde**
> Plastic și Metal

Fără dată și fără „în 2 zile”, ca filmul să nu expire. În scena 9, rândul din listă este: „📦 Hârtie și Carton, Sac albastru, Sâmbătă”. Nu spunem „sâmbăta viitoare”, pentru că a cincea sâmbătă din lună nu are ridicare de ambalaje.

### Episoadele următoare

- **Ep. 2, „Transparenta”:** sacul de sticlă nu are nimic de ascuns, dar apare o singură dată pe lună, miercurea, și toți vor să știe unde este în rest.
- **Ep. 3, „Sâmbăta în care n-a venit nimeni”:** Galben și Albastru așteaptă împreună la poartă în a cincea sâmbătă, iar aplicația le spune adevărul: „NU se ridică deșeuri din ambalaje”.

Calendar potrivit: ep. 1 la început de ianuarie, ep. 2 înainte de miercuri, 20 ianuarie 2027, ep. 3 înainte de sâmbătă, 30 ianuarie 2027.

### Elemente de construit

- SVG: cinci personaje cu ochi, sprâncene, gură și brațe separate; fiecare are trei expresii (furie, șoc, fericire). Se refolosesc în toată seria.
- SVG: poarta, trandafirii, aleea, cerul de apus, petale, foi, PET-uri, dopuri.
- HTML: cardul „Următoarea ridicare”, rândul din listă, benzile de replică, cartonul final.
- Imagini generate: **niciuna necesară**.

### Când este gata (cadre de verificat)

- **0,6 s:** prima replică se citește și GALBEN este clar un sac, nu un nor.
- **3,5 s:** titlul auriu are contrast suficient pe apus.
- **13,5 s:** DOAMNA NEAGRĂ se citește ca pubelă, cu pălărie și perle.
- **17,8 s:** toate cele trei fețe se văd în fâșii, textul nu acoperă ochii.
- **21,0 s:** judecătorul este evident un telefon, fără însemne oficiale.
- **24,5 s:** textele cardului sunt identice cu cele din aplicație.
- **32,3 s:** se vede prin TRANSPARENTA și „VA URMA...” este lizibil.
- **37,5 s:** cartonul final complet, cu „Aplicație neoficială”.
- Vizionare integrală fără sunet: se știe mereu cine vorbește.

---

## 4. Sunet: ce există și ce nu (verificat pe acest calculator, 24.12.2026)

| Nevoie | Disponibil acum | Indisponibil sau neverificat |
|---|---|---|
| Voce în română | nimic instalat | Vocile Windows sunt numai în engleză. Kokoro nu are română și nu este instalat. HeyGen nu este instalat și cere cont. |
| Voce online | există o cheie `GEMINI_API_KEY` | Calitatea în română, costul și limitele nu sunt verificate. Nu se folosește fără acordul utilizatorului. |
| Efecte | 19 efecte incluse în media-use: impact-bass-1/2, riser, whoosh (3), notification, chime, sparkle, pop, ping, click și altele | Lipsesc motor, răget, frână, tunet, palmă, pași, foșnet, clinchet, lemn. |
| Muzică | nicio piesă | Catalogul HeyGen cere cont. Lyria cere cheia Gemini (cost neverificat). MusicGen cere descărcare și merge lent pe procesor. |
| Montaj audio | ffmpeg; Python cu numpy | |

**Soluția implicită, gratuită și originală:** un script Python cu numpy generează muzica și efectele lipsă.
- *Film 1:* bas continuu în re minor, tobe grave la 120 bpm de la 12,0 s, un ton mai sus la fiecare rang. Motorul: zgomot filtrat plus undă de 45 Hz cu tremolo; „torsul” este același sunet, mai lent și mai moale.
- *Film 2:* chitară sintetizată (coardă ciupită, Karplus-Strong), la minor, 100 bpm, progresia Am–Dm–E7–Am. Melodie nouă, scurtă, refolosită în serie.
- Tunet, palmă, foșnet, lemn, sticlă: zgomot sau tonuri scurte cu anvelopă.

**Fără voce înregistrată, filmul 2 are „voci-instrument”:** fiecare personaj „vorbește” prin note scurte sincronizate cu textul: Galben trompetă înfundată, Albastru vioară plângăcioasă, Doamna Neagră tubă, Judecătorul sunet de notificare, Transparenta pahar ciupit. Are umor propriu și nu cere nicio voce. Filmul 1 merge doar cu muzică, efecte și text.

---

## 5. Ordinea de producție

1. Personajele SVG, pe o singură planșă pentru fiecare film. Se verifică înainte de orice animație.
2. Câte un cadru fix pentru fiecare scenă, cu textul final. Se verifică diacriticele, marginile și suprapunerile.
3. Cadrul-semnătură al fiecărui film, animat separat.
4. Restul animației, apoi sunetul.
5. Randare de probă la calitate mică, verificarea cadrelor din listele de mai sus, apoi randarea finală.
6. Utilizatorul vede și ascultă filmele înainte de orice publicare.

Fișiere finale propuse: `video/niciodata-din-nou.mp4` și `video/patimi-la-poarta-ep1.mp4`. Folderul `video/` nu este ignorat de git, deci fișierele mari trebuie excluse înainte de commit.

## 6. Decizii pentru utilizator

1. **Vocea.** Recomandat: înregistrezi tu sau un vecin replicile pe telefon (gratuit și cel mai amuzant). Altfel, implicit, filmele ies fără voce, cu voci-instrument în telenovelă. A treia variantă este o voce online, după verificarea costului.
2. **Muzica.** Recomandat și implicit: muzică originală generată local, gratuită. Alternativa este un generator online, cu sunet mai bogat, dar cost neverificat.
