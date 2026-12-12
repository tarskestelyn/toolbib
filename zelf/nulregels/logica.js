// "Nulregels voor AI-verbeteren": bouwt een verbeterprompt. Geen DOM, testbaar met node.
// De nulregels komen uit Tars' eigen praktijk. Achtergrond: Golchin e.a. (2024, preprint):
// met een rubriek en het juiste antwoord lagen AI-scores dichter bij die van de lesgevers.
(function (root) {
  'use strict';

  const NULREGELS = [
    { id: 'leeg', tekst: 'Leeg antwoord', regel: 'Een leeg antwoord krijgt 0 punten.' },
    { id: 'weetniet', tekst: '"?", "weet ik niet" of een streepje', regel: 'Een antwoord als "?", "weet ik niet", "geen idee" of een streepje krijgt 0 punten.' },
    { id: 'eenwoord', tekst: 'Eén woord zonder uitleg', regel: 'Een antwoord van één woord krijgt 0 punten, tenzij de vraag om één woord vraagt.' },
    { id: 'herhaling', tekst: 'Enkel de vraag herhalen', regel: 'Een antwoord dat alleen de vraag herhaalt of herformuleert, krijgt 0 punten.' },
    { id: 'naam', tekst: 'Alleen een naam of begrip, zonder verband', regel: 'Een antwoord dat alleen een naam, jaartal of begrip noemt zonder het verband te leggen waar de vraag om vraagt, krijgt 0 punten.' },
  ];

  function schoon(s) {
    return String(s || '').replace(/\s+/g, ' ').trim();
  }

  // Ruwe check op wat in een prompt niet thuishoort. Geen garantie: de leerkracht blijft nakijken.
  function waarschuwingen(tekst) {
    const t = String(tekst || '');
    const w = [];
    if (/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[a-z]{2,}/i.test(t)) w.push('Er staat een mailadres in. Haal het weg.');
    if (/(\+32|0032|\b04\d{2})[\s./]?\d{2}/.test(t)) w.push('Er staat iets dat op een telefoonnummer lijkt. Haal het weg.');
    if (/\b([Ll]eerling|[Ss]tudent)\s*:\s*[A-Z][a-z]+/.test(t)) w.push('Er lijkt een naam van een leerling in te staan. Gebruik volgnummers.');
    return w;
  }

  // invoer: { vraag, modelantwoord, punten, regels: [ids], bewijs: bool, feedback: bool }
  function bouwPrompt(invoer) {
    const vraag = schoon(invoer.vraag);
    const model = schoon(invoer.modelantwoord);
    const punten = Number(invoer.punten);
    const fouten = [];
    if (!vraag) fouten.push('Vul de vraag in.');
    if (!model) fouten.push('Vul het modelantwoord in.');
    if (!Number.isFinite(punten) || punten <= 0 || punten > 100) fouten.push('Kies een aantal punten tussen 0,5 en 100.');
    if (fouten.length) return { ok: false, fouten };

    const regels = NULREGELS.filter((r) => (invoer.regels || []).includes(r.id));
    const regelsTekst = [];
    regels.forEach((r) => regelsTekst.push(`- ${r.regel}`));
    if (invoer.bewijs) regelsTekst.push(`- Geef de volle ${puntTekst(punten)} alleen als het antwoord concreet bewijs uit de leerstof bevat dat overeenkomt met het modelantwoord.`);
    regelsTekst.push('- Bij twijfel: geef de laagste score die je kan verantwoorden en zet "TWIJFEL" achter de score.');
    regelsTekst.push('- Beoordeel enkel de inhoud. Trek geen punten af voor taalfouten, zinsbouw of schrijfstijl, tenzij de vraag daarover gaat.');

    const delen = [
      'Je helpt een leerkracht bij het verbeteren van één toetsvraag. Jij stelt een score voor; de leerkracht beslist.',
      '',
      `VRAAG: ${vraag}`,
      `MODELANTWOORD: ${model}`,
      `MAXIMUM: ${puntTekst(punten)}`,
      '',
      'NULREGELS EN STRENGHEID:',
      ...regelsTekst,
      '',
      'De antwoorden staan hieronder, elk met een volgnummer. Er staan geen namen bij.',
      invoer.feedback
        ? 'Geef per volgnummer: score, één zin waarom, en één zin feedback in jij-taal voor de leerling.'
        : 'Geef per volgnummer: score en één zin waarom.',
      'Antwoord als tabel met de kolommen: volgnummer | score | waarom' + (invoer.feedback ? ' | feedback' : '') + '.',
      '',
      'ANTWOORDEN:',
      '[plak hier de antwoorden, één per regel, als "1. ...", "2. ..."]',
    ];
    return { ok: true, prompt: delen.join('\n'), waarschuwingen: waarschuwingen(`${vraag}\n${model}`) };
  }

  function puntTekst(p) {
    const s = String(p).replace('.', ',');
    return p === 1 ? '1 punt' : `${s} punten`;
  }

  const api = { NULREGELS, bouwPrompt, waarschuwingen, puntTekst };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Nulregels = api;
})(typeof window !== 'undefined' ? window : globalThis);
