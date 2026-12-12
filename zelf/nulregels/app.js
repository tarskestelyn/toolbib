// "Nulregels voor AI-verbeteren": de pagina. Het bouwen van de prompt staat in logica.js.
(function () {
  'use strict';
  const N = window.Nulregels;
  const $ = (id) => document.getElementById(id);

  const veld = $('regels');
  for (const r of N.NULREGELS) {
    const lab = document.createElement('label');
    lab.className = 'vink';
    const v = document.createElement('input');
    v.type = 'checkbox';
    v.value = r.id;
    v.checked = true;
    const s = document.createElement('span');
    s.textContent = r.tekst;
    lab.append(v, s);
    veld.append(lab);
  }

  $('maak').addEventListener('click', () => {
    const u = N.bouwPrompt({
      vraag: $('vraag').value,
      modelantwoord: $('model').value,
      punten: Number($('punten').value),
      regels: [...veld.querySelectorAll('input:checked')].map((v) => v.value),
      bewijs: $('bewijs').checked,
      feedback: $('feedback').checked,
    });
    if (!u.ok) {
      $('melding').textContent = u.fouten.join(' ');
      return;
    }
    $('melding').textContent = '';
    const w = $('waarschuwingen');
    w.replaceChildren(...u.waarschuwingen.map((t) => {
      const p = document.createElement('p');
      p.className = 'waarschuwing';
      p.textContent = t;
      return p;
    }));
    $('prompt').textContent = u.prompt;
    $('gekopieerd').textContent = '';
    $('resultaat').hidden = false;
    $('resultaat').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  $('kopieer').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText($('prompt').textContent);
      $('gekopieerd').textContent = 'Gekopieerd.';
    } catch {
      const r = document.createRange();
      r.selectNodeContents($('prompt'));
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(r);
      $('gekopieerd').textContent = 'Geselecteerd: kopieer met Ctrl+C.';
    }
  });
})();
