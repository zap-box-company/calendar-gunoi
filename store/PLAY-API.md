# Urcarea automată în Google Play

O singură comandă compilează AAB-ul și îl trimite la Google:

```powershell
npm run release:play
```

Sau, dacă AAB-ul e deja compilat: `npm run publish:play`. Variante:
`-- --draft` (doar ciornă), `-- --track alpha` (testarea închisă), `-- --rollout 0.2` (20% din utilizatori).

Înainte: măresc `version` și `versionCode` în `app.json` și actualizez `store/release-notes.json`
(max. 500 de caractere pe limbă).

## Configurare (o singură dată)

1. Google Cloud Console → proiect nou (sau unul existent) → **APIs & Services → Library** → activează
   **Google Play Android Developer API**.
2. **IAM & Admin → Service Accounts → Create** (ex. `play-publisher`). Fără roluri Cloud.
3. În contul de serviciu: **Keys → Add key → JSON**. Salvează fișierul ca
   `credentials/play-service-account.json` (folderul `credentials/` e în `.gitignore`).
4. Play Console → **Users and permissions → Invite new users** → adresa contului de serviciu
   (`...@....iam.gserviceaccount.com`) → permisiuni pentru aplicație: **Release to production** și
   **Manage testing track releases** (plus **Release apps to testing tracks**).
5. Permisiunile pot dura câteva minute până se activează.

## Ce NU face

- Nu anunță versiunea în aplicații. Cardul „Versiune nouă” apare după `npm run publish:github`
  (scrie `latestApp` în `docs/program.json`). Rulează-l **după ce versiunea apare în Play**, altfel
  butonul „Actualizează” duce la o pagină fără actualizare.
- Google verifică fiecare versiune (de la câteva ore la câteva zile); API-ul doar o trimite.
