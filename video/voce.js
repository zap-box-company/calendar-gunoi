// Vocile filmelor, cu Gemini TTS. Cheia se citește din GEMINI_API_KEY. Rulare: node video/voce.js
// Fișierele existente nu se regenerează (șterge-le pentru o nouă dublă).
const fs = require('fs'), path = require('path'), assert = require('assert');

// Cont gratuit: 10 cereri pe zi pe model.
const MODEL = process.env.TTS_MODEL || 'gemini-3.8-flash-lite-tts';
const key = process.env.GEMINI_API_KEY;
assert(key, 'lipsește GEMINI_API_KEY');
const out = path.join(__dirname, 'voce');
fs.mkdirSync(out, { recursive: true });

const TRAILER = 'Citește în română, ca un narator de trailer de acțiune: voce foarte gravă, dramatică, rar.';
const SOAP = 'Citește în română, ca într-o telenovelă exagerată.';
const LUX = 'Citește în română, ca un prezentator elegant la lansarea unui telefon de lux: calm, sigur, foarte serios, cu pauze scurte. Fără să râzi.';
const CALM = 'Citește în română ca un narator de prezentare de produs: calm, clar, natural, ritm moderat. Fără dramatism și fără umor.';
// [fișier, voce, indicație, replică]
const lines = [
  ['f1-01', 'Algenib', TRAILER, 'El a uitat... o dată.'],
  ['f1-02', 'Algenib', TRAILER, 'Șase dimineața. Ceva vine pe strada ta.'],
  ['f1-03', 'Algenib', TRAILER, 'A alergat. În papuci. Prea târziu.'],
  ['f1-04', 'Algenib', TRAILER, 'Încă o săptămână. Împreună.'],
  ['f1-05', 'Algenib', TRAILER, 'Niciodată din nou.'],
  ['f1-06', 'Algenib', TRAILER, 'Pune-ți papucii. Misiunea Poarta începe acum.'],
  ['f1-07', 'Algenib', TRAILER, 'De data asta, e pregătit.'],
  ['f1-08', 'Algenib', TRAILER, 'Monstrul a venit. Pubela era deja la poartă.'],
  ['f1-09', 'Algenib', TRAILER, 'De la Boboc la Pubelă... la Gunoierul Suprem.'],
  ['f1-10', 'Algenib', TRAILER, 'Program Gunoi Sâncraiu. Pe Google Play.'],
  ['f1b-01', 'Algenib', TRAILER, 'Dăm timpul înapoi.'],
  ['f1b-02', 'Algenib', TRAILER, 'Gratuit. Fără reclame. Fără cont.'],
  ['f2-01', 'Puck', `${SOAP} Ești Galbenul, aprins și teatral.`, 'Sâmbăta e a mea!'],
  ['f2-02', 'Charon', `${SOAP} Ești crainicul, catifelat și solemn.`, 'Patimi la Poartă. Episodul unu.'],
  ['f2-03', 'Fenrir', `${SOAP} Ești Albastrul, jignit și plângăcios.`, 'Minți, Galbenule! Sâmbăta e a mea!'],
  ['f2-04', 'Puck', `${SOAP} Ești Galbenul, aproape în lacrimi.`, 'Am strâns PET-uri pentru ziua asta!'],
  ['f2-05', 'Gacrux', `${SOAP} Ești o doamnă în vârstă, superioară, vorbești lent.`, 'Băieți... eu ies în fiecare săptămână.'],
  ['f2-06', 'Charon', `${SOAP} Ești crainicul, plin de suspans.`, 'Cine iese sâmbătă?'],
  ['f2-07', 'Orus', `${SOAP} Ești un judecător autoritar.`, 'Liniște! Se citește programul.'],
  ['f2-08', 'Puck', `${SOAP} Ești Galbenul, în extaz.`, 'Sâmbăta asta iese sacul galben!'],
  ['f2-09a', 'Fenrir', `${SOAP} Ești Albastrul, devastat.`, 'Și eu?!'],
  ['f2-09b', 'Orus', `${SOAP} Ești un judecător blând.`, 'Ai și tu sâmbăta ta.'],
  ['f2-10', 'Leda', `${SOAP} Ești o doamnă misterioasă, în șoaptă.`, 'Și de mine ați uitat?'],
  ['f2-11', 'Charon', `${SOAP} Ești crainicul, cald.`, 'Program Gunoi Sâncraiu. Știe a cui e ziua. Pe Google Play.'],
  ['f3-01', 'Charon', `${LUX} Solemn.`, 'Cea mai așteptată lansare din comună.'],
  ['f3-02', 'Charon', `${LUX} Ultima propoziție sec.`, 'Îți alegi strada. Atât. Nu cerem buletinul.'],
  ['f3-03', 'Charon', `${LUX} Finalul confidențial.`, 'Știi exact când vine mașina. Fără să întrebi vecina.'],
  ['f3-04', 'Charon', `${LUX} Cu admirație.`, 'Sticla iese o dată pe lună. Ca o divă.'],
  ['f3-05', 'Charon', `${LUX} Pauză înainte de „Politicos”.`, 'Te anunță cu o zi înainte. Și insistă. Politicos.'],
  ['f3-06', 'Charon', `${LUX} Cu mândrie.`, 'Glume incluse. Preț: zero lei.'],
  ['f3-07', 'Charon', `${LUX} Finalul grandios.`, 'Scoți gunoiul la timp și urci în rang. Până la Gunoierul Suprem.'],
  ['f3-08', 'Charon', `${LUX} Cald.`, 'Program Gunoi Sâncraiu. Gratuit, pe Google Play.'],
  ['play-01', 'Charon', CALM, 'Vezi ce se ridică de pe strada ta și în ce zi.'],
  ['play-02', 'Charon', CALM, 'Alegi strada o singură dată.'],
  ['play-03', 'Charon', CALM, 'Ai toate ridicările programate și le filtrezi după tipul de deșeuri.'],
  ['play-04', 'Charon', CALM, 'Primești mementouri cu o zi înainte și în ziua ridicării.'],
  ['play-05', 'Charon', CALM, 'Se opresc când confirmi.'],
  ['play-06', 'Charon', CALM, 'Program Gunoi Sâncraiu. Aplicație neoficială.'],
];

