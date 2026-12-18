// Home: schede, ricerca a frase libera, destinazioni, mappa, racconto aperto.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };

  // Crea un elemento. Il testo passa sempre da textContent: i racconti li scrivono i lettori.
  function el(tag, classe, testo) {
    var n = document.createElement(tag);
    if (classe) n.className = classe;
    if (testo != null) n.textContent = testo;
    return n;
  }
  function norm(t) {
    return String(t == null ? '' : t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  }
  function parole(t) { return norm(t).replace(/[^a-z0-9]+/g, ' ').trim(); }
  function segno() {
    var d = el('div', 'segno');
    d.innerHTML = '<svg viewBox="0 0 40 40" fill="none" stroke="#4A3B2F" stroke-width="0.8" aria-hidden="true"><use href="#albero"></use></svg>';
    return d;
  }
  function plurale(n) { return n === 1 ? '1 luogo' : n + ' luoghi'; }

  /* ---------- Dati ---------- */

  // Nomi stranieri delle città più cercate. Le città nuove funzionano anche senza essere qui.
  var ALIAS = { rome: 'Roma', paris: 'Parigi', nice: 'Nizza', barcelona: 'Barcellona', london: 'Londra', lisbon: 'Lisbona', lisboa: 'Lisbona', milan: 'Milano', florence: 'Firenze', venice: 'Venezia', naples: 'Napoli', turin: 'Torino', berlin: 'Berlino' };
  var TEMI_PER_TIPO = { 'caffe': [0], 'enoteca': [1], 'wine bar': [1], 'libreria': [2], 'parco': [3, 7], 'giardino': [3], 'parco o giardino': [3, 7], 'bottega': [4], 'ristorante': [5], 'borgo': [6], 'panorama': [8], 'dove dormire': [9], 'angolo segreto': [10] };

  var luoghi = [], citta = [], zone = [];
  var stato = { q: '', citta: null };

  // I temi dei luoghi della redazione stanno solo nei dati di partenza, non nel foglio.
  var TEMI_REDAZIONE = {}, ORDINE_REDAZIONE = {};
  (window.PLETHORA_LUOGHI || []).forEach(function (d, i) { TEMI_REDAZIONE[d.id] = d.tags; ORDINE_REDAZIONE[d.id] = i + 1; });

  function caricaLuoghi(lista) {
    luoghi = lista.filter(function (d) { return d && d.name && d.city; }).map(function (d) {
      return Object.assign({}, d, {
        id: String(d.id),
        tags: TEMI_REDAZIONE[d.id] || TEMI_PER_TIPO[norm(d.cat)] || [],
        // Parole "forti" (per i racconti dei lettori, senza parole chiave, vale il testo) e testo completo.
        chiavi: ' ' + parole([d.name, d.cat, d.zona, d.kw || d.text].join(' ')),
        tutto: ' ' + parole([d.name, d.cat, d.zona, d.addr, d.text, d.info, d.tip, d.kw, d.city, d.country].join(' '))
      });
    });
    // Prima i racconti dei lettori, dal più recente, poi le schede della redazione nel loro ordine.
    luoghi.sort(function (a, b) { return (ORDINE_REDAZIONE[a.id] || 0) - (ORDINE_REDAZIONE[b.id] || 0); });
    var conta = {};
    luoghi.forEach(function (d) { conta[d.city] = (conta[d.city] || 0) + 1; });
    citta = Object.keys(conta).map(function (c) { return { nome: c, n: conta[c], chiave: parole(c) }; })
      .sort(function (a, b) { return b.n - a.n; });
    zone = [];
    luoghi.forEach(function (d) {
      var z = parole(d.zona);
      if (!z) return;
      // "Centro storico" si trova anche scrivendo solo "centro".
      [z, z === 'centro storico' ? 'centro' : z].forEach(function (f) {
        if (!zone.some(function (x) { return x.forma === f; })) zone.push({ forma: f, zona: z, nome: d.zona });
      });
    });
    zone.sort(function (a, b) { return b.forma.length - a.forma.length; });
    if (stato.citta && !conta[stato.citta]) stato.citta = null;
  }

  /* ---------- Ricerca a frase libera ---------- */

  var INUTILI = 'voglio vorrei cerco cercare cercando trovare posto posti luogo luoghi qualcosa qualche fare andare stare essere oggi stasera domani adesso bello bella belli belle buon buono buona buoni molto poco tanto tutto tutti dove come quando anche ancora sono siamo nella nello negli nelle della dello delle degli dalla dalle alla alle allo agli sulla sulle insieme vicino amici amico amica senza lungo lunga perdermi'.split(' ');
  var TEMI = [
    { l: 'un calice', s: 'vin calic enotec aperitiv bicchier brind bere sommelier bottigli', t: [1] },
    { l: 'un caffè', s: 'caff espress cappuccin colazion tazzin cornett', t: [0] },
    { l: 'i libri', s: 'libr legger lettur romanz poesi poet', t: [2] },
    { l: 'il verde', s: 'parc giardin verd prat alber natur fior rose roset ombr picnic pini', t: [3, 7] },
    { l: 'un pasto lungo', s: 'mangi pranz cena cenar cucin pasto fame taglier formagg salum trattori ristorant', t: [5] },
    { l: 'una vista', s: 'vist panoram tramont alba guardar lontan terrazz cupol orizzont', t: [8] },
    { l: 'camminare', s: 'cammin passegg sentier corsa correr', t: [7] },
    { l: 'il silenzio', s: 'silenz tranquill pace segret nascost sorpres solitud quiet pensar gatt', t: [10] },
    { l: 'una bottega', s: 'botteg artigian negoz comprar', t: [4] },
    { l: 'un borgo', s: 'borg paes villagg', t: [6] },
    { l: 'dormire', s: 'dorm notte hotel letto alberg', t: [9] }
  ].map(function (c) { return { l: c.l, s: c.s.split(' '), t: c.t }; });

  // Il tema con la radice più lunga vince: "albergo" è dormire, non "albero".
  function tema(parola) {
    var scelto = null, lung = 0;
    TEMI.forEach(function (c) {
      c.s.forEach(function (s) { if (parola.indexOf(s) === 0 && s.length > lung) { scelto = c; lung = s.length; } });
    });
    return scelto;
  }

  function cerca() {
    var frase = ' ' + parole(stato.q) + ' ';
    var chiesto = frase.trim().length > 0;
    var inCitta = [], inZone = [], temi = [], resto = [], dette = {};
    var aggiungi = function (a, v) { if (a.indexOf(v) === -1) a.push(v); };
    var togli = function (forma, fatto) {
      if (forma && frase.indexOf(' ' + forma + ' ') !== -1) { frase = frase.replace(' ' + forma + ' ', ' '); fatto(); }
    };

    citta.forEach(function (c) { togli(c.chiave, function () { aggiungi(inCitta, c.nome); }); });
    Object.keys(ALIAS).forEach(function (a) { togli(a, function () { aggiungi(inCitta, ALIAS[a]); }); });
    zone.forEach(function (z) {
      togli(z.forma, function () {
        if (!inZone.some(function (x) { return x.zona === z.zona; })) inZone.push(z);
      });
    });
    frase.trim().split(' ').filter(Boolean).forEach(function (w) {
      var c = tema(w);
      if (c) { aggiungi(temi, c); (dette[c.l] = dette[c.l] || []).push(w.length > 4 ? w.slice(0, -1) : w); }
      else if (w.length > 3 && INUTILI.indexOf(w) === -1) aggiungi(resto, w);
    });

    var punti = luoghi.map(function (d) {
      if (inCitta.length && inCitta.indexOf(d.city) === -1) return -1;
      if (stato.citta && d.city !== stato.citta) return -1;
      if (inZone.length && !inZone.some(function (z) { return parole(d.zona).indexOf(z.forma) !== -1; })) return -1;
      return temi.filter(function (c) {
        return c.t.some(function (t) { return d.tags.indexOf(t) !== -1; }) ||
          dette[c.l].some(function (w) { return d.chiavi.indexOf(' ' + w) !== -1; });
      }).length + resto.filter(function (w) { return d.tutto.indexOf(' ' + w) !== -1; }).length;
    });
    var migliore = Math.max.apply(null, [0].concat(punti));
    var conTemi = temi.length + resto.length > 0;
    // Una frase di sole parole vaghe ("qualcosa di bello") non esclude nessuno.
    var trovati = luoghi.filter(function (d, i) {
      return punti[i] >= 0 && (!conTemi || (migliore > 0 && punti[i] === migliore));
    });

    var capito = temi.map(function (c) { return c.l; })
      .concat(inZone.map(function (z) { return z.nome; }), inCitta);
    return {
      trovati: trovati,
      filtrato: chiesto || !!stato.citta,
      messaggio: !chiesto ? '' : capito.length ? 'Ho capito: ' + capito.join(' · ') + '.'
        : resto.length ? 'Cerco le parole: ' + resto.join(', ') + '.'
        : 'Prova a dirlo con altre parole, per esempio «un calice al tramonto».'
    };
  }

  /* ---------- Schede e filtri ---------- */

  function riassunto(d) {
    if (d.breve) return d.breve;
    var t = String(d.text || '').replace(/\s+/g, ' ').trim();
    return t.length <= 130 ? t : t.slice(0, 130).replace(/\s+\S*$/, '').replace(/[,;:.]$/, '') + '…';
  }
  function etichetta(d, dove) { return [d.cat, dove].filter(Boolean).join(' · '); }

  function scheda(d) {
    var a = el('article', 'scheda');
    var corpo = el('div', 'corpo');
    var leggi = el('button', 'leggi', 'Leggi il racconto');
    leggi.type = 'button';
    leggi.setAttribute('aria-label', 'Leggi il racconto: ' + d.name);
    leggi.addEventListener('click', function () { apriRacconto(d); });
    corpo.append(
      el('p', 'etichetta', etichetta(d, d.city === 'Roma' ? d.zona || d.city : d.city)),
      el('h3', '', d.name), el('p', 'breve', riassunto(d)), leggi);
    a.append(segno(), corpo);
    return a;
  }

  /* Barra di scorrimento trascinabile (col mouse). */
  function barra() {
    var g = $('griglia'), b = $('barra'), c = $('cursore');
    var troppo = g.scrollWidth <= g.clientWidth + 1;
    b.style.visibility = troppo ? 'hidden' : 'visible';
    if (troppo) return;
    var tra = b.clientWidth;
    var largo = Math.max(48, Math.round(tra * g.clientWidth / g.scrollWidth));
    var corsa = tra - largo, durata = g.scrollWidth - g.clientWidth;
    c.style.width = largo + 'px';
    c.style.left = Math.round(corsa * g.scrollLeft / durata) + 'px';
  }
  function trascinaBarra() {
    var g = $('griglia'), b = $('barra'), c = $('cursore');
    var da = null;
    function misure() {
      var largo = c.offsetWidth;
      return { corsa: b.clientWidth - largo, durata: g.scrollWidth - g.clientWidth, largo: largo };
    }
    g.addEventListener('scroll', barra);
    window.addEventListener('resize', barra);
    c.addEventListener('pointerdown', function (e) {
      if (e.button) return;
      e.preventDefault();
      e.stopPropagation();
      try { c.setPointerCapture(e.pointerId); } catch (err) { /* il puntatore non è più attivo */ }
      da = { x: e.clientX, sinistra: g.scrollLeft };
      b.classList.add('trascina');
      g.classList.add('trascina');
    });
    c.addEventListener('pointermove', function (e) {
      if (!da) return;
      var m = misure();
      if (m.corsa > 0) g.scrollLeft = da.sinistra + (e.clientX - da.x) * m.durata / m.corsa;
    });
    function lascia() { da = null; b.classList.remove('trascina'); g.classList.remove('trascina'); }
    c.addEventListener('pointerup', lascia);
    c.addEventListener('pointercancel', lascia);
    // Un clic sulla barra porta il cursore lì.
    b.addEventListener('pointerdown', function (e) {
      if (e.target !== b || e.button) return;
      var m = misure(), r = b.getBoundingClientRect();
      var x = Math.min(Math.max(e.clientX - r.left - m.largo / 2, 0), m.corsa);
      g.scrollLeft = m.corsa > 0 ? x * m.durata / m.corsa : 0;
    });
  }

  function aggiorna() {
    var r = cerca(), n = r.trovati.length;
    $('griglia').replaceChildren.apply($('griglia'), r.trovati.map(scheda));
    $('griglia').scrollLeft = 0;
    barra();
    $('vuoto').hidden = n > 0;
    $('capito').textContent = r.messaggio;
    $('capito').hidden = !r.messaggio;
    $('conteggio').textContent = !r.filtrato ? plurale(n) + ' nella guida.'
      : n === 0 ? 'Nessun luogo trovato.' : n === 1 ? 'Trovato 1 luogo.' : 'Trovati ' + n + ' luoghi.';
    $('vedi').hidden = n === 0;
    $('azzera').hidden = !r.filtrato;
    document.querySelectorAll('#destinazioni .pillola').forEach(function (p) {
      p.setAttribute('aria-pressed', String(p.dataset.citta === stato.citta));
    });
  }

  function disegnaCitta() {
    $('destinazioni').replaceChildren.apply($('destinazioni'), citta.map(function (c) {
      var b = el('button', 'pillola', c.nome + ' ');
      b.type = 'button';
      b.dataset.citta = c.nome;
      b.append(el('span', '', c.n));
      b.addEventListener('click', function () {
        if (stato.citta === c.nome) { stato.citta = null; mostraCitta(citta[0].nome); }
        else { stato.citta = c.nome; stato.q = $('q').value = ''; mostraCitta(c.nome); }
        aggiorna();
      });
      return b;
    }));
    $('elenco-citta').replaceChildren.apply($('elenco-citta'), citta.map(function (c) {
      var o = el('option'); o.value = c.nome; return o;
    }));
    esitoMappa('Città nella guida: ' + citta.map(function (c) { return c.nome; }).join(', ') + '.');
  }

  function vaiA(id) { $(id).scrollIntoView(); }

  /* ---------- Mappa ---------- */

  var mappa = null, strato = null, segnaposti = {};
  var ferma = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function conPosizione(d) {
    return d.lat !== '' && d.lat != null && d.lng !== '' && d.lng != null && isFinite(d.lat) && isFinite(d.lng);
  }

  function creaMappa() {
    if (!window.L) { $('carta').textContent = 'La mappa non è disponibile. I luoghi sono tutti nell\'elenco qui sotto.'; return; }
    mappa = L.map('carta', { scrollWheelZoom: false, minZoom: 2, maxBounds: [[-85, -200], [85, 200]], center: [41.8919, 12.4767], zoom: 13, zoomAnimation: !ferma, fadeAnimation: !ferma, markerZoomAnimation: !ferma });
    mappa.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>');
    mappa.zoomControl.setPosition('bottomright');
    document.querySelector('.leaflet-control-zoom-in').setAttribute('aria-label', 'Avvicina');
    document.querySelector('.leaflet-control-zoom-in').title = 'Avvicina';
    document.querySelector('.leaflet-control-zoom-out').setAttribute('aria-label', 'Allontana');
    document.querySelector('.leaflet-control-zoom-out').title = 'Allontana';
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(mappa);
    // La rotella scorre la pagina finché non si tocca la mappa.
    mappa.on('click focus', function () { mappa.scrollWheelZoom.enable(); });
    $('carta').addEventListener('mouseleave', function () { mappa.scrollWheelZoom.disable(); });
    strato = L.layerGroup().addTo(mappa);
  }

  function fumetto(d) {
    var f = el('div', 'fumetto'), azioni = el('div');
    var leggi = el('button', 'bottone', 'Leggi'), chiudi = el('button', 'bottone linea', 'Chiudi');
    leggi.type = chiudi.type = 'button';
    leggi.addEventListener('click', function () { apriRacconto(d); });
    chiudi.addEventListener('click', function () { mappa.closePopup(); });
    azioni.append(leggi, chiudi);
    f.append(el('p', 'etichetta', etichetta(d, d.zona || d.city)), el('h3', '', d.name), azioni);
    return f;
  }

  function disegnaSegnaposti() {
    if (!mappa) return;
    strato.clearLayers();
    segnaposti = {};
    var icona = L.divIcon({
      className: 'segnaposto', iconSize: [30, 36], iconAnchor: [15, 35], popupAnchor: [0, -32],
      html: '<svg width="30" height="36" viewBox="0 0 40 48" aria-hidden="true"><path d="M20 47l-6-9h12z" fill="#6E7A67"/><circle cx="20" cy="20" r="18" fill="#6E7A67" stroke="#FBF9F6" stroke-width="2.5"/><path d="M20 30V14M20 21l-5-4M20 18l5-4M20 25l-6-3M20 24l5-3" stroke="#FBF9F6" stroke-width="1.6" stroke-linecap="round" fill="none"/></svg>'
    });
    luoghi.filter(conPosizione).forEach(function (d) {
      var m = L.marker([+d.lat, +d.lng], { icon: icona, title: d.name, riseOnHover: true })
        .bindPopup(function () { return fumetto(d); }, { closeButton: false, maxWidth: 270, minWidth: 190 })
        .addTo(strato);
      m.getElement().setAttribute('aria-label', d.name + ', apri la scheda');
      segnaposti[d.id] = m;
    });
  }

  function inquadra(lista) {
    var punti = lista.filter(conPosizione).map(function (d) { return [+d.lat, +d.lng]; });
    if (!mappa || !punti.length) return false;
    mappa.closePopup();
    mappa.fitBounds(punti, { paddingTopLeft: [32, 44], paddingBottomRight: [32, 20], maxZoom: 15, animate: false });
    return true;
  }
  function mostraCitta(nome) {
    return inquadra(luoghi.filter(function (d) { return d.city === nome; }));
  }
  function esitoMappa(testo, manca) {
    $('esito').textContent = testo;
    $('racconta-li').hidden = !manca;
  }

  function cercaCitta(e) {
    e.preventDefault();
    var scritto = $('citta').value.trim(), n = parole(scritto);
    if (!n) return;
    var inizia = function (c) { return n.length >= 3 && c.indexOf(n) === 0; };
    var nome = (citta.find(function (c) { return c.chiave === n; }) || {}).nome || ALIAS[n] ||
      (citta.find(function (c) { return inizia(c.chiave); }) || {}).nome ||
      ALIAS[Object.keys(ALIAS).find(inizia)];
    var c = citta.find(function (x) { return x.nome === nome; });
    if (!c) { esitoMappa('Ancora nessun luogo a ' + (nome || scritto) + '. ', true); return; }
    var sullaMappa = mostraCitta(c.nome);
    esitoMappa(c.nome + ': ' + plurale(c.n) + (sullaMappa ? ' sulla mappa.' : ' nella guida.'));
  }

  /* ---------- Racconto aperto ---------- */

  var finestra = $('racconto');

  function apriRacconto(d) {
    var redazione = !d.autore || d.autore === 'Redazione';
    $('r-meta').textContent = etichetta(d, [d.zona, d.city].filter(Boolean).join(', '));
    $('r-nome').textContent = d.name;
    $('r-testo').textContent = d.text || '';
    $('r-dettagli').replaceChildren.apply($('r-dettagli'), [
      ['Indirizzo', d.addr], ['Da sapere', d.info], ['Il consiglio segreto', d.tip],
      ['Tempo da dedicargli', d.time], ['Il periodo migliore', d.period]
    ].filter(function (r) { return r[1]; }).map(function (r) {
      var g = el('div');
      g.append(el('dt', 'etichetta', r[0]), el('dd', '', r[1]));
      return g;
    }));
    $('r-autore').textContent = (redazione ? 'Scheda della redazione.' : 'Raccontato da ' + d.autore.replace(/\.$/, '') + '.') +
      ' Gli orari possono cambiare: controlla prima di andare.';
    $('r-mappa').hidden = !segnaposti[d.id];
    $('r-mappa').onclick = function () {
      finestra.close();
      vaiA('mappa');
      mappa.setView(segnaposti[d.id].getLatLng(), Math.max(mappa.getZoom(), 15), { animate: false });
      segnaposti[d.id].openPopup();
    };
    finestra.showModal();
    finestra.scrollTop = 0;
  }
  finestra.addEventListener('click', function (e) {
    if (e.target === finestra || e.target.closest('[data-chiudi]')) finestra.close();
  });

  /* ---------- Avvio ---------- */

  function tutto(lista) {
    caricaLuoghi(lista);
    disegnaCitta();
    disegnaSegnaposti();
    aggiorna();
  }

  $('cerca-citta').addEventListener('submit', cercaCitta);
  trascinaBarra();
  $('tutti').addEventListener('click', function () { inquadra(luoghi); });
  $('cerca-frase').addEventListener('submit', function (e) { e.preventDefault(); vaiA('racconti'); });
  $('q').addEventListener('input', function () { stato.q = this.value; aggiorna(); });
  document.querySelectorAll('#idee button').forEach(function (b) {
    b.addEventListener('click', function () {
      stato.q = $('q').value = b.textContent.replace(/[«»]/g, '');
      stato.citta = null;
      aggiorna();
    });
  });
  function azzera() { stato.q = $('q').value = ''; stato.citta = null; aggiorna(); }
  $('azzera').addEventListener('click', azzera);
  $('azzera-vuoto').addEventListener('click', azzera);

  creaMappa();
  tutto(window.PLETHORA_LUOGHI || []);
  if (citta.length) mostraCitta(citta[0].nome);

  // Con l'endpoint attivo valgono i luoghi approvati nel foglio. Se non risponde restano quelli di partenza.
  if (window.PLETHORA.endpoint) {
    fetch(window.PLETHORA.endpoint)
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (lista) { if (Array.isArray(lista) && lista.length) tutto(lista); })
      .catch(function (err) { console.warn('Luoghi dal foglio non disponibili:', err); });
  }
})();
