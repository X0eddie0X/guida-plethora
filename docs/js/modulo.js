// Moduli "Racconta un luogo" e "Cosa manca alla guida": inviano ad Apps Script, che scrive nel foglio.
(function () {
  var form = document.getElementById('modulo');
  var avviso = document.getElementById('avviso');
  var bottone = form.querySelector('[type=submit]');
  var endpoint = window.PLETHORA.endpoint;
  // Resta uguale se si riprova: lo script riconosce i doppi invii.
  var id = 'p-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);

  function avvisa(testo) { avviso.textContent = testo; avviso.hidden = !testo; }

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

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!endpoint) {
      avvisa('Il modulo non è ancora collegato: il testo non è stato inviato. Resta scritto qui, puoi copiarlo e tornare presto.');
      return;
    }
    var dati = { modulo: form.dataset.modulo, id: id };
    new FormData(form).forEach(function (valore, nome) { dati[nome] = valore; });
    var temi = form.querySelectorAll('.pillola[aria-pressed=true]');
    if (temi.length) dati.tema = Array.from(temi, function (p) { return p.textContent; }).join(', ');

    bottone.disabled = true;
    avvisa('Un momento, stiamo inviando.');
    // Senza intestazioni: Apps Script non accetta le richieste "preflight" del browser.
    fetch(endpoint, { method: 'POST', body: JSON.stringify(dati) })
      .then(function (r) { return r.json(); })
      .then(function (esito) {
        if (esito.ok) { ringrazia(); return; }
        bottone.disabled = false;
        avvisa(esito.errore || 'Qualcosa non ha funzionato. Il testo è ancora qui: riprova tra poco.');
      })
      .catch(function () {
        bottone.disabled = false;
        avvisa('L\'invio non è riuscito. Il testo è ancora qui: controlla la connessione e riprova.');
      });
  });
})();
