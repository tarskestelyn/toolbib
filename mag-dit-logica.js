// "Mag dit met leerlingen?": de beslislogica, los van de pagina zodat ze getest kan worden.
// Gebaseerd op Kenniscentrum Digisprong, "Vanaf welke leeftijd kunnen of mogen je leerlingen
// generatieve AI gebruiken?" (bekeken op 12/12/2026). Dit is een hulpmiddel, geen juridisch advies.
(function (root) {
  'use strict';

  const BRON =
    'https://www.vlaanderen.be/kenniscentrum-digisprong/themas/innovatie/artificiele-intelligentie/vanaf-welke-leeftijd-kunnen-of-mogen-je-leerlingen-generatieve-ai-gebruiken';

  /**
   * @param {object} a antwoorden
   * @param {'ja'|'nee'} a.account       Maken leerlingen zelf een account aan?
   * @param {number|null} a.minLeeftijd  Minimumleeftijd in de voorwaarden van de tool (null = staat er niet in / weet ik niet)
   * @param {number} a.jongsteLeerling   Leeftijd van de jongste leerling die de tool gebruikt
   * @param {'ja'|'nee'} a.persoonsgegevens  Komen er gegevens over leerlingen in (naam, werk, punten, foto, stem)?
   * @param {'ja'|'nee'} a.dpoAkkoord    Heeft de school (DPO) deze tool goedgekeurd?
   * @returns {{kleur:'groen'|'oranje'|'rood', titel:string, redenen:string[], tips:string[], bron:string}}
   */
  function beoordeel(a) {
    const redenen = [];
    const tips = [];
    let kleur = 'groen';
    const erger = (k) => {
      const orde = { groen: 0, oranje: 1, rood: 2 };
      if (orde[k] > orde[kleur]) kleur = k;
    };

    if (a.account === 'ja') {
      if (a.minLeeftijd === null) {
        erger('oranje');
        redenen.push('Je weet niet welke minimumleeftijd in de gebruiksvoorwaarden staat.');
        tips.push('Zoek de minimumleeftijd op in de voorwaarden van de tool voor je leerlingen laat inloggen.');
      } else if (a.jongsteLeerling < a.minLeeftijd) {
        erger('rood');
        redenen.push(
          `De tool vraagt minstens ${a.minLeeftijd} jaar en je jongste leerling is ${a.jongsteLeerling}. ` +
            'Toestemming van ouders lost dat niet op: de voorwaarden van de tool gelden.',
        );
        tips.push('Gebruik de tool zelf, klassikaal op je eigen scherm, zonder accounts voor leerlingen.');
      }
      if (a.jongsteLeerling < 13) {
        erger('oranje');
        redenen.push('Leerlingen jonger dan 13 krijgen volgens Digisprong best geen eigen account.');
        tips.push('Werk AI-geletterdheid met deze groep uit zonder eigen accounts.');
      }
    } else {
      tips.push('Zonder account of met een pseudoniem werken is volgens Digisprong de veiligste weg.');
    }

    if (a.persoonsgegevens === 'ja') {
      if (a.dpoAkkoord === 'ja') {
        redenen.push('Er gaan gegevens over leerlingen in, maar de school heeft de tool goedgekeurd.');
        tips.push('Hou je aan de afspraken die je school met de leverancier maakte.');
      } else {
        erger('rood');
        redenen.push('Er gaan gegevens over leerlingen in de tool, zonder akkoord van de school.');
        tips.push('Vraag eerst je directie of DPO. Tot dan: enkel vragen en opdrachten zonder persoonsgegevens.');
      }
    } else {
      tips.push('Hou het zo: geen namen, werk, punten, foto’s of stemmen van leerlingen in de tool.');
    }

    tips.push('Begeleid het gebruik in de klas en bespreek de risico’s met je leerlingen.');

    const titels = {
      groen: 'Groen licht, met de gewone voorzichtigheid',
      oranje: 'Oranje: eerst nog iets uitzoeken',
      rood: 'Rood: zo niet gebruiken met leerlingen',
    };
    if (redenen.length === 0) redenen.push('Geen accounts nodig of de leeftijd klopt, en er gaan geen leerlinggegevens in.');
    return { kleur, titel: titels[kleur], redenen, tips, bron: BRON };
  }

  root.MagDit = { beoordeel, BRON };
  if (typeof module !== 'undefined') module.exports = { beoordeel, BRON };
})(typeof window !== 'undefined' ? window : globalThis);
