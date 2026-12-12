// "Stemronde": rekenwerk los van de pagina, zodat het getest kan worden.
// Een vraag heeft 4 plaatsen (A tot D). Een plaats telt mee als de tekst niet leeg is.
// Er worden enkel aantallen verwerkt, nooit wie wat koos.
(function (root) {
  'use strict';

  const LETTERS = ['A', 'B', 'C', 'D'];
  // Elke letter heeft ook een vorm, zodat de kaartjes in zwart-wit en voor kleurenzwakke ogen leesbaar blijven.
  const VORMEN = [
    { teken: '●', naam: 'cirkel' },
    { teken: '■', naam: 'vierkant' },
    { teken: '▲', naam: 'driehoek' },
    { teken: '★', naam: 'ster' },
  ];
  const MAX_VRAGEN = 8;
  const MAX_TEKST = 400;
  const START_GRENZEN = { onder: 35, boven: 70 }; // startwaarden uit Crouch & Mazur (2001), deel IV.E (zie pagina)

  function leegVraag() {
    return {
      tekst: '',
      juist: 0,
      opties: LETTERS.map(() => ({ tekst: '', misvatting: '', uitleg: '' })),
    };
  }

  // Het voorbeeld gebruikt de afstanden uit de tool "Hoe ver is lang geleden?" (Cleopatra 30 v.C., maanlanding 1969).
  function voorbeeld() {
    return {
      tekst: 'Cleopatra stierf in 30 v.C. Wat ligt het dichtst bij haar in de tijd?',
      juist: 1,
      opties: [
        {
          tekst: 'De bouw van de piramide van Cheops (ongeveer 2560 v.C.)',
          misvatting: 'Wie dit kiest, denkt dat Egypte één groot oud blok is, waar piramides en Cleopatra samen in horen.',
          uitleg: 'Tussen de bouw van de piramide en Cleopatra zitten ongeveer 2530 jaar.',
        },
        {
          tekst: 'De maanlanding in 1969',
          misvatting: '',
          uitleg: 'Tussen Cleopatra en de maanlanding zitten ongeveer 1998 jaar. Dat is ruim 500 jaar minder dan de afstand tot de piramide.',
        },
        {
          tekst: 'Allebei even ver',
          misvatting: 'Wie dit kiest, denkt dat lange tijden voelen als even lang, en dat 2000 of 2500 jaar weinig verschil maakt.',
          uitleg: 'Het verschil is ruim 500 jaar. Dat voelt klein omdat beide getallen groot zijn.',
        },
        { tekst: '', misvatting: '', uitleg: '' },
      ],
    };
  }

  function actief(vraag) {
    return vraag.opties.map((o, i) => (o.tekst.trim() ? i : -1)).filter((i) => i >= 0);
  }

  // fouten: de ronde kan niet starten. waarschuwingen: kan wel, maar de uitleg wordt dunner.
  function controleer(vraag) {
    const fouten = [];
    const waarschuwingen = [];
    const act = actief(vraag);
    if (!vraag.tekst.trim()) fouten.push('Schrijf de vraag.');
    if (act.length < 2) fouten.push('Vul minstens twee opties in.');
    if (!act.includes(vraag.juist)) fouten.push('Kies welke optie juist is, en laat die niet leeg.');
    for (const i of act) {
      if (i === vraag.juist) continue;
      const o = vraag.opties[i];
      if (!o.misvatting.trim()) waarschuwingen.push(`Optie ${LETTERS[i]}: welke fout zit hierachter? Zonder dat weet je niet waar je moet beginnen.`);
      else if (!o.uitleg.trim()) waarschuwingen.push(`Optie ${LETTERS[i]}: schrijf nog één zin uitleg.`);
    }
    return { fouten, waarschuwingen };
  }

  // Aantallen: gehele getallen van 0 tot 999. Alles wat geen getal is, telt als 0.
  function schoon(aantallen) {
    return LETTERS.map((_, i) => {
      const n = Math.floor(Number(aantallen && aantallen[i]));
      return Number.isFinite(n) && n > 0 ? Math.min(n, 999) : 0;
    });
  }

  // Enkel de opties die in de vraag bestaan, tellen mee.
  function verdeling(aantallen, vraag) {
    const a = schoon(aantallen);
    const act = actief(vraag);
    const totaal = act.reduce((s, i) => s + a[i], 0);
    const delen = act.map((i) => ({
      index: i,
      letter: LETTERS[i],
      aantal: a[i],
      procent: totaal ? Math.round((100 * a[i]) / totaal) : 0,
    }));
    const juist = delen.find((d) => d.index === vraag.juist);
    return { totaal, delen, procentJuist: juist ? juist.procent : 0 };
  }

  // De vaakste foute optie. Bij een gelijke stand: allemaal in `gelijk`, de eerste letter als `index`.
  function vaakstFout(aantallen, vraag) {
    const a = schoon(aantallen);
    const fout = actief(vraag).filter((i) => i !== vraag.juist && a[i] > 0);
    if (!fout.length) return null;
    const max = Math.max(...fout.map((i) => a[i]));
    const gelijk = fout.filter((i) => a[i] === max);
    return { index: gelijk[0], gelijk, aantal: max };
  }

  // Volgorde van de uitleg: foute opties van vaakst naar minst gekozen, dan het juiste antwoord.
  function uitlegVolgorde(aantallen, vraag) {
    const a = schoon(aantallen);
    const fout = actief(vraag)
      .filter((i) => i !== vraag.juist && a[i] > 0)
      .sort((x, y) => a[y] - a[x] || x - y);
    return { fout, juist: vraag.juist };
  }

  function grenzenGeldig(onder, boven) {
    return Number.isFinite(onder) && Number.isFinite(boven) && onder >= 0 && boven <= 100 && onder < boven;
  }

  // 'geen' (nog niets geteld), 'uitleggen', 'buurgesprek' of 'doorgaan'.
  function advies(procentJuist, totaal, onder, boven) {
    if (!totaal) return 'geen';
    if (!grenzenGeldig(onder, boven)) return 'geen';
    if (procentJuist < onder) return 'uitleggen';
    if (procentJuist >= boven) return 'doorgaan';
    return 'buurgesprek';
  }

  // Verschil tussen twee stemmingen in procentpunten juist (stemming 2 min stemming 1).
  function vergelijk(v1, v2) {
    if (!v1.totaal || !v2.totaal) return null;
    const verschil = v2.procentJuist - v1.procentJuist;
    return {
      verschil,
      richting: verschil > 0 ? 'meer' : verschil < 0 ? 'minder' : 'gelijk',
      anderTotaal: v1.totaal !== v2.totaal,
    };
  }

  // ---- Bestand met vragen: opslaan en openen. De tool bewaart zelf niets. ----
  function exporteer(vragen, grenzen) {
    return JSON.stringify({ stemronde: 1, grenzen, vragen }, null, 1);
  }

  function tekst(x) {
    return typeof x === 'string' ? x.slice(0, MAX_TEKST) : '';
  }

  function importeer(inhoud) {
    let data;
    try { data = JSON.parse(inhoud); } catch { throw new Error('Dit is geen bestand van de Stemronde.'); }
    if (!data || data.stemronde !== 1 || !Array.isArray(data.vragen)) throw new Error('Dit is geen bestand van de Stemronde.');
    const vragen = data.vragen.slice(0, MAX_VRAGEN).map((v) => {
      const q = leegVraag();
      q.tekst = tekst(v && v.tekst);
      q.juist = Number.isInteger(v && v.juist) && v.juist >= 0 && v.juist < 4 ? v.juist : 0;
      for (let i = 0; i < 4; i++) {
        const o = v && Array.isArray(v.opties) ? v.opties[i] : null;
        if (o) q.opties[i] = { tekst: tekst(o.tekst), misvatting: tekst(o.misvatting), uitleg: tekst(o.uitleg) };
      }
      return q;
    });
    if (!vragen.length) throw new Error('Het bestand bevat geen vragen.');
    const g = data.grenzen || {};
    const onder = Number(g.onder);
    const boven = Number(g.boven);
    const grenzen = grenzenGeldig(onder, boven) ? { onder, boven } : { ...START_GRENZEN };
    return { vragen, grenzen };
  }

  const api = {
    LETTERS, VORMEN, MAX_VRAGEN, MAX_TEKST, START_GRENZEN: START_GRENZEN,
    leegVraag, voorbeeld, actief, controleer, schoon, verdeling, vaakstFout, uitlegVolgorde,
    grenzenGeldig, advies, vergelijk, exporteer, importeer,
  };
  root.Stemronde = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
