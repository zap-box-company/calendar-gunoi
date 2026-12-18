// Urcă AAB-ul versiunii curente (din app.json) în Google Play prin Publishing API.
//   npm run publish:play                 -> track-ul „production”, lansare completă, trimis la verificare
//   npm run publish:play -- --track alpha        (un alt track; „alpha” = testarea închisă)
//   npm run publish:play -- --draft              (doar ciornă: o trimiți tu din Play Console)
//   npm run publish:play -- --rollout 0.2        (lansare treptată la 20%)
// Notele de versiune: store/release-notes.json  {"ro": "...", "en-US": "..."}  (max. 500 caractere/limbă)
//
// Cerințe (o singură dată): un cont de serviciu cu acces în Play Console și cheia lui JSON salvată în
// credentials/play-service-account.json (folderul e în .gitignore). Pașii sunt în store/PLAY-API.md.
// Nu are dependențe: semnează singur token-ul JWT cu `crypto`.
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const PACKAGE = 'ro.sancraiu.calendargunoi';
const KEY_FILE = process.env.PLAY_SERVICE_ACCOUNT || path.join(root, 'credentials', 'play-service-account.json');
const API = `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${PACKAGE}`;
const UPLOAD = `https://androidpublisher.googleapis.com/upload/androidpublisher/v3/applications/${PACKAGE}`;

function arg(name, fallback) {
  const i = process.argv.indexOf(`--${name}`);
  if (i === -1) return fallback;
  const next = process.argv[i + 1];
  return next && !next.startsWith('--') ? next : true;
}

const track = arg('track', 'production');
const draft = arg('draft', false) === true;
const rollout = Number(arg('rollout', 1));
if (!(rollout > 0 && rollout <= 1)) throw new Error('--rollout trebuie să fie între 0 și 1 (ex. 0.2)');

const app = JSON.parse(fs.readFileSync(path.join(root, 'app.json'), 'utf8')).expo;
const version = app.version;
const versionCode = app.android.versionCode;
const aabPath = path.join(root, 'release', `CalendarGunoi-v${version}-${versionCode}.aab`);

const b64url = (b) => Buffer.from(b).toString('base64url');

async function accessToken(key) {
  const now = Math.floor(Date.now() / 1000);
  const head = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const body = b64url(
    JSON.stringify({
      iss: key.client_email,
      scope: 'https://www.googleapis.com/auth/androidpublisher',
      aud: 'https://oauth2.googleapis.com/token',
      iat: now,
      exp: now + 3600,
    }),
  );
  const sig = crypto.sign('RSA-SHA256', Buffer.from(`${head}.${body}`), key.private_key).toString('base64url');
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: `${head}.${body}.${sig}`,
    }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(`Autentificare eșuată: ${JSON.stringify(json)}`);
  return json.access_token;
}

async function call(token, method, url, body, headers = {}) {
  const res = await fetch(url, {
    method,
    headers: { Authorization: `Bearer ${token}`, ...(body && !headers['Content-Type'] ? { 'Content-Type': 'application/json' } : {}), ...headers },
    body: body === undefined ? undefined : Buffer.isBuffer(body) ? body : JSON.stringify(body),
  });
  const text = await res.text();
  const json = text ? JSON.parse(text) : {};
  if (!res.ok) throw new Error(`${method} ${url.split('/applications/')[1]} -> ${res.status} ${JSON.stringify(json.error ?? json)}`);
  return json;
}

function releaseNotes() {
  const file = path.join(root, 'store', 'release-notes.json');
  if (!fs.existsSync(file)) return [];
  const notes = JSON.parse(fs.readFileSync(file, 'utf8'));
  return Object.entries(notes).map(([language, text]) => {
    if (text.length > 500) throw new Error(`Notele „${language}” au ${text.length} caractere (maxim 500).`);
    return { language, text };
  });
}

async function main() {
  if (!fs.existsSync(KEY_FILE)) {
    throw new Error(`Lipsește ${KEY_FILE}. Vezi store/PLAY-API.md pentru crearea contului de serviciu.`);
  }
  if (!fs.existsSync(aabPath)) {
    throw new Error(`Lipsește ${aabPath} – rulează întâi npm run build:aab:win (sau npm run release:play).`);
  }
  const key = JSON.parse(fs.readFileSync(KEY_FILE, 'utf8'));
  const token = await accessToken(key);

  console.log(`> Versiunea ${version} (versionCode ${versionCode}) -> track „${track}”${draft ? ' (ciornă)' : ''}`);
  const edit = await call(token, 'POST', `${API}/edits`, {});
  console.log(`> Ediție ${edit.id}`);

  console.log(`> Urc ${path.basename(aabPath)} (${(fs.statSync(aabPath).size / 1048576).toFixed(1)} MB)`);
  const bundle = await call(token, 'POST', `${UPLOAD}/edits/${edit.id}/bundles?uploadType=media`, fs.readFileSync(aabPath), {
    'Content-Type': 'application/octet-stream',
  });
  if (bundle.versionCode !== versionCode) throw new Error(`Play a primit versionCode ${bundle.versionCode}, nu ${versionCode}.`);

  const partial = rollout < 1 && !draft;
  const release = {
    name: `${versionCode} (${version})`,
    versionCodes: [String(versionCode)],
    status: draft ? 'draft' : partial ? 'inProgress' : 'completed',
    ...(partial ? { userFraction: rollout } : {}),
    releaseNotes: releaseNotes(),
  };
  await call(token, 'PUT', `${API}/edits/${edit.id}/tracks/${track}`, { track, releases: [release] });
  console.log(`> Release ${release.status}${release.releaseNotes.length ? `, note în ${release.releaseNotes.map((n) => n.language).join(', ')}` : ', fără note'}`);

  await call(token, 'POST', `${API}/edits/${edit.id}:commit`);
  console.log(`\nGata. ${draft ? 'Ciorna e în Play Console.' : 'Play o verifică acum (de obicei câteva ore–7 zile).'}`);
  console.log('După ce apare în Play, anunț-o în aplicații cu: npm run publish:github');
}

main().catch((e) => {
  console.error(`\nX ${e.message}`);
  process.exit(1);
});
