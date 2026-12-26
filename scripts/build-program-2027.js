// Adaugă anul 2027 în docs/program.json, din calendarul 2027 al operatorului Sylevy Cleaning:
// https://sylevycleaning.ro/wp-content/uploads/2026/12/Sancraiu_de_Mures_2027.pdf
// Anul 2026 rămâne neatins. Rulare: node scripts/build-program-2027.js
const fs = require('fs');
const path = require('path');
const { formatProgram } = require('./format-program');

const programPath = path.join(__dirname, '..', 'docs', 'program.json');
const program = JSON.parse(fs.readFileSync(programPath, 'utf8'));
const before = JSON.stringify(program.sectors);

// Ambalaje (sâmbăta) și sticlă (o miercuri pe lună), comune pentru toată comuna.
// Metalul se ridică în aceleași zile cu plasticul.
const common = {
  paper: { 1: [2, 16], 2: [6, 20], 3: [6, 20], 4: [3, 17], 5: [1, 15], 6: [5, 19], 7: [3, 17], 8: [7, 21], 9: [4, 18], 10: [2, 16], 11: [6, 20], 12: [4, 18] },
  plastic: { 1: [9, 23], 2: [13, 27], 3: [13, 27], 4: [10, 24], 5: [8, 22], 6: [12, 26], 7: [10, 24], 8: [14, 28], 9: [11, 25], 10: [9, 23], 11: [13, 27], 12: [11, 25] },
  glass: { 1: [20], 2: [17], 3: [17], 4: [21], 5: [19], 6: [16], 7: [21], 8: [18], 9: [15], 10: [20], 11: [17], 12: [15] },
  // Sâmbetele fără ambalaje.
  exceptions: { 1: [30], 5: [29], 7: [31], 10: [30] },
};

// Zona 5 (vineri): listă explicită, fiindcă 1 ianuarie se mută pe duminică, 3 ianuarie.
const zone5 = {
  residual: { 1: [3, 8, 15, 22, 29], 2: [5, 12, 19, 26], 3: [5, 12, 19, 26], 4: [2, 9, 16, 23, 30], 5: [7, 14, 21, 28], 6: [4, 11, 18, 25], 7: [2, 9, 16, 23, 30], 8: [6, 13, 20, 27], 9: [3, 10, 17, 24], 10: [1, 8, 15, 22, 29], 11: [5, 12, 19, 26], 12: [3, 10, 17, 24, 31] },
  ...common,
};
const zone5Note = {
  date: '2027-01-03',
  type: 'residual',
  ro: 'Mutată de vineri, 1 ianuarie',
  en: 'Moved from Friday, 1 January',
};

const byId = Object.fromEntries(program.sectors.map((s) => [s.id, s]));
for (const n of [1, 2, 3, 4]) byId[`zona${n}`].years[2027] = { residualWeekday: n, ...common };
byId.zona5.years[2027] = zone5;
byId.zona5.notes = [zone5Note];

const addStreet = (s, name) => s.streets.includes(name) || s.streets.push(name);
addStreet(byId.zona1, 'Bercului');
addStreet(byId.zona3, 'Zambilelor');
addStreet(byId.zona5, 'Castanilor');

// Căprioarei trece din 2027 din zona 4 (joi) în zona 5 (vineri). Stă într-un sector separat cu
// number 4, ca ID-ul străzii (și alegerea salvată pe telefoane) să rămână același.
if (!byId['zona4-caprioarei']) {
  byId.zona4.streets = byId.zona4.streets.filter((x) => x !== 'Căprioarei');
  program.sectors.splice(program.sectors.indexOf(byId.zona4) + 1, 0, {
    id: 'zona4-caprioarei',
    number: 4,
    streets: ['Căprioarei'],
    years: { 2026: byId.zona4.years[2026], 2027: zone5 },
    notes: [zone5Note],
  });
  program.version += 1;
  program.updated = new Date().toISOString().slice(0, 10);
}

// Mutări anunțate de primărie pe Facebook: ambalajele de sâmbătă se ridică duminică.
const moved = [
  { date: '2026-12-27', type: 'plastic', ro: 'Mutată de sâmbătă, 26 decembrie', en: 'Moved from Saturday, 26 December' },
  { date: '2027-01-03', type: 'paper', ro: 'Mutată de sâmbătă, 2 ianuarie', en: 'Moved from Saturday, 2 January' },
];
for (const s of program.sectors) {
  s.years[2026].plastic[12] = [12, 27];
  s.years[2027].paper[1] = [3, 16];
  s.notes = [...s.notes.filter((n) => !moved.some((m) => m.date === n.date && m.type === n.type)), ...moved];
}
// Primăria: vineri, 25 decembrie, nu se colectează; zona 5 se recuperează duminică, 27.
const z5 = program.sectors.find((s) => s.id === 'zona5');
const fridays = {};
for (let d = new Date(Date.UTC(2026, 0, 2)); d.getUTCFullYear() === 2026; d.setUTCDate(d.getUTCDate() + 7)) {
  (fridays[d.getUTCMonth() + 1] ||= []).push(d.getUTCDate());
}
fridays[12] = fridays[12].map((d) => (d === 25 ? 27 : d));
const { residualWeekday, ...rest2026 } = z5.years[2026];
z5.years[2026] = { residual: fridays, ...rest2026 };
const xmas = { date: '2026-12-27', type: 'residual', ro: 'Mutată de vineri, 25 decembrie', en: 'Moved from Friday, 25 December' };
z5.notes = [...z5.notes.filter((n) => !(n.date === xmas.date && n.type === xmas.type)), xmas];

if (JSON.stringify(program.sectors) !== before) {
  program.version += 1;
  program.updated = new Date().toISOString().slice(0, 10);
}

fs.writeFileSync(programPath, formatProgram(program));
console.log(`program.json: versiunea ${program.version}, ${program.sectors.length} sectoare`);