const wav = (pcm, rate) => {
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8);
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
  h.writeUInt32LE(rate, 24); h.writeUInt32LE(rate * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34);
  h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
};
// Răspunsul pune sunetul (base64) într-un obiect cu mime_type audio/*, oriunde în arbore.
const findAudio = (o) => {
  if (!o || typeof o !== 'object') return;
  if (typeof o.data === 'string' && /audio/.test(o.mime_type ?? o.mimeType ?? o.type ?? '')) return o;
  for (const v of Object.values(o)) { const f = findAudio(v); if (f) return f; }
};

(async () => {
  for (const [name, voiceName, style, text] of lines) {
    if (process.argv[2] && !name.startsWith(process.argv[2])) continue;
    const file = path.join(out, `${name}.wav`);
    if (fs.existsSync(file)) continue;
    {
      // Stilul stă în adnotare: tot ce e în text se citește cu voce tare.
      const res = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
        method: 'POST',
        headers: { 'x-goog-api-key': key, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: MODEL,
          input: [{ type: 'user_input', content: [{ type: 'text', text, annotations: [{ type: 'speech_metadata', style }] }] }],
          response_format: { type: 'audio' },
          generation_config: { speech_config: [{ voice: voiceName }] },
        }),
      });
      const body = await res.json();
      const audio = findAudio(body);
      if (audio) {
        const mime = audio.mime_type ?? audio.mimeType ?? '';
        const data = Buffer.from(audio.data, 'base64');
        const isWav = data.subarray(0, 4).toString() === 'RIFF';
        const rate = Number(/rate=(\d+)/.exec(mime)?.[1] ?? 24000);
        fs.writeFileSync(file, isWav ? data : wav(data, rate));
        console.log(name, mime);
        continue;
      }
      const why = `${res.status} ${body.error?.message ?? JSON.stringify(body)}`.slice(0, 200);
      console.log(name, 'eroare', why);
      assert(res.status !== 429, 'cota atinsă (429): mă opresc'); // altă eroare: trece la replica următoare
    }
  }
})().catch((e) => { console.error(e.message); process.exitCode = 1; });
