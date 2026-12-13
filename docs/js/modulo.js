// Pagine con modulo. Se in config.js c'è il codice Tally si mostra il modulo Tally,
// altrimenti quello disegnato nella pagina, che non invia nulla e lo dice.
(function () {
  var area = document.querySelector('[data-modulo]');
  var form = document.getElementById('modulo');
  var codice = window.PLETHORA[area.dataset.modulo];

  function ringrazia() {
    document.getElementById('scrivi').hidden = true;
    var grazie = document.getElementById('grazie');
    grazie.hidden = false;
    window.scrollTo(0, 0);
    grazie.querySelector('h1').focus();
  }

  form.querySelectorAll('.pillola').forEach(function (p) {
    p.addEventListener('click', function () {
      p.setAttribute('aria-pressed', String(p.getAttribute('aria-pressed') !== 'true'));
    });
  });

  if (!codice) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var avviso = document.getElementById('avviso');
      avviso.textContent = 'Il modulo non è ancora collegato: il testo non è stato inviato. Resta scritto qui, puoi copiarlo e tornare presto.';
      avviso.hidden = false;
    });
    return;
  }

  var base = 'https://tally.so/embed/' + encodeURIComponent(codice);
  var riquadro = document.createElement('div');
  riquadro.className = 'riquadro-tally';
  var cornice = document.createElement('iframe');
  cornice.className = 'tally';
  cornice.title = area.dataset.titolo;
  cornice.setAttribute('data-tally-src', base + '?alignLeft=1&hideTitle=1&transparentBackground=1&dynamicHeight=1');
  riquadro.appendChild(cornice);
  form.replaceWith(riquadro);

  window.addEventListener('message', function (e) {
    if (e.source === cornice.contentWindow && typeof e.data === 'string' && e.data.indexOf('Tally.FormSubmitted') !== -1) ringrazia();
  });

  var s = document.createElement('script');
  s.src = 'https://tally.so/widgets/embed.js';
  s.onload = function () { window.Tally.loadEmbeds(); };
  s.onerror = function () {
    // Se lo script è bloccato resta un modulo con altezza fissa.
    cornice.src = base + '?alignLeft=1&hideTitle=1&transparentBackground=1';
    cornice.style.height = '1100px';
  };
  document.body.appendChild(s);
})();
