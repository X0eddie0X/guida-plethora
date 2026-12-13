// Indirizzo del racconto: si cerca su OpenStreetMap e si sceglie un risultato.
// Senza una scelta il modulo non parte, quindi la via esiste davvero sulla mappa.
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var indirizzo = $('z'), citta = $('c'), nazione = $('na'), trova = $('trova'), lista = $('vie'), esito = $('via-esito');
  // Luoghi troppo grandi per essere un indirizzo.
  var TROPPO_GRANDI = ['country', 'state', 'region', 'province', 'county', 'city', 'town', 'village', 'municipality', 'city_district', 'district', 'borough', 'suburb', 'quarter', 'neighbourhood', 'postcode'];
  var ricerca = 0;

  function dice(t) { esito.textContent = t; }
  function svuota() { lista.replaceChildren(); lista.hidden = true; }
  function daScegliere() {
    $('lat').value = $('lng').value = $('circa').value = '';
    indirizzo.setCustomValidity(indirizzo.value.trim() ? 'Premi Trova e scegli il posto dalla lista.' : '');
  }

  // Dal risultato della mappa a { via, citta, nazione, lat, lng, circa }.
  function leggi(r, scritto) {
    var a = r.address || {};
    var via = a.road || a.pedestrian || a.footway || a.path || a.square || r.name;
    if (!via || TROPPO_GRANDI.indexOf(r.addresstype) !== -1) return null;
    var numero = a.house_number || '', circa = '';
    if (!numero) {
      // La via c'è ma la mappa non conosce il civico: si tiene quello scritto.
      // Solo all'inizio o alla fine: "20" in "Via 20 Settembre" è parte del nome.
      var civico = scritto.match(/^\d+\s?[a-z]?\b|\b\d+\s?[a-z]?$/i);
      if (civico && via.indexOf(civico[0]) === -1) { numero = civico[0]; circa = '1'; }
    }
    return {
      via: via + (numero ? ' ' + numero : ''), nome: r.name && r.name !== via ? r.name : '',
      citta: a.city || a.town || a.village || a.municipality || a.hamlet || citta.value.trim(),
      nazione: a.country || nazione.value.trim(), lat: r.lat, lng: r.lon, circa: circa
    };
  }

  function scegli(p) {
    indirizzo.value = p.via; citta.value = p.citta; nazione.value = p.nazione;
    $('lat').value = p.lat; $('lng').value = p.lng; $('circa').value = p.circa;
    indirizzo.setCustomValidity('');
    svuota();
    dice('Trovato sulla mappa: ' + p.via + ', ' + p.citta + '.');
    indirizzo.focus();
  }

  function cerca() {
    var scritto = indirizzo.value.trim();
    svuota();
    if (!citta.value.trim()) { dice('Scrivi prima la città.'); citta.focus(); return; }
    if (!scritto) { dice('Scrivi la via, poi premi Trova.'); indirizzo.focus(); return; }
    var questa = ++ricerca;
    trova.disabled = true;
    dice('Un momento, cerchiamo sulla mappa.');
    var q = [scritto, citta.value.trim(), nazione.value.trim()].filter(Boolean).join(', ');
    fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=6&accept-language=it&q=' + encodeURIComponent(q))
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (risultati) {
        if (questa !== ricerca) return;
        var visti = {};
        var posti = risultati.map(function (r) { return leggi(r, scritto); }).filter(function (p) {
          var k = p && [p.via, p.citta, p.nazione].join('|');
          if (!p || visti[k]) return false;
          return (visti[k] = true);
        });
        if (!posti.length) { dice('Non troviamo questa via sulla mappa. Controlla come è scritta e che la città sia giusta.'); return; }
        dice('Scegli il posto giusto:');
        lista.replaceChildren.apply(lista, posti.map(function (p) {
          var li = document.createElement('li'), b = document.createElement('button');
          b.type = 'button';
          b.textContent = [p.via, p.citta, p.nazione].join(', ') + (p.nome ? ' (' + p.nome + ')' : '');
          b.addEventListener('click', function () { scegli(p); });
          li.append(b);
          return li;
        }));
        lista.hidden = false;
      })
      .catch(function () { if (questa === ricerca) dice('La ricerca sulla mappa non risponde. Riprova tra poco.'); })
      .finally(function () { trova.disabled = false; });
  }

  [indirizzo, citta, nazione].forEach(function (c) {
    c.addEventListener('input', function () { ricerca++; svuota(); dice(''); daScegliere(); });
  });
  indirizzo.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !$('lat').value) { e.preventDefault(); if (!trova.disabled) cerca(); }
  });
  trova.addEventListener('click', cerca);
  daScegliere(); // anche quando il browser ripristina i campi
})();
