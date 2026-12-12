// Tars' Toolbib: Tips & tricks met AI. Eén object per tip, nieuwste bovenaan.
// Gecontroleerd door `node toolbib/check-zelf.mjs` (velden, https-bronnen, datum).
// Elke tip: één probleem, wat je doet, de valkuil, een privacycheck en bronnen die we zelf openden.

window.TOOLBIB_TIPS = {
  SOORTEN: ['Prompt', 'Werkwijze', 'Valkuil', 'Privacy', 'Regels'],

  tips: [
    {
      id: 'ai-act-artikel-4',
      titel: 'AI-geletterdheid is nu een plicht voor je school',
      soort: 'Regels',
      probleem: 'Je school gebruikt AI-tools, maar niemand weet wat de AI-verordening van het team vraagt.',
      doe: [
        'Artikel 4 van de AI-verordening geldt ook voor scholen die AI inzetten.',
        'Sinds de Digital Omnibus (27/7/2026) moet de school maatregelen nemen om AI-geletterdheid te ondersteunen. Een gegarandeerd niveau per persoon is niet vereist.',
        'Stem de vorming af op de tools die je school echt gebruikt en hou intern bij wie wat volgde. Een certificaat is niet nodig.',
      ],
      valkuil: 'De handleiding van een tool laten lezen, volstaat meestal niet.',
      privacy: 'Gaat over regels, niet over gegevens: geen privacyrisico.',
      bronnen: [
        ['Europese Commissie: AI Literacy Q&A', 'https://digital-strategy.ec.europa.eu/en/faqs/ai-literacy-questions-answers'],
        ['Verordening (EU) 2026/1744 (Digital Omnibus on AI)', 'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=OJ:L_202601744'],
      ],
      waarom: "De verordening vraagt maatregelen op maat van wie AI gebruikt. Vorming die vertrekt van de tools die je team echt gebruikt, sluit daar het best bij aan (Europese Commissie, Q&A).",
      jijBeoordeelt: "Welke vorming jouw team nodig heeft: dat weet de school beter dan een algemene cursus.",
      nietVoor: "Als juridisch advies voor jouw school: vraag dat na bij je directie of koepel.",
      gecheckt: '2026-12-12',
    },
    {
      id: 'copilot-schoolaccount',
      titel: 'Open Copilot met je schoolaccount, niet je privé-account',
      soort: 'Privacy',
      probleem: 'Je gebruikt Copilot thuis voor schoolwerk, maar met welk account?',
      doe: [
        'Meld je in Copilot Chat aan met je werk- of schoolaccount.',
        'Kijk of je het label "Werk" en het groene schildje ziet: dan geldt enterprise data protection en worden je prompts niet gebruikt om de basismodellen te trainen.',
      ],
      valkuil: '"Beschermd" betekent niet dat alles erin mag. Leerlinggegevens enkel als je school daar afspraken over maakte.',
      privacy: 'Groen met schoolaccount voor je eigen lesmateriaal. Leerlinggegevens: eerst de DPO.',
      bronnen: [
        ['Microsoft Support: data protection in Copilot Chat', 'https://support.microsoft.com/en-US/Privacy/data-protection-when-using-microsoft-365-copilot-chat-for-work-or-school'],
        ['Microsoft Learn: enterprise data protection', 'https://learn.microsoft.com/copilot/microsoft-365/enterprise-data-protection'],
      ],
      waarom: "Met een school- of werkaccount gelden de afspraken die je school met Microsoft maakte, met een privé-account niet (Microsoft-documentatie).",
      jijBeoordeelt: "Wat er in de chat komt. Beschermd betekent niet dat leerlinggegevens erin mogen.",
      nietVoor: "Als je school geen Microsoft 365 gebruikt: dan geldt dit niet.",
      gecheckt: '2026-12-11',
    },
    {
      id: 'ai-gokt',
      titel: 'Een AI die zeker klinkt, kan gokken',
      soort: 'Valkuil',
      probleem: 'Je laat AI literatuur of bronnen zoeken en de titels klinken perfect.',
      doe: [
        'Vraag in je prompt: "Geef aan wat je niet zeker weet."',
        'Controleer elke titel zelf in een catalogus of databank voor je hem gebruikt.',
        'Behandel het antwoord als een bron: wie zegt het, hoe zeker is het?',
      ],
      valkuil: 'In een studie uit 2023 was 55 % van de verwijzingen van GPT-3.5 verzonnen, en 18 % bij GPT-4. Dat is minder, maar het gebeurt nog altijd.',
      privacy: 'Geen leerlinggegevens nodig: groen.',
      bronnen: [
        ['OpenAI: Why language models hallucinate (2025)', 'https://openai.com/index/why-language-models-hallucinate/'],
        ['Walters & Wilder (2023), Scientific Reports', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10484980'],
      ],
      waarom: "Taalmodellen worden getest op een manier die gokken beloont boven \"ik weet het niet\" (OpenAI, 2025). Een vlotte zin zegt dus niets over juistheid.",
      jijBeoordeelt: "Of een bron echt bestaat en zegt wat de AI beweert. Dat blijft jouw vakkennis.",
      nietVoor: "Als zoekmachine voor bronnen: gebruik daarvoor een catalogus of databank.",
      gecheckt: '2026-12-12',
    },
    {
      id: 'lateraal-lezen',
      titel: 'Check een AI-antwoord buiten de chat',
      soort: 'Werkwijze',
      probleem: 'Een AI-antwoord leest overtuigend, en jij of je leerlingen blijven het herlezen.',
      doe: [
        'Lees lateraal zoals fact-checkers: verlaat de chat en zoek in andere tabbladen.',
        'Drie vragen: wie zegt dit? Wat zeggen anderen? Waar staat de oorspronkelijke bron?',
      ],
      valkuil: 'Stanford-onderzoek: ook historici lieten zich misleiden toen ze op de site zelf bleven lezen.',
      privacy: 'Geen gegevens nodig: groen.',
      bronnen: [
        ['Wineburg & McGrew (2019), Teachers College Record', 'https://doi.org/10.1177/016146811912101102'],
        ['Stanford GSE (2017)', 'https://ed.stanford.edu/news/stanford-scholars-observe-experts-see-how-they-evaluate-credibility-information-online'],
      ],
      waarom: "Fact-checkers die de site verlieten en elders zochten, kwamen sneller tot betere oordelen dan historici die bleven lezen (Wineburg & McGrew, 2019).",
      jijBeoordeelt: "Welke bronnen betrouwbaar genoeg zijn voor jouw vak en je leerlingen.",
      nietVoor: "Als vervanging van bronnenkritiek: lateraal lezen is de eerste stap, niet de hele analyse.",
      gecheckt: '2026-12-11',
    },
    {
      id: 'nooit-in-ai-plakken',
      titel: 'Drie dingen die je nooit in een AI-chat plakt',
      soort: 'Privacy',
      probleem: 'Je wil snel feedback op een taak of rapportcommentaar en plakt alles in de chat.',
      doe: [
        'Haal eruit: namen (ook een voornaam met klas), zorginfo en foto\'s van leerlingen.',
        'Vraag feedback op de tekst zelf, met je rubric erbij, zonder naam of klas.',
        'Privé-account bij ChatGPT? Zet "Improve the model for everyone" uit in de instellingen.',
      ],
      valkuil: 'Uitzetten maakt een chat nog niet geheim: hij blijft bewaard.',
      privacy: 'Dit is de privacycheck: zonder namen, zorginfo en foto\'s is het groen.',
      bronnen: [
        ['EDPB: wat zijn persoonsgegevens?', 'https://edpb.europa.eu/sme-data-protection-guide/data-protection-basics_nl'],
        ['OpenAI Help: Data Controls FAQ', 'https://help.openai.com/en/articles/7730893-data-controls-faq'],
      ],
      waarom: "Ook een voornaam met een klas maakt iemand herkenbaar, en dan is het volgens de AVG een persoonsgegeven (EDPB).",
      jijBeoordeelt: "De feedback zelf: AI mag iets voorstellen. Jij beoordeelt het werk, want jij kent de leerling.",
      nietVoor: "Voor zorgdossiers of rapportbesprekingen: die horen niet in een AI-chat, ook niet anoniem.",
      gecheckt: '2026-12-12',
    },
    {
      id: 'ai-detectors',
      titel: 'Een AI-detector is geen bewijs',
      soort: 'Valkuil',
      probleem: 'Je vermoedt dat een taak met AI geschreven is en wil het "laten checken".',
      doe: [
        'Vraag tussenversies of laat het proces tonen.',
        'Laat de leerling twee minuten mondeling uitleggen waarom een alinea zo geschreven is.',
        'Zet op de opdracht wat met AI mag en wat niet.',
      ],
      valkuil: 'OpenAI\'s eigen detector herkende 26 % van de AI-teksten en haalde de tool in 2023 offline. Bij anderstalige schrijvers werd gemiddeld 61 % onterecht als AI gemarkeerd.',
      privacy: 'Een leerlingtekst in een detector plakken = leerlingwerk delen met een derde. Niet doen zonder DPO.',
      bronnen: [
        ['OpenAI: AI classifier (offline sinds juli 2023)', 'https://openai.com/index/new-ai-classifier-for-indicating-ai-written-text'],
        ['Liang e.a. (2023), Patterns', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10382961/'],
      ],
      waarom: "Detectors gaven veel vals alarm, vooral bij anderstalige schrijvers (Liang e.a., 2023). Het proces tonen zegt meer over wat een leerling kan dan een score.",
      jijBeoordeelt: "Of een leerling het werk zelf maakte. Dat oordeel blijft bij jou, op basis van wat je ziet en hoort.",
      nietVoor: "Als bewijs in een tuchtprocedure: een detectorscore houdt geen stand.",
      gecheckt: '2026-12-12',
    },
  ],
};
