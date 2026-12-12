// Controleert de zelfgemaakte tools (data/zelfgemaakt.js) en hun bestanden.
// Gebruik: node toolbib/check-zelf.mjs
// Stopt met foutcode 1 bij een ontbrekend veld, een ongeldige bron of iets wat de privacybelofte breekt:
// externe scripts, netwerkverkeer, opslag in de browser, formulieren die iets versturen of naamvelden.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const map = dirname(fileURLToPath(import.meta.url));
const sandbox = { window: {} };
const pad = join(map, 'data/zelfgemaakt.js');
vm.runInNewContext(readFileSync(pad, 'utf8'), sandbox, { filename: pad });
const { NIVEAUS, TAKEN, tools } = sandbox.window.TOOLBIB_ZELF;
const { VAKKEN } = (() => {
  const s = { window: {} };
  const p = join(map, 'data/tools.js');
  vm.runInNewContext(readFileSync(p, 'utf8'), s, { filename: p });
  return s.window.TOOLBIB;
})();

const VERPLICHT = ['id', 'titel', 'pagina', 'probleem', 'watDoetHet', 'soort', 'niveaus', 'vakken', 'taken', 'didactischeBron', 'privacy', 'gemaakt'];

// Wat een zelfgemaakte tool nooit mag bevatten.
const VERBODEN = [
  [/<script[^>]+src=["']?(https?:)?\/\//i, 'laadt een extern script'],
  [/<link[^>]+href=["']?(https?:)?\/\/[^>]*stylesheet|<link[^>]+stylesheet[^>]*href=["']?(https?:)?\/\//i, 'laadt een externe stylesheet'],
  [/<(img|iframe|audio|video|source)[^>]+src=["']?(https?:)?\/\//i, 'laadt iets van een andere site (tracking mogelijk)'],
  [/@import|url\(\s*["']?https?:/i, 'laadt iets van een andere site via CSS'],
  [/\bfetch\s*\(|XMLHttpRequest|navigator\.sendBeacon|new\s+WebSocket|EventSource/, 'stuurt of haalt gegevens over het netwerk'],
  [/localStorage|sessionStorage|indexedDB|document\.cookie/, 'bewaart gegevens in de browser'],
  [/<form[^>]+action=/i, 'heeft een formulier dat iets verstuurt'],
  [/getUserMedia|geolocation/, 'vraagt camera, micro of locatie'],
  [/\beval\s*\(|new\s+Function\s*\(/, 'voert code uit tekst uit'],
];

const fouten = [];
const ids = new Set();
const vandaag = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Brussels' }).format(new Date());
const isHttps = (s) => { try { return new URL(s).protocol === 'https:'; } catch { return false; } };

function scan(bestand, naam) {
  if (!existsSync(bestand)) return fouten.push(`${naam}: bestand ${bestand} bestaat niet`);
  const inhoud = readFileSync(bestand, 'utf8');
  for (const [re, waarom] of VERBODEN) if (re.test(inhoud)) fouten.push(`${naam}: ${bestand.slice(map.length + 1)} ${waarom}`);
  // Tekstvelden voor namen of mailadressen (getallen en keuzerondjes mogen).
  for (const m of inhoud.matchAll(/<input\b[^>]*>/gi)) {
    const tag = m[0];
    const type = (tag.match(/type=["']?([a-z]+)/i) || [, 'text'])[1].toLowerCase();
    if (type === 'email' || (['text', 'search'].includes(type) && /(name|id|placeholder)=["'][^"']*(naam|name|leerling|mail)/i.test(tag))) {
      fouten.push(`${naam}: ${bestand.slice(map.length + 1)} vraagt naam of mailadres`);
    }
  }
  // Lokale scripts die de pagina laadt, ook nakijken.
  if (bestand.endsWith('.html')) {
    for (const m of inhoud.matchAll(/<script[^>]+src=["']([^"']+)["']/gi)) {
      if (!/^(https?:)?\/\//.test(m[1])) scan(join(dirname(bestand), m[1]), naam);
    }
    if (!/<link[^>]+href=["'](\.\.\/)*stijl\.css["']/.test(inhoud)) fouten.push(`${naam}: pagina gebruikt de huisstijl (stijl.css) niet`);
    if (/font-family\s*:\s*(?![\s]|var\(|inherit)/i.test(inhoud)) fouten.push(`${naam}: eigen lettertype; gebruik var(--titel), var(--tekst) of var(--marker)`);
    if (!/http-equiv=["']Content-Security-Policy["'][^>]*default-src 'none'/i.test(inhoud)) fouten.push(`${naam}: pagina mist de Content-Security-Policy (kopieer de meta-tag van zelf/tijdsbesef/index.html)`);
    if (/<script(?![^>]*\bsrc=)[^>]*>/i.test(inhoud)) fouten.push(`${naam}: inline <script>; zet code in een apart .js-bestand (de CSP blokkeert inline scripts)`);
    if (/\son[a-z]+\s*=\s*["']/i.test(inhoud)) fouten.push(`${naam}: inline event-handler (onclick=...); gebruik addEventListener`);
    if (bestand !== join(map, 'mag-dit.html') && !/class=["']kennis["']/.test(inhoud)) fouten.push(`${naam}: pagina mist het kennisblok (Waarom dit werkt / Wat jij blijft beoordelen / Waar het niet werkt)`);
    if (!/Mag dit met leerlingen\?/.test(inhoud)) fouten.push(`${naam}: pagina mist de privacykaart "Mag dit met leerlingen?"`);
    if (!/Bron/i.test(inhoud)) fouten.push(`${naam}: pagina noemt geen bron`);
  }
}

for (const [i, t] of tools.entries()) {
  const naam = t.titel || `tool #${i + 1}`;
  for (const v of VERPLICHT) {
    if (t[v] === undefined || t[v] === '' || (Array.isArray(t[v]) && !t[v].length)) fouten.push(`${naam}: veld '${v}' ontbreekt`);
  }
  if (ids.has(t.id)) fouten.push(`${naam}: id '${t.id}' komt twee keer voor`);
  ids.add(t.id);
  for (const v of ['waarom', 'jijBeoordeelt', 'nietVoor']) {
    if (!t.kennis || !t.kennis[v] || t.kennis[v].length < 30) fouten.push(`${naam}: kennis.${v} ontbreekt of is te kort (waarom het werkt, wat de leerkracht beoordeelt, waar het niet werkt)`);
  }
  if (t.leerlingvenster) {
    const html = existsSync(join(map, t.pagina)) ? readFileSync(join(map, t.pagina), 'utf8') : '';
    if (!/<head>[\s\S]*<script src=["'](\.\.\/)*venster\.js["']>[\s\S]*<\/head>/.test(html)) fouten.push(`${naam}: leerlingvenster vraagt <script src="../venster.js"> in <head>`);
    if (!/id=["']klasbalk["']/.test(html)) fouten.push(`${naam}: leerlingvenster vraagt <div id="klasbalk" class="klasbalk alleen-leerkracht">`);
    for (const k of ['privacykaart', 'kennis-blok', 'hoofdnav']) {
      if (new RegExp(`class=["']${k}(?![^"']*alleen-leerkracht)`).test(html)) fouten.push(`${naam}: .${k} moet ook de klasse alleen-leerkracht hebben (leerlingen zien die niet)`);
    }
  }
  if ((t.taken || []).includes('Evaluatie en feedback') && (!t.aiEvaluatie || t.aiEvaluatie.length < 60)) {
    fouten.push(`${naam}: tool rond evaluatie mist 'aiEvaluatie' (wie beslist, AI-verordening hoog risico bij evaluatie, bias)`);
  }
  if (!['nieuw', 'beter'].includes(t.soort)) fouten.push(`${naam}: 'soort' moet 'nieuw' of 'beter' zijn`);
  if (t.soort === 'beter' && !t.beterDan) fouten.push(`${naam}: zeg in 'beterDan' wat er beter is dan het bestaande`);
  for (const n of t.niveaus || []) if (!NIVEAUS.includes(n)) fouten.push(`${naam}: onbekend niveau '${n}'`);
  for (const v of t.vakken || []) if (!VAKKEN.includes(v)) fouten.push(`${naam}: onbekend vak '${v}' (voeg het toe in data/tools.js)`);
  for (const k of t.taken || []) if (!TAKEN.includes(k)) fouten.push(`${naam}: onbekende taak '${k}'`);
  if (t.didactischeBron && !isHttps(t.didactischeBron)) fouten.push(`${naam}: 'didactischeBron' is geen https-link`);
  if (t.privacy && (!['groen', 'oranje'].includes(t.privacy.kleur) || !t.privacy.uitleg)) {
    fouten.push(`${naam}: privacy moet groen of oranje zijn, met uitleg (rood komt niet op de site)`);
  }
  if (t.gemaakt && (!/^\d{4}-\d{2}-\d{2}$/.test(t.gemaakt) || t.gemaakt > vandaag)) fouten.push(`${naam}: 'gemaakt' moet een datum JJJJ-MM-DD zijn, niet in de toekomst`);
  if (t.pagina) scan(join(map, t.pagina), naam);
  // In de publieke site staan de Reel-scripts niet (werkdocumenten); enkel in de studio-repo nakijken.
  if (t.reel && existsSync(join(map, 'zelf/WEEKTAAK.md')) && !existsSync(join(map, t.reel))) fouten.push(`${naam}: Reel-script ${t.reel} ontbreekt`);
}

// Beelden: enkel lokaal, klein, met bron en licentie in beelden/BRONNEN.md, en SVG zonder code.
const BEELD = /\.(svg|png|jpe?g|webp)$/i;
for (const t of tools) {
  if (!t.pagina) continue;
  const beelden = join(map, dirname(t.pagina), 'beelden');
  if (!existsSync(beelden)) continue;
  const bronnen = existsSync(join(beelden, 'BRONNEN.md')) ? readFileSync(join(beelden, 'BRONNEN.md'), 'utf8') : '';
  if (!bronnen) fouten.push(`${t.titel}: beelden/BRONNEN.md ontbreekt (bron en licentie per beeld)`);
  for (const f of readdirSync(beelden)) {
    if (f === 'BRONNEN.md') continue;
    const pad = join(beelden, f);
    if (!BEELD.test(f)) { fouten.push(`${t.titel}: beelden/${f} is geen svg, png, jpg of webp`); continue; }
    if (statSync(pad).size > 500_000) fouten.push(`${t.titel}: beelden/${f} is groter dan 500 kB`);
    if (!bronnen.includes(f)) fouten.push(`${t.titel}: beelden/${f} staat niet in BRONNEN.md`);
    if (f.endsWith('.svg')) {
      const svg = readFileSync(pad, 'utf8');
      if (/<script|<foreignObject|\son[a-z]+\s*=|(xlink:)?href=["']\s*(https?:|javascript:)/i.test(svg)) fouten.push(`${t.titel}: beelden/${f} bevat code of een externe link`);
    }
  }
}

// Tips & tricks met AI.
{
  const sb = { window: {} };
  const tp = join(map, 'data/tips.js');
  vm.runInNewContext(readFileSync(tp, 'utf8'), sb, { filename: tp });
  const { SOORTEN, tips } = sb.window.TOOLBIB_TIPS;
  const tipIds = new Set();
  for (const t of tips) {
    const naam = `tip '${t.id || t.titel}'`;
    for (const v of ['id', 'titel', 'soort', 'probleem', 'doe', 'valkuil', 'waarom', 'jijBeoordeelt', 'nietVoor', 'privacy', 'bronnen', 'gecheckt']) {
      if (t[v] === undefined || t[v] === '' || (Array.isArray(t[v]) && !t[v].length)) fouten.push(`${naam}: veld '${v}' ontbreekt`);
    }
    if (tipIds.has(t.id)) fouten.push(`${naam}: id komt twee keer voor`);
    tipIds.add(t.id);
    if (!SOORTEN.includes(t.soort)) fouten.push(`${naam}: onbekende soort '${t.soort}'`);
    for (const b of t.bronnen || []) if (!Array.isArray(b) || !b[0] || !isHttps(b[1])) fouten.push(`${naam}: bron moet [naam, https-link] zijn`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(t.gecheckt || '') || t.gecheckt > vandaag) fouten.push(`${naam}: 'gecheckt' moet JJJJ-MM-DD zijn, niet in de toekomst`);
  }
}

// Ideeën & infographics.
{
  const sb = { window: {} };
  const ip = join(map, 'data/ideeen.js');
  vm.runInNewContext(readFileSync(ip, 'utf8'), sb, { filename: ip });
  const { SOORTEN, CONTEXTEN, ideeen } = sb.window.TOOLBIB_IDEEEN;
  const bronMd = existsSync(join(map, 'ideeen/beelden/BRONNEN.md')) ? readFileSync(join(map, 'ideeen/beelden/BRONNEN.md'), 'utf8') : '';
  const ids = new Set();
  for (const t of ideeen) {
    const naam = `idee '${t.id || t.titel}'`;
    for (const v of ['id', 'titel', 'soort', 'context', 'bevinding', 'idee', 'waarom', 'jijBeoordeelt', 'nietVoor', 'bronnen', 'gecheckt']) {
      if (t[v] === undefined || t[v] === '' || (Array.isArray(t[v]) && !t[v].length)) fouten.push(`${naam}: veld '${v}' ontbreekt`);
    }
    if (ids.has(t.id)) fouten.push(`${naam}: id komt twee keer voor`);
    ids.add(t.id);
    if (!SOORTEN.includes(t.soort)) fouten.push(`${naam}: onbekende soort '${t.soort}'`);
    if (!CONTEXTEN.includes(t.context)) fouten.push(`${naam}: onbekende context '${t.context}'`);
    if (t.soort === 'Infographic' && !t.beeld) fouten.push(`${naam}: een infographic heeft een beeld nodig`);
    if (t.beeld) {
      if (!t.beeld.startsWith('ideeen/beelden/') || !existsSync(join(map, t.beeld))) fouten.push(`${naam}: beeld moet lokaal in ideeen/beelden/ staan`);
      else if (!bronMd.includes(t.beeld.split('/').pop())) fouten.push(`${naam}: beeld staat niet in ideeen/beelden/BRONNEN.md`);
      if (!t.beeldAlt) fouten.push(`${naam}: beeldAlt (alt-tekst) ontbreekt`);
    }
    for (const b of t.bronnen || []) if (!Array.isArray(b) || !b[0] || !isHttps(b[1])) fouten.push(`${naam}: bron moet [naam, https-link] zijn`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(t.gecheckt || '') || t.gecheckt > vandaag) fouten.push(`${naam}: 'gecheckt' moet JJJJ-MM-DD zijn, niet in de toekomst`);
  }
}

// Elke pagina van de site: CSP en geen inline scripts.
for (const pagina of readdirSync(map).filter((f) => f.endsWith('.html'))) {
  const inhoud = readFileSync(join(map, pagina), 'utf8');
  if (!/http-equiv=["']Content-Security-Policy["'][^>]*default-src 'none'/i.test(inhoud)) fouten.push(`${pagina}: Content-Security-Policy ontbreekt`);
  if (/<script(?![^>]*\bsrc=)[^>]*>/i.test(inhoud)) fouten.push(`${pagina}: inline <script>`);
  if (/<script[^>]+src=["']?(https?:)?\/\//i.test(inhoud)) fouten.push(`${pagina}: extern script`);
}

// Het luikje zelf: contact enkel via mailto, nooit een formulier.
scan(join(map, 'verken.js'), 'luikje');

// Complexere builds: zelfde regels als de tools.
{
  const sb = { window: {} };
  const bp = join(map, 'data/builds.js');
  vm.runInNewContext(readFileSync(bp, 'utf8'), sb, { filename: bp });
  const bIds = new Set();
  for (const b of sb.window.TOOLBIB_BUILDS.builds) {
    const naam = `build '${b.id || b.titel}'`;
    for (const v of ['id', 'titel', 'pagina', 'probleem', 'watDoetHet', 'voorWie', 'handleiding', 'bronnen', 'privacy', 'status', 'gemaakt']) {
      if (b[v] === undefined || b[v] === '' || (Array.isArray(b[v]) && !b[v].length)) fouten.push(`${naam}: veld '${v}' ontbreekt`);
    }
    if (bIds.has(b.id)) fouten.push(`${naam}: id komt twee keer voor`);
    bIds.add(b.id);
    if (!b.pagina || !b.pagina.startsWith('builds/')) fouten.push(`${naam}: pagina hoort in builds/`);
    else {
      scan(join(map, b.pagina), naam);
      const html = existsSync(join(map, b.pagina)) ? readFileSync(join(map, b.pagina), 'utf8') : '';
      if (!/id=["']handleiding["']/.test(html)) fouten.push(`${naam}: handleiding "zo doe ik het" (id="handleiding") ontbreekt`);
    }
    if (!b.privacy || !['groen', 'oranje'].includes(b.privacy.kleur) || !b.privacy.uitleg) fouten.push(`${naam}: privacy moet groen of oranje zijn, met uitleg`);
    for (const x of b.bronnen || []) if (!Array.isArray(x) || !x[0] || !isHttps(x[1])) fouten.push(`${naam}: bron moet [naam, https-link] zijn`);
  }
  scan(join(map, 'builds.js'), 'builds');
}

if (fouten.length) {
  for (const f of fouten) console.error(`fout: ${f}`);
  console.error(`\n${fouten.length} fout(en) in ${tools.length} zelfgemaakte tools.`);
  process.exit(1);
}
console.log(`OK: ${tools.length} zelfgemaakte tools en de tips: privacy, bronnen en CSP in orde.`);
