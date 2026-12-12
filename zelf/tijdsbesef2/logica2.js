// "Hoe ver is lang geleden? 2": extra rekenwerk bovenop ../tijdsbesef/logica.js, los van de pagina zodat het getest kan worden.
// Nieuw in versie 2: uitleg na elke schatting, vergelijking van twee rondes, kaarten en hulpmarkeringen voor het touw.
// Rekenkeuzes (aannames, geen onderzoek): 25 jaar per generatie, 1 millimeter per jaar.
(function (root) {
  'use strict';
  const T = root.Tijdsbesef || (typeof require !== 'undefined' ? require('../tijdsbesef/logica.js') : null);
  const nl = (n) => n.toLocaleString('nl-BE');
  // "v.C." eindigt al op een punt: geen dubbele punt aan het einde van een zin.
  const jt = (jaar, ca) => T.jaarTekst(jaar, ca).replace(/\.$/, '');

  /** Lengte in mm als leesbare tekst: "6 cm", "2,6 m". */
  function lengteTekst(mm) {
    if (mm < 10) return `${nl(Math.round(mm * 10) / 10)} mm`;
    if (mm < 1000) return `${nl(Math.round(mm / 10))} cm`;
    return `${nl(Math.round(mm / 100) / 10)} m`;
  }

  /** De uitleg na een schatting: een lijstje korte zinnen. `lijst` = de gebeurtenissen van deze les. */
  function uitleg(gok, g, nu, lijst) {
    const r = T.beoordeelSchatting(gok, g.jaar);
    const zinnen = [];
    zinnen.push(r.richting === 'precies'
      ? `Je schatting klopt: ${jt(g.jaar, g.ca)}.`
      : `Je schatte ${jt(gok, false)}. Het was ${jt(g.jaar, g.ca)}. Dat is ${nl(r.fout)} jaar ${r.richting}.`);
    const sindsNu = T.afstand(g.jaar, nu);
    zinnen.push(`Van toen tot nu is het ${nl(sindsNu)} jaar. Dat zijn ongeveer ${nl(Math.round(sindsNu / 25))} generaties van 25 jaar. Met 1 millimeter per jaar is dat een lijn van ${lengteTekst(sindsNu)}.`);
    const anderen = (lijst || []).filter((x) => x.id !== g.id);
    if (anderen.length) {
      const dichtst = anderen.reduce((b, x) => (T.afstand(x.jaar, g.jaar) < T.afstand(b.jaar, g.jaar) ? x : b));
      const d = T.afstand(dichtst.jaar, g.jaar);
      const voor = T.as(dichtst.jaar) < T.as(g.jaar);
      zinnen.push(`Het dichtstbijzijnde andere moment in deze reeks is ${dichtst.kort}: ${nl(d)} jaar ${voor ? 'eerder' : 'later'}.`);
    }
    if (g.jaar < 0) zinnen.push('Bij jaren voor Christus tel je achteruit: 2560 v.C. is ouder dan 30 v.C.');
    return { zinnen, fout: r.fout, richting: r.richting, oordeel: r.oordeel };
  }

  /** Eén regel bij de herhaalronde: wat was je eerste gok en hoe doe je het nu. */
  function herhaalUitleg(gok1, gok2, g) {
    const f1 = T.afstand(gok1, g.jaar);
    const f2 = T.afstand(gok2, g.jaar);
    const verschil = f1 - f2;
    const tekst = `Eerste keer ${jt(gok1, false)} (${nl(f1)} jaar ernaast), nu ${jt(gok2, false)} (${nl(f2)} jaar ernaast). ` +
      (verschil > 0 ? `Je zit ${nl(verschil)} jaar dichterbij.` : verschil < 0 ? `Je zit ${nl(-verschil)} jaar verder weg.` : 'Even ver weg als de eerste keer.');
    return { f1, f2, verschil, tekst };
  }

  /** Vergelijking van twee rondes. rondes: [{ id, gok1, gok2, echt }] */
  function vergelijkRondes(rondes) {
    if (!rondes.length) return { rijen: [], gem1: 0, gem2: 0, beter: 0, slechter: 0, gelijk: 0, tekst: '' };
    const rijen = rondes.map((r) => ({ ...r, f1: T.afstand(r.gok1, r.echt), f2: T.afstand(r.gok2, r.echt) }));
    const gem = (k) => Math.round(rijen.reduce((s, r) => s + r[k], 0) / rijen.length);
    const gem1 = gem('f1');
    const gem2 = gem('f2');
    const beter = rijen.filter((r) => r.f2 < r.f1).length;
    const slechter = rijen.filter((r) => r.f2 > r.f1).length;
    const gelijk = rijen.length - beter - slechter;
    const tekst = `Gemiddeld zat de klas er de eerste keer ${nl(gem1)} jaar naast, de tweede keer ${nl(gem2)} jaar. ` +
      `Bij ${beter} van de ${rijen.length} gebeurtenissen kwam de tweede schatting dichterbij.`;
    return { rijen, gem1, gem2, beter, slechter, gelijk, tekst };
  }

  /** Kaarten voor het touw, van oud naar jong. mm = afstand vanaf het begin van het touw. */
  function kaarten(lijst, lengteCm, nu) {
    return T.touw(lijst, lengteCm, nu).map((g) => ({
      id: g.id, titel: g.titel, beeld: g.beeld, jaarTekst: T.jaarTekst(g.jaar, g.ca), cm: g.cm,
      hang: g.cm === 0 ? 'Begin van het touw (0 cm)' : `${g.cm >= 100 ? `${nl(Math.round(g.cm) / 100)} m` : `${g.cm} cm`} van het begin`,
    }));
  }

  /** Hulpmarkeringen om je touw mee te controleren: elke `stap` jaar (standaard 500), vanaf de oudste gebeurtenis. */
  function markeringen(lijst, lengteCm, nu, stap) {
    const s = stap || 500;
    const gesorteerd = [...lijst].sort((x, y) => T.as(x.jaar) - T.as(y.jaar));
    const van = gesorteerd[0].jaar;
    const uit = [];
    for (let j = Math.ceil(T.as(van) / s) * s; j <= nu; j += s) {
      if (j === 0) continue;
      uit.push({ jaar: j, tekst: T.jaarTekst(j, false), cm: Math.round(T.positie(j, van, nu) * lengteCm) });
    }
    return uit;
  }

  const api = { lengteTekst, uitleg, herhaalUitleg, vergelijkRondes, kaarten, markeringen };
  root.Tijdsbesef2 = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
