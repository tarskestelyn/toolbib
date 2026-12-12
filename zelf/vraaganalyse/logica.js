// "Vraaganalyse": inlezen, anonimiseren en rekenen. Geen DOM, testbaar met node.
// Alles gebeurt in het geheugen van de browser. Er wordt niets bewaard of verstuurd.
// Herkomst van elke drempel staat in DREMPELS (onderzoek / richting / aanname).
(function (root) {
  'use strict';

  // ---------- Drempels, elk met herkomst ----------
  const DREMPELS = {
    makkelijk: { waarde: 0.85, herkomst: 'richting', bron: 'University of Washington (ScorePak): makkelijk vanaf 85 % juist.' },
    moeilijk: { waarde: 0.5, herkomst: 'richting', bron: 'University of Washington (ScorePak): moeilijk tot 50 % juist.' },
    samenhangGoed: { waarde: 0.3, herkomst: 'richting', bron: 'University of Washington (ScorePak): goed boven 0,30.' },
    samenhangZwak: { waarde: 0.1, herkomst: 'richting', bron: 'University of Washington (ScorePak): zwak onder 0,10.' },
    groepDeel: { waarde: 0.27, herkomst: 'onderzoek', bron: 'Kelley (1939): vergelijk de bovenste en onderste 27 %.' },
    kleineGroep: { waarde: 20, herkomst: 'aanname', bron: 'Onder 20 leerlingen per versie zijn de cijfers wankel. Eigen keuze.' },
    versieVerschil: { waarde: 0.1, herkomst: 'aanname', bron: 'Vanaf 10 procentpunt verschil per deel: bekijken. Eigen keuze.' },
    afschermen: { waarde: 3, herkomst: 'aanname', bron: 'Aantallen onder 3 tonen als "<3", zodat één leerling niet opvalt. Eigen keuze.' },
  };

  // ---------- CSV ----------
  function raadScheiding(tekst) {
    const eerste = [];
    let inQ = false;
    for (let i = 0; i < tekst.length; i++) {
      const c = tekst[i];
      if (c === '"') inQ = !inQ;
      else if (!inQ && (c === '\n' || c === '\r')) break;
      else if (!inQ) eerste.push(c);
    }
    const tel = (t) => eerste.filter((c) => c === t).length;
    const kand = [[',', tel(',')], [';', tel(';')], ['\t', tel('\t')]].sort((a, b) => b[1] - a[1]);
    return kand[0][1] > 0 ? kand[0][0] : ',';
  }

  function leesCsv(tekst) {
    if (tekst.charCodeAt(0) === 0xfeff) tekst = tekst.slice(1);
    const sep = raadScheiding(tekst);
    const rijen = [];
    let rij = [], veld = '', inQ = false;
    for (let i = 0; i < tekst.length; i++) {
      const c = tekst[i];
      if (inQ) {
        if (c === '"') {
          if (tekst[i + 1] === '"') { veld += '"'; i++; } else inQ = false;
        } else veld += c;
      } else if (c === '"') inQ = true;
      else if (c === sep) { rij.push(veld); veld = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && tekst[i + 1] === '\n') i++;
        rij.push(veld); veld = '';
        rijen.push(rij); rij = [];
      } else veld += c;
    }
    if (veld !== '' || rij.length) { rij.push(veld); rijen.push(rij); }
    const nietLeeg = rijen.filter((r) => r.some((v) => v.trim() !== ''));
    if (!nietLeeg.length) return { koppen: [], rijen: [] };
    const koppen = nietLeeg[0].map((k) => k.trim());
    return { koppen, rijen: nietLeeg.slice(1).map((r) => koppen.map((_, j) => (r[j] === undefined ? '' : r[j].trim()))) };
  }


  // ---------- Excel (.xlsx van Microsoft Forms) ----------
  // Een .xlsx is een zip met XML. We pakken enkel het eerste werkblad uit, met de ingebouwde
  // DecompressionStream van de browser. Geen bibliotheek, niets van buiten.
  async function inflate(bytes) {
    const ds = new root.DecompressionStream('deflate-raw');
    const stroom = new root.Blob([bytes]).stream().pipeThrough(ds);
    return new Uint8Array(await new root.Response(stroom).arrayBuffer());
  }

  async function leesZip(buffer) {
    const b = new Uint8Array(buffer);
    const dv = new DataView(buffer);
    let eocd = -1;
    for (let i = b.length - 22; i >= Math.max(0, b.length - 66000); i--) {
      if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) throw new Error('Dit lijkt geen Excel-bestand (.xlsx).');
    const aantal = dv.getUint16(eocd + 10, true);
    let p = dv.getUint32(eocd + 16, true);
    const td = new TextDecoder();
    const bestanden = {};
    for (let k = 0; k < aantal; k++) {
      if (dv.getUint32(p, true) !== 0x02014b50) break;
      const methode = dv.getUint16(p + 10, true);
      const grootte = dv.getUint32(p + 20, true);
      const nl = dv.getUint16(p + 28, true), el = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true);
      const lokaal = dv.getUint32(p + 42, true);
      const naam = td.decode(b.subarray(p + 46, p + 46 + nl));
      bestanden[naam] = { methode, grootte, lokaal };
      p += 46 + nl + el + cl;
    }
    return {
      namen: Object.keys(bestanden),
      async tekst(naam) {
        const f = bestanden[naam];
        if (!f) return null;
        const start = f.lokaal + 30 + dv.getUint16(f.lokaal + 26, true) + dv.getUint16(f.lokaal + 28, true);
        const ruw = b.subarray(start, start + f.grootte);
        const data = f.methode === 0 ? ruw : await inflate(ruw);
        return td.decode(data);
      },
    };
  }

  function kolomNr(ref) {
    const letters = ref.replace(/[0-9]/g, '');
    let n = 0;
    for (const c of letters) n = n * 26 + (c.charCodeAt(0) - 64);
    return n - 1;
  }

  function xmlTekst(s) {
    return s.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d))).replace(/&amp;/g, '&');
  }

  async function leesXlsx(buffer) {
    const zip = await leesZip(buffer);
    const gedeeld = [];
    const ss = await zip.tekst('xl/sharedStrings.xml');
    if (ss) for (const m of ss.matchAll(/<si>([\s\S]*?)<\/si>/g)) {
      gedeeld.push([...m[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((t) => xmlTekst(t[1])).join(''));
    }
    const blad = zip.namen.filter((n) => /^xl\/worksheets\/sheet\d+\.xml$/.test(n)).sort()[0];
    if (!blad) throw new Error('Geen werkblad gevonden in dit Excel-bestand.');
    const xml = await zip.tekst(blad);
    const rijen = [];
    for (const rm of xml.matchAll(/<row\b[^>]*>([\s\S]*?)<\/row>/g)) {
      const rij = [];
      for (const cm of rm[1].matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
        const attr = cm[1], inhoud = cm[2] || '';
        const ref = (attr.match(/\br="([A-Z]+\d+)"/) || [])[1];
        const type = (attr.match(/\bt="(\w+)"/) || [])[1];
        let waarde = '';
        if (type === 'inlineStr') waarde = [...inhoud.matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((t) => xmlTekst(t[1])).join('');
        else {
          const v = (inhoud.match(/<v>([\s\S]*?)<\/v>/) || [])[1];
          if (v !== undefined) waarde = type === 's' ? (gedeeld[Number(v)] || '') : xmlTekst(v);
        }
        const kol = ref ? kolomNr(ref) : rij.length;
        while (rij.length < kol) rij.push('');
        rij[kol] = waarde;
      }
      rijen.push(rij);
    }
    const nietLeeg = rijen.filter((r) => r.some((v) => String(v).trim() !== ''));
    if (!nietLeeg.length) return { koppen: [], rijen: [] };
    const koppen = nietLeeg[0].map((k) => String(k).trim());
    return { koppen, rijen: nietLeeg.slice(1).map((r) => koppen.map((_, j) => (r[j] === undefined ? '' : String(r[j]).trim()))) };
  }

  // ---------- Kolommen herkennen ----------
  const KORT = 45; // herkenning op naam enkel bij korte kolomkoppen; vragen zijn meestal langer
  const IDENTITEIT = [
    /^(volledige\s+)?(naam|voornaam|achternaam|familienaam|name|full name|first name|last name|surname)\b/i,
    /e-?mail|mailadres/i,
    /^(id|respondent|responder|gebruiker|gebruikersnaam|user(name)?|login)\b/i,
    /^(tijd waarop|tijdstempel|timestamp|begintijd|starttijd|start time|tijd van voltooien|eindtijd|voltooiingstijd|completion time|laatst gewijzigd|last modified|grade posted|tijdstip|datum|date)\b/i,
    /^(klas|class|groep|klasnummer|nummer|nr\.?|stamboeknummer|stamboek|leerlingnummer|studentnummer|student ?id|volgnummer)\b/i,
  ];
  const SCORE = /^(score|totaalscore|totale score|total score|total points|totaal aantal punten|totaal punten|punten totaal|totaal)$/i;
  const FEEDBACK_ALG = /^(quiz feedback|feedback over (de )?(test|quiz)|feedback)$/i;
  const PUNTEN_VRAAG = /^(points|punten)\s*[-–:]\s*(.+)$/i;
  const FEEDBACK_VRAAG = /^feedback\s*[-–:]\s*(.+)$/i;
  const VERSIE = /^(welke\s+)?(versie|version|reeks|toetsversie)\b[^?]{0,25}\??$/i;

  function isIdentiteit(kop) {
    const k = kop.trim();
    if (!k) return true; // naamloze kolom: liever weg
    if (/e-?mail|mailadres/i.test(k) && k.length <= KORT) return true;
    return k.length <= KORT && IDENTITEIT.some((re) => re.test(k));
  }

  function isOpen(waarden) {
    const gevuld = waarden.filter((v) => v !== '');
    if (!gevuld.length) return true;
    const uniek = new Set(gevuld).size;
    const lengte = gevuld.reduce((s, v) => s + v.length, 0) / gevuld.length;
    // Lange keuzeteksten bij meerkeuze blijven: die hebben maar een handvol verschillende waarden.
    return (lengte > 60 && uniek > 6) || (uniek > 10 && uniek > gevuld.length * 0.5);
  }

  function getal(v) {
    if (v === undefined || v === null) return NaN;
    const s = String(v).trim().replace(',', '.');
    return s === '' ? NaN : Number(s);
  }

  // Leest "7 / 10" of "7,00 / 10".
  function leesScore(v) {
    const m = String(v || '').match(/^\s*([\d.,]+)\s*\/\s*([\d.,]+)\s*$/);
    return m ? { behaald: getal(m[1]), max: getal(m[2]) } : null;
  }

  // Willekeurig door elkaar (Fisher-Yates). Met crypto als die er is.
  function schud(lijst, rnd) {
    const a = lijst.slice();
    const kans = rnd || ((n) => {
      if (root.crypto && root.crypto.getRandomValues) {
        const b = new Uint32Array(1);
        root.crypto.getRandomValues(b);
        return b[0] % n;
      }
      return Math.floor(Math.random() * n);
    });
    for (let i = a.length - 1; i > 0; i--) {
      const j = kans(i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // De kern van de privacy: van een ruwe tabel naar een anonieme set.
  // Wat terugkomt bevat GEEN naam, mail, ID, tijdstip, klas of open antwoord, en de rijvolgorde is willekeurig.
  // De ruwe tabel gaat niet mee terug; de oproeper gooit ze weg.
  function anonimiseer(tabel, opties) {
    const o = opties || {};
    const { koppen, rijen } = tabel;
    const weg = { identiteit: [], open: [], feedback: [], score: [] };
    const vragen = [];
    const punten = {};
    let versieKol = -1;
    let scoreKol = -1;

    koppen.forEach((kop, j) => {
      const pv = kop.match(PUNTEN_VRAAG);
      if (pv) { punten[pv[2].trim()] = j; return; }
      if (FEEDBACK_VRAAG.test(kop) || FEEDBACK_ALG.test(kop)) { weg.feedback.push(kop); return; }
      if (SCORE.test(kop)) { scoreKol = j; weg.score.push(kop); return; }
      if (VERSIE.test(kop)) { versieKol = j; return; }
      if (isIdentiteit(kop)) { weg.identiteit.push(kop || '(kolom zonder naam)'); return; }
      const waarden = rijen.map((r) => r[j]);
      if (isOpen(waarden)) { weg.open.push(kop); return; }
      vragen.push({ kop, j });
    });

    // Punten per vraag (Microsoft Forms) aan de vraag koppelen.
    for (const v of vragen) if (punten[v.kop] !== undefined) v.puntenKol = punten[v.kop];

    // Enkel wat we nodig hebben per rij, en meteen door elkaar.
    const anoniem = schud(rijen.map((r) => ({
      versie: versieKol >= 0 ? r[versieKol] : '',
      antwoorden: vragen.map((v) => r[v.j]),
      punten: vragen.map((v) => (v.puntenKol !== undefined ? getal(r[v.puntenKol]) : NaN)),
      score: scoreKol >= 0 ? leesScore(r[scoreKol]) : null,
    })), o.rnd);

    return {
      vragen: vragen.map((v) => ({ kop: v.kop, metPunten: v.puntenKol !== undefined, deel: raadDeel(v.kop) })),
      rijen: anoniem,
      weg,
      heeftVersieKolom: versieKol >= 0,
    };
  }

  // Deel uit de kolomkop: "[Kaart] ..." of "Kaart: ..." (kort). Anders leeg.
  function raadDeel(kop) {
    const m = kop.match(/^\s*\[([^\]]{1,30})\]/) || kop.match(/^\s*(?:\d+[.)]\s*)?([A-Za-zÀ-ÿ' /]{2,30}):\s/);
    return m ? m[1].trim() : '';
  }

  // Splits op de versiekolom als die er is.
  function splitsVersies(set) {
    if (!set.heeftVersieKolom) return [{ naam: 'A', set }];
    const namen = [...new Set(set.rijen.map((r) => r.versie || '?'))].sort();
    return namen.map((naam) => ({ naam, set: { ...set, rijen: set.rijen.filter((r) => (r.versie || '?') === naam) } }));
  }

  // Sleutel voorstellen. Volgorde: punten per vraag > inzending met alle punten > niets.
  function stelSleutelVoor(set) {
    const sleutel = set.vragen.map(() => null);
    let herkomst = 'geen';
    if (set.vragen.some((v) => v.metPunten)) {
      herkomst = 'punten';
      set.vragen.forEach((v, i) => {
        if (!v.metPunten) return;
        // Het antwoord dat alle punten kreeg, enkel om de antwoordverdeling te tonen.
        const p = set.rijen.map((r) => r.punten[i]).filter((x) => !Number.isNaN(x));
        const max = p.length ? Math.max(...p) : NaN;
        const vol = new Set(set.rijen.filter((r) => r.punten[i] === max && max > 0).map((r) => r.antwoorden[i]));
        sleutel[i] = vol.size === 1 ? { soort: 'punten', antwoord: [...vol][0] } : { soort: 'punten' };
      });
    }
    const vol = set.rijen.find((r) => r.score && r.score.max > 0 && r.score.behaald === r.score.max);
    if (vol) {
      set.vragen.forEach((v, i) => { if (!sleutel[i] && vol.antwoorden[i] !== '') sleutel[i] = { soort: 'antwoord', antwoord: vol.antwoorden[i] }; });
      if (herkomst === 'geen') herkomst = 'volle-score';
    }
    return { sleutel, herkomst };
  }

  function opties(set, i) {
    const tel = new Map();
    for (const r of set.rijen) {
      const a = r.antwoorden[i];
      if (a === '') continue;
      tel.set(a, (tel.get(a) || 0) + 1);
    }
    return [...tel.keys()].sort((a, b) => a.localeCompare(b, 'nl'));
  }

  // 1 = juist, 0 = fout, null = niet te scoren.
  function juist(set, sleutel, r, i) {
    const s = sleutel[i];
    if (!s) return null;
    if (s.soort === 'punten') {
      const max = set._maxPunten[i];
      const p = r.punten[i];
      if (!(max > 0) || Number.isNaN(p)) return Number.isNaN(p) ? 0 : null;
      return p >= max ? 1 : 0;
    }
    return r.antwoorden[i] === s.antwoord ? 1 : 0;
  }

  function pearson(x, y) {
    const n = x.length;
    if (n < 3) return NaN;
    const mx = x.reduce((a, b) => a + b, 0) / n;
    const my = y.reduce((a, b) => a + b, 0) / n;
    let sxy = 0, sxx = 0, syy = 0;
    for (let k = 0; k < n; k++) {
      sxy += (x[k] - mx) * (y[k] - my);
      sxx += (x[k] - mx) ** 2;
      syy += (y[k] - my) ** 2;
    }
    return sxx === 0 || syy === 0 ? NaN : sxy / Math.sqrt(sxx * syy);
  }

  // Gewicht per leerling in de sterke (richting 1) of zwakke (richting -1) groep van grootte g.
  function groepGewichten(scores, g, richting) {
    const w = scores.map(() => 0);
    const gesorteerd = scores.map((x) => x * richting).sort((a, b) => b - a);
    const grens = gesorteerd[g - 1];
    const boven = scores.filter((x) => x * richting > grens).length;
    const gelijk = scores.filter((x) => x * richting === grens).length;
    scores.forEach((x, k) => {
      if (x * richting > grens) w[k] = 1;
      else if (x * richting === grens) w[k] = (g - boven) / gelijk;
    });
    return w;
  }

  // De analyse van één versie.
  function analyseer(set, sleutel, delen) {
    set._maxPunten = set.vragen.map((v, i) => {
      if (!v.metPunten) return NaN;
      const p = set.rijen.map((r) => r.punten[i]).filter((x) => !Number.isNaN(x));
      return p.length ? Math.max(...p) : NaN;
    });
    const telt = set.vragen.map((_, i) => !!sleutel[i]);
    const matrix = set.rijen.map((r) => set.vragen.map((_, i) => (telt[i] ? juist(set, sleutel, r, i) : null)));
    const totaal = matrix.map((rij) => rij.reduce((s, v) => s + (v || 0), 0));
    const aantalTelt = telt.filter(Boolean).length;
    const n = set.rijen.length;

    const vragen = set.vragen.map((v, i) => {
      const deel = (delen && delen[i]) || v.deel || 'Zonder deel';
      if (!telt[i]) return { i, kop: v.kop, deel, telt: false };
      const xi = matrix.map((rij) => rij[i] || 0);
      const rest = totaal.map((t, k) => t - xi[k]);
      const p = n ? xi.reduce((a, b) => a + b, 0) / n : NaN;
      const r = pearson(xi, rest);
      // Sterke en zwakke groep op de rest van de toets (Kelley, 27 %).
      // Wie gelijk staat op de grens telt voor een deel mee: zo hangt de uitkomst niet af van de rijvolgorde.
      const g = Math.max(1, Math.round(n * DREMPELS.groepDeel.waarde));
      const sterk = groepGewichten(rest, g, 1);
      const zwak = groepGewichten(rest, g, -1);
      const aandeel = (w) => w.reduce((s, x, k) => s + x * xi[k], 0) / g;
      // Antwoordverdeling per optie (enkel bij een sleutel met antwoord).
      const verdeling = [];
      if (sleutel[i].antwoord !== undefined) {
        for (const opt of opties(set, i)) {
          const kiest = (w) => w.reduce((s, x, k) => s + (set.rijen[k].antwoorden[i] === opt ? x : 0), 0) / g;
          verdeling.push({
            optie: opt,
            juist: opt === sleutel[i].antwoord,
            aantal: set.rijen.filter((rr) => rr.antwoorden[i] === opt).length,
            sterk: kiest(sterk),
            zwak: kiest(zwak),
          });
        }
      }
      const res = { i, kop: v.kop, deel, telt: true, p, r, sterk: aandeel(sterk), zwak: aandeel(zwak), groep: g, verdeling };
      res.signalen = signalen(res, n);
      return res;
    });

    return {
      n,
      aantalVragen: aantalTelt,
      gemiddelde: n && aantalTelt ? totaal.reduce((a, b) => a + b, 0) / (n * aantalTelt) : NaN,
      vragen,
      klein: n < DREMPELS.kleineGroep.waarde,
    };
  }

  // Signalen in woorden. Nooit enkel een kleur.
  function signalen(v, n) {
    const s = [];
    const lokker = v.verdeling.find((o) => !o.juist && o.sterk > v.sterk && o.sterk >= 0.2);
    if ((v.r < 0) || lokker) {
      s.push({
        soort: 'sleutel',
        tekst: lokker
          ? `Sleutel nakijken: de sterke groep koos vaker "${lokker.optie}" dan het antwoord in je sleutel.`
          : 'Sleutel nakijken: de zwakke groep deed het beter dan de sterke.',
      });
    }
    if (v.p >= DREMPELS.makkelijk.waarde) s.push({ soort: 'makkelijk', tekst: 'Bijna iedereen had dit juist.' });
    else if (v.p <= DREMPELS.moeilijk.waarde) s.push({ soort: 'moeilijk', tekst: 'De helft of minder had dit juist.' });
    if (!(v.r < 0) && !lokker && v.r < DREMPELS.samenhangZwak.waarde && v.p < DREMPELS.makkelijk.waarde) {
      s.push({ soort: 'zwak', tekst: 'Maakt weinig verschil tussen sterke en zwakke leerlingen.' });
    }
    if (!s.length) s.push({ soort: 'ok', tekst: 'Geen opvallend signaal.' });
    if (n < DREMPELS.kleineGroep.waarde) s.push({ soort: 'klein', tekst: `Kleine groep (${n}): lees dit als een vermoeden.` });
    return s;
  }

  // Versies per deel naast elkaar.
  function vergelijkDelen(analyses) {
    const delen = [];
    for (const a of analyses) for (const v of a.resultaat.vragen) if (v.telt && !delen.includes(v.deel)) delen.push(v.deel);
    return delen.map((deel) => {
      const perVersie = analyses.map((a) => {
        const vs = a.resultaat.vragen.filter((v) => v.telt && v.deel === deel);
        return { versie: a.naam, aantal: vs.length, p: vs.length ? vs.reduce((s, v) => s + v.p, 0) / vs.length : NaN };
      });
      const ps = perVersie.map((x) => x.p).filter((x) => !Number.isNaN(x));
      const verschil = ps.length >= 2 ? Math.max(...ps) - Math.min(...ps) : NaN;
      return { deel, perVersie, verschil, opvallend: verschil >= DREMPELS.versieVerschil.waarde };
    });
  }

  // Aantal tonen, afgeschermd onder de drempel.
  function toonAantal(n) {
    return n > 0 && n < DREMPELS.afschermen.waarde ? `<${DREMPELS.afschermen.waarde}` : String(n);
  }

  function procent(x) {
    return Number.isNaN(x) ? '–' : `${Math.round(x * 100)} %`;
  }

  // ---------- Demo met verzonnen gegevens ----------
  // Een eenvoudig model: elke verzonnen leerling heeft een "sterkte", elke vraag een moeilijkheid.
  // Versie B heeft meer niet-ware stellingen (die vragen een verbetering, dus moeilijker), zoals in Tars' klas.
  // In versie A staat bij "Kaart 2" bewust een foute sleutel in het formulier.
  function demoRnd(zaad) {
    let s = zaad >>> 0;
    return () => {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function normaal(rnd) {
    const u = Math.max(1e-9, rnd());
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rnd());
  }

  const DEMO_VRAGEN = {
    A: [
      ['[Waar of niet waar] De eerste spoorlijn op het Europese vasteland liep van Brussel naar Mechelen.', 'Waar', ['Waar', 'Niet waar'], -1.2],
      ['[Waar of niet waar] Gent werd in de 19de eeuw een centrum van de katoennijverheid.', 'Waar', ['Waar', 'Niet waar'], -1.0],
      ['[Waar of niet waar] De industriële revolutie begon in Groot-Brittannië.', 'Waar', ['Waar', 'Niet waar'], -1.4],
      ['[Waar of niet waar] James Watt vond de allereerste stoommachine uit.', 'Niet waar', ['Waar', 'Niet waar'], 0.4],
      ['[Kaart] Kaart 1: welke letter duidt het Ruhrgebied aan?', 'B', ['A', 'B', 'C', 'D'], -0.3],
      ['[Kaart] Kaart 2: welke letter duidt het Borinage aan?', 'C', ['A', 'B', 'C', 'D'], 0.2, 'B'],
      ['[Begrippen] Welke omschrijving past bij "proletariaat"?', 'A', ['A', 'B', 'C', 'D'], -0.2],
      ['[Begrippen] Welke omschrijving past bij "huisnijverheid"?', 'D', ['A', 'B', 'C', 'D'], 0.1],
      ['[Begrippen] Welke omschrijving past bij "vakbond"?', 'B', ['A', 'B', 'C', 'D'], -0.6],
      ['[Bronnen] Bron 1: wie maakte deze bron?', 'C', ['A', 'B', 'C', 'D'], 0.3],
      ['[Bronnen] Bron 2: wanneer is deze bron gemaakt?', 'A', ['A', 'B', 'C', 'D'], 0.0],
      ['[Bronnen] Bron 3: welk doel had de maker?', 'D', ['A', 'B', 'C', 'D'], 0.6],
    ],
    B: [
      ['[Waar of niet waar] De eerste spoorlijn op het Europese vasteland liep van Antwerpen naar Gent.', 'Niet waar', ['Waar', 'Niet waar'], 0.9],
      ['[Waar of niet waar] Lieven Bauwens smokkelde een spinmachine naar Gent.', 'Waar', ['Waar', 'Niet waar'], -1.0],
      ['[Waar of niet waar] De industriële revolutie begon in Frankrijk.', 'Niet waar', ['Waar', 'Niet waar'], 0.8],
      ['[Waar of niet waar] James Watt vond de allereerste stoommachine uit.', 'Niet waar', ['Waar', 'Niet waar'], 0.4],
      ['[Kaart] Kaart 1: welke letter duidt het Ruhrgebied aan?', 'A', ['A', 'B', 'C', 'D'], -0.3],
      ['[Kaart] Kaart 2: welke letter duidt het Borinage aan?', 'D', ['A', 'B', 'C', 'D'], 0.2],
      ['[Begrippen] Welke omschrijving past bij "proletariaat"?', 'C', ['A', 'B', 'C', 'D'], -0.2],
      ['[Begrippen] Welke omschrijving past bij "huisnijverheid"?', 'A', ['A', 'B', 'C', 'D'], 0.1],
      ['[Begrippen] Welke omschrijving past bij "vakbond"?', 'D', ['A', 'B', 'C', 'D'], -0.6],
      ['[Bronnen] Bron 1: wie maakte deze bron?', 'B', ['A', 'B', 'C', 'D'], 0.3],
      ['[Bronnen] Bron 2: wanneer is deze bron gemaakt?', 'C', ['A', 'B', 'C', 'D'], 0.0],
      ['[Bronnen] Bron 3: welk doel had de maker?', 'A', ['A', 'B', 'C', 'D'], 0.6],
    ],
  };

  function csvVeld(v) {
    return /[",\n;]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
  }

  // Maakt een CSV zoals Google Forms ze exporteert, met verzonnen testleerlingen.
  function demoCsv(versie, aantal, zaad) {
    const rnd = demoRnd(zaad);
    const vragen = DEMO_VRAGEN[versie];
    const koppen = ['Tijdstempel', 'E-mailadres', 'Score', 'Naam', 'Klas', ...vragen.map((v) => v[0]), 'Wat vond je het moeilijkst aan deze toets?'];
    const regels = [koppen.map(csvVeld).join(',')];
    const begin = versie === 'A' ? 1 : 41;
    for (let k = 0; k < aantal; k++) {
      const sterkte = normaal(rnd);
      const nr = String(begin + k).padStart(2, '0');
      const antwoorden = vragen.map(([, sleutel, opts, moeilijk, echt]) => {
        const goed = echt || sleutel; // bij een foute sleutel kennen sterke leerlingen het echte antwoord
        const kans = 1 / (1 + Math.exp(-1.6 * (sterkte - moeilijk)));
        if (rnd() < kans) return goed;
        const fout = opts.filter((o) => o !== goed);
        // Een foute sleutel is vaak een aantrekkelijk fout antwoord voor wie twijfelt.
        if (echt && rnd() < 0.6) return sleutel;
        return fout[Math.floor(rnd() * fout.length)];
      });
      const score = antwoorden.filter((a, i) => a === vragen[i][1]).length;
      const uur = String(8 + Math.floor(k / 6)).padStart(2, '0');
      const min = String((k * 7) % 60).padStart(2, '0');
      const rij = [
        `14/12/2026 ${uur}:${min}:00`,
        `testleerling${nr}@voorbeeld.invalid`,
        `${score} / ${vragen.length}`,
        `Testleerling ${nr}`,
        'Verzonnen klas',
        ...antwoorden,
        ['Ik had te weinig tijd.', 'De kaartvragen, want ik twijfelde tussen twee letters.', 'Niets.', 'De waar of niet waar met verbetering.'][Math.floor(rnd() * 4)] + ` (testleerling ${nr})`,
      ];
      regels.push(rij.map(csvVeld).join(','));
    }
    return regels.join('\r\n');
  }

  // De sleutel zoals hij in het demo-formulier stond (met de foute sleutel bij Kaart 2 van versie A).
  function demoSleutel(versie) {
    return DEMO_VRAGEN[versie].map(([, s]) => ({ soort: 'antwoord', antwoord: s }));
  }

  const api = {
    DREMPELS, leesCsv, leesXlsx, raadScheiding, isIdentiteit, isOpen, leesScore, anonimiseer, raadDeel, splitsVersies,
    stelSleutelVoor, opties, analyseer, vergelijkDelen, toonAantal, procent, schud, demoCsv, demoSleutel, pearson,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Vraaganalyse = api;
})(typeof window !== 'undefined' ? window : globalThis);
