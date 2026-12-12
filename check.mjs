// Controleert data/tools.js voor je iets toevoegt of publiceert.
// Gebruik: node toolbib/check.mjs
// Stopt met foutcode 1 als een tool een verplicht veld, een geldige bron of een geldige datum mist.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const pad = fileURLToPath(new URL('./data/tools.js', import.meta.url));
const sandbox = { window: {} };
vm.runInNewContext(readFileSync(pad, 'utf8'), sandbox, { filename: pad });
const { VAKKEN, TYPES, tools } = sandbox.window.TOOLBIB;

const VERPLICHT = ['id', 'naam', 'maker', 'url', 'type', 'vakken', 'prijs', 'watIsHet', 'inDeKlas', 'opgelet', 'bron', 'gecheckt'];
const MAX_OUDERDOM_DAGEN = 120; // daarna: opnieuw checken

const fouten = [];
const waarschuwingen = [];
const ids = new Set();
// Datum in België, niet in UTC: om 0.30 u. is het hier al de volgende dag.
const vandaag = new Date(
  `${new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Brussels' }).format(new Date())}T00:00:00Z`,
);

function isUrl(s) {
  try {
    return new URL(s).protocol === 'https:';
  } catch {
    return false;
  }
}

for (const [i, t] of tools.entries()) {
  const naam = t.naam || `tool #${i + 1}`;
  for (const veld of VERPLICHT) {
    if (t[veld] === undefined || t[veld] === '' || (Array.isArray(t[veld]) && t[veld].length === 0)) {
      fouten.push(`${naam}: veld '${veld}' ontbreekt`);
    }
  }
  if (typeof t.ai !== 'boolean') fouten.push(`${naam}: 'ai' moet true of false zijn`);
  if (typeof t.beschikbaarInBelgie !== 'boolean') fouten.push(`${naam}: 'beschikbaarInBelgie' moet true of false zijn`);
  if (ids.has(t.id)) fouten.push(`${naam}: id '${t.id}' komt twee keer voor`);
  ids.add(t.id);
  if (t.id && !/^[a-z0-9-]+$/.test(t.id)) fouten.push(`${naam}: id mag enkel kleine letters, cijfers en - bevatten`);
  for (const veld of ['url', 'bron', 'bronExtra']) {
    if (t[veld] !== undefined && !isUrl(t[veld])) fouten.push(`${naam}: '${veld}' is geen https-link`);
  }
  if (t.type && !TYPES.includes(t.type)) fouten.push(`${naam}: onbekend type '${t.type}'`);
  for (const v of t.vakken || []) {
    if (!VAKKEN.includes(v)) fouten.push(`${naam}: onbekend vak '${v}'`);
  }
  if (t.gecheckt) {
    const d = new Date(`${t.gecheckt}T00:00:00Z`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(t.gecheckt) || Number.isNaN(d.getTime())) {
      fouten.push(`${naam}: 'gecheckt' moet JJJJ-MM-DD zijn`);
    } else if (d > vandaag) {
      fouten.push(`${naam}: 'gecheckt' ligt in de toekomst`);
    } else {
      const dagen = Math.floor((vandaag - d) / 86_400_000);
      if (dagen > MAX_OUDERDOM_DAGEN) waarschuwingen.push(`${naam}: ${dagen} dagen niet gecheckt`);
    }
  }
}

for (const w of waarschuwingen) console.warn(`let op: ${w}`);
if (fouten.length) {
  for (const f of fouten) console.error(`fout: ${f}`);
  console.error(`\n${fouten.length} fout(en) in ${tools.length} tools.`);
  process.exit(1);
}
console.log(`OK: ${tools.length} tools, ${waarschuwingen.length} waarschuwing(en).`);
