# Google Play – fișa aplicației

## Pași pentru publicare

Fișiere pregătite:
- `release/CalendarGunoi-v1.4.1-7.aab` – pachetul pentru Play (semnat cu aceeași cheie ca APK-urile de pe GitHub)
- `store/graphics/icon-512.png` – iconița aplicației (512×512)
- `store/graphics/feature-graphic.png` – grafica prezentată (1024×500)

1. **Creează aplicația** – titlu `Program Gunoi Sâncraiu`, package `ro.sancraiu.calendargunoi`,
   limba implicită română, aplicație, gratuită.
2. **Cheia de semnare (o singură dată, înainte de primul upload!)** – Test and release → App integrity →
   App signing → „Use a different key” → „Export and upload a key from Java keystore”.
   Descarcă `pepk.jar` și `encryption_public_key.pem` în folderul `store/`, rulează
   `.scriptsexport-play-key.ps1` și încarcă `store/play-signing-key.zip`.
   ⚠️ NU alege cheia generată de Google – altfel cine are aplicația de pe GitHub nu poate face update din Play.
3. **Fișa magazinului** (Grow users → Store presence → Main store listing): titlul, descrierile de mai jos,
   iconița, grafica prezentată, capturile din `store/graphics/Screenshot_*.jpg` (nu sunt în git – se vede strada).
4. **App content** (Policy → App content): politica de confidențialitate, „App access” (fără login),
   reclame: Nu, clasificarea conținutului, public țintă 18+, Data safety (mai jos), aplicație guvernamentală: **Nu**.
5. **Test închis** (Test and release → Testing → Closed testing): încarcă AAB-ul, adaugă minimum
   **12 testeri** (adrese Gmail), trimite-le linkul de înscriere și lasă testul **14 zile**.
6. **Producție** – după cele 14 zile: Production → Create new release → același AAB (sau unul mai nou)
   → trimite la verificare (de obicei 1–7 zile).

## Detalii

- **Categorie:** Instrumente (Tools) sau Casă (House & Home)
- **Email de contact:** zapboxinternational@gmail.com
- **Politica de confidențialitate:** https://zap-box-company.github.io/calendar-gunoi/privacy.html
- **Reclame:** Nu
- **Public țintă:** 18+ (evită cerințele suplimentare pentru copii)

## Texte – română

**Titlu (max 30):** Program Gunoi Sâncraiu

**Descriere scurtă (max 80):**
Programul gunoiului pe strada ta din Sâncraiu de Mureș și Nazna, cu mementouri.

**Descriere completă:**
⚠️ Aplicație neoficială. Nu reprezintă și nu este afiliată Primăriei Sâncraiu de Mureș, operatorului de salubritate sau vreunei instituții publice.
Sursa oficială a programului de colectare: https://sancraiums.ro/program-de-colectare-deseuri-sancraiu-de-mures/

Nu mai uita să scoți pubela! Calendar Gunoi îți arată când se ridică gunoiul pe strada ta din comuna Sâncraiu de Mureș (satele Sâncraiu de Mureș și Nazna) și îți amintește la timp.

• Alegi strada o singură dată – aplicația știe zona și programul (toate cele 5 zone ale comunei)
• Următoarea ridicare, cu numărătoare inversă
• Toate ridicările: pubela neagră (rezidual) și maro (biodeșeu), sac galben/verde (plastic și metal), sac albastru (hârtie și carton), sac transparent (sticlă)
• Mementouri cu o seară înainte și în dimineața ridicării, la orele alese de tine
• Buton „Am scos-o” – nu mai primești mementoul de dimineață
• Sâmbetele fără ridicare a ambalajelor, marcate clar
• Widget pe ecranul principal al telefonului
• Programul se actualizează automat
• Română și engleză, temă deschisă și închisă

Fără cont, fără reclame, fără date personale. Funcționează și fără internet.

Aplicația este realizată de un locuitor al comunei. Datele provin din „Calendar colectare deșeuri 2026” publicat de Primăria Sâncraiu de Mureș la adresa de mai sus. Programul 2027 provine de la operatorul Sylevy Cleaning (https://sylevycleaning.ro/servicii/colectare-deseuri/programe-de-colectare/pdf/). Pentru informații oficiale sau modificări de program, consultați site-ul Primăriei.

## Texte – engleză

**Title:** Program Gunoi Sâncraiu

**Short description:**
Bin pickup days for your street in Sâncraiu de Mureș and Nazna, with reminders.

**Full description:**
⚠️ Unofficial app. It does not represent and is not affiliated with the Sâncraiu de Mureș town hall, the waste collection operator or any government entity.
Official source of the collection schedule: https://sancraiums.ro/program-de-colectare-deseuri-sancraiu-de-mures/

Never forget the bins again! Calendar Gunoi shows when waste is collected on your street in the Sâncraiu de Mureș commune (the villages of Sâncraiu de Mureș and Nazna) and reminds you in time.

• Pick your street once – the app knows your zone and schedule (all 5 zones of the commune)
• Next pickup with a countdown
• All pickups: black (residual) and brown (bio-waste) bins, yellow/green bag (plastic & metal), blue bag (paper & cardboard), clear bag (glass)
• Reminders the evening before and on the morning of each pickup, at times you choose
• “It's out” button – skip the morning reminder
• Saturdays without packaging collection clearly marked
• Home-screen widget
• Schedule updates automatically
• Romanian and English, light and dark theme

No account, no ads, no personal data. Works offline.

The app is made by a local resident. The data comes from the "Calendar colectare deșeuri 2026" published by the Sâncraiu de Mureș town hall at the address above. The 2027 schedule comes from the operator Sylevy Cleaning (https://sylevycleaning.ro/servicii/colectare-deseuri/programe-de-colectare/pdf/). For official information or schedule changes, check the town hall's website.

## Siguranța datelor (Data safety)

- Colectează date? **Da**, doar anonime, prin Aptabase (statisticile se pot opri din Setări):
  - **Activitatea în aplicație → Interacțiuni în aplicație**: colectat, nepartajat, **nu e legat de identitate**,
    opțional (utilizatorul îl poate opri), scop: **Analiză (Analytics)**.
  - **Informații și performanța aplicației → Rapoarte de erori (crash logs)**: colectat, nepartajat,
    nu e legat de identitate, opțional, scop: **Analiză**.
- Partajează date cu terți? **Nu** (Aptabase e procesatorul nostru, nu „partajare” în sensul Play).
- Datele sunt criptate în tranzit? **Da** (HTTPS).
- Utilizatorii pot cere ștergerea datelor? Datele sunt anonime și nu pot fi asociate unei persoane;
  statisticile se pot opri din Setări, iar setările locale se șterg la dezinstalare.

## Declarații de permisiuni

- `SCHEDULE_EXACT_ALARM`: dacă Play Console întreabă, alege „Calendar / mementouri programate de utilizator”:
  aplicația trimite mementouri la ora aleasă de utilizator pentru ridicarea gunoiului.

## Clasificarea conținutului

Chestionarul IARC: categoria „Utilitar/Productivitate”, fără violență, fără conținut sexual,
fără jocuri de noroc, fără interacțiune între utilizatori, fără partajarea locației → PEGI 3 / Everyone.
