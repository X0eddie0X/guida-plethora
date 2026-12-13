/**
 * PLETHORA · La guida
 * Riceve i moduli del sito e li scrive nel foglio, dà ai lettori i luoghi approvati (JSON)
 * e a chi amministra la dashboard (indirizzo privato + ?admin=1).
 * Istruzioni: GUIDA-PUBBLICAZIONE.md
 */
const FOGLIO_RACCONTI = 'Racconti';
const FOGLIO_FEEDBACK = 'Feedback';

// Campo interno → titolo della colonna nel foglio. L'ordine delle colonne si può cambiare, i titoli no.
const COL_RACCONTI = {
  data: 'Data', nome: 'Nome del luogo', citta: 'Città', nazione: 'Nazione', indirizzo: 'Indirizzo o zona',
  testo: 'Racconto', tempo: 'Tempo da dedicargli', periodo: 'Periodo migliore', consiglio: 'Consiglio segreto',
  firma: 'Firma', consenso: 'Consenso', stato: 'Stato', tipo: 'Tipo di luogo', quartiere: 'Quartiere',
  lat: 'Lat', lng: 'Lng', riassunto: 'Riassunto', info: 'Da sapere', chiavi: 'Parole chiave', id: 'Id PLETHORA'
};
// L'email sta a parte: si scrive nel foglio ma non si legge mai, né per il sito né per la dashboard.
const COL_RACCONTI_EMAIL = Object.assign({}, COL_RACCONTI, { email: 'Email (privata)' });
const COL_FEEDBACK = {
  data: 'Data', tema: 'Di cosa si tratta', testo: 'Cosa vorresti che ci fosse', destinazione: 'Destinazione',
  letto: 'Letto', id: 'Id PLETHORA'
};
// Moduli del sito: foglio, campi accettati con lunghezza massima, campi obbligatori.
const MODULI = {
  racconto: {
    foglio: FOGLIO_RACCONTI, colonne: COL_RACCONTI_EMAIL,
    campi: { nome: 120, citta: 80, nazione: 80, indirizzo: 200, testo: 5000, tempo: 60, periodo: 120, consiglio: 500, firma: 60, email: 200, consenso: 5 },
    obbligatori: ['nome', 'citta', 'nazione', 'indirizzo', 'testo', 'consenso']
  },
  feedback: {
    foglio: FOGLIO_FEEDBACK, colonne: COL_FEEDBACK,
    campi: { tema: 200, testo: 5000, destinazione: 200 },
    obbligatori: ['testo']
  }
};
const MASSIMO_INVII = 30; // ogni 10 minuti, in tutto
const STATI = ['Da leggere', 'Approvato', 'Scartato'];

/* ---------- Pagine ---------- */

function doGet(e) {
  if (e && e.parameter && e.parameter.admin) {
    if (!sonoIo_()) return ContentService.createTextOutput('Accesso riservato.');
    return HtmlService.createHtmlOutputFromFile('Admin')
      .setTitle('Admin · PLETHORA')
      .addMetaTag('viewport', 'width=device-width, initial-scale=1');
  }
  return ContentService.createTextOutput(JSON.stringify(luoghiPubblici_()))
    .setMimeType(ContentService.MimeType.JSON);
}

/** Riceve un modulo del sito. Il racconto entra sempre come "Da leggere". */
function doPost(e) {
  let esito;
  try { esito = ricevi_(JSON.parse(e.postData.contents)); }
  catch (err) {
    console.error(err);
    esito = { ok: false, errore: 'Qualcosa non ha funzionato. Il testo è ancora qui: riprova tra poco.' };
  }
  return ContentService.createTextOutput(JSON.stringify(esito)).setMimeType(ContentService.MimeType.JSON);
}

function ricevi_(dati) {
  if (dati.sito) return { ok: true }; // campo nascosto: lo riempiono solo i programmi automatici
  const m = Object.prototype.hasOwnProperty.call(MODULI, dati.modulo) && MODULI[dati.modulo];
  if (!m) throw new Error('Modulo sconosciuto.');
  const racconto = m.foglio === FOGLIO_RACCONTI;
  const valori = {};
  Object.keys(m.campi).forEach(function (k) {
    valori[k] = (typeof dati[k] === 'string' ? dati[k] : '').trim().slice(0, m.campi[k]);
  });
  if (m.obbligatori.some(function (k) { return !valori[k]; })) {
    return { ok: false, errore: 'Manca qualcosa: controlla i campi e riprova.' };
  }
  const posto = racconto ? { lat: coordinata_(dati.lat, 90), lng: coordinata_(dati.lng, 180) } : {};
  if (racconto && (posto.lat === '' || posto.lng === '')) {
    return { ok: false, errore: 'Cerca la via con Trova e scegli il posto dalla lista.' };
  }
  const id = /^p-[a-z0-9]{8,30}$/.test(dati.id) ? dati.id : nuovoId_();

  return conBlocco_(function () {
    const t = leggi_(m.foglio, racconto ? COL_RACCONTI : COL_FEEDBACK);
    if (t.righe.some(function (r) { return String(r.id) === id; })) return { ok: true }; // già arrivato
    const cache = CacheService.getScriptCache();
    const invii = Number(cache.get('invii') || 0);
    if (invii >= MASSIMO_INVII) return { ok: false, errore: 'Stanno arrivando molti messaggi. Il testo è ancora qui: riprova tra qualche minuto.' };
    cache.put('invii', String(invii + 1), 600);

    if (racconto && dati.circa) precisa_(posto, valori);
    const col = colonne_(t.foglio, m.colonne, true);
    const riga = new Array(t.foglio.getLastColumn()).fill('');
    // L'apostrofo fa trattare tutto come testo: nessuna formula e nessuna data inventata dal foglio.
    Object.keys(valori).forEach(function (k) { if (valori[k]) riga[col[k] - 1] = "'" + valori[k]; });
    Object.keys(posto).forEach(function (k) { riga[col[k] - 1] = posto[k]; });
    riga[col.data - 1] = new Date();
    riga[col.id - 1] = id;
    if (racconto) riga[col.stato - 1] = 'Da leggere';
    t.foglio.getRange(t.foglio.getLastRow() + 1, 1, 1, riga.length).setValues([riga]);
    return { ok: true };
  });
}

// OpenStreetMap conosce la via ma non il civico: si prova con Google, se cade vicino (circa 3 km).
function precisa_(posto, valori) {
  try {
    const p = coordinate_({ indirizzo: valori.indirizzo, citta: valori.citta, nazione: valori.nazione });
    if (p && Math.abs(p.lat - posto.lat) < 0.03 && Math.abs(p.lng - posto.lng) < 0.04) { posto.lat = p.lat; posto.lng = p.lng; }
  } catch (err) { console.warn(err); }
}

// Solo campi pubblici: l'email non viene mai nemmeno letta.
function luoghiPubblici_() {
  return leggi_(FOGLIO_RACCONTI, COL_RACCONTI).righe
    .filter(function (r) { return r.stato === 'Approvato' && r.nome && r.citta; })
    .sort(function (a, b) { return tempo_(b.data) - tempo_(a.data); })
    .map(function (r) {
      return {
        id: String(r.id || 'riga-' + r._riga), name: String(r.nome), cat: r.tipo, zona: r.quartiere,
        city: String(r.citta).trim(), country: r.nazione, addr: r.indirizzo, text: String(r.testo),
        breve: r.riassunto, info: r.info, kw: r.chiavi, tip: r.consiglio, time: r.tempo,
        period: r.periodo, autore: String(r.firma || 'Anonimo'), lat: r.lat, lng: r.lng
      };
    });
}

/* ---------- Dashboard: funzioni chiamate da Admin.html ---------- */

function elenco() {
  soloIo_();
  assegnaId_(FOGLIO_RACCONTI, COL_RACCONTI);
  const racconti = leggi_(FOGLIO_RACCONTI, COL_RACCONTI).righe.filter(function (r) { return r.nome; });
  let feedback = [];
  if (SpreadsheetApp.getActive().getSheetByName(FOGLIO_FEEDBACK)) {
    assegnaId_(FOGLIO_FEEDBACK, COL_FEEDBACK);
    feedback = leggi_(FOGLIO_FEEDBACK, COL_FEEDBACK).righe.filter(function (r) { return r.testo || r.tema || r.destinazione; });
  }
  return {
    racconti: racconti.sort(recenti_).map(perPagina_).map(function (r) {
      r.stato = STATI.indexOf(r.stato) === -1 ? 'Da leggere' : r.stato;
      return r;
    }),
    feedback: feedback.sort(recenti_).map(perPagina_)
  };
}

/** dati: { stato, tipo, quartiere, lat, lng }. Restituisce { racconto, messaggio }. */
function salvaRacconto(id, dati) {
  soloIo_();
  return conBlocco_(function () {
    const t = leggi_(FOGLIO_RACCONTI, COL_RACCONTI);
    const r = trova_(t, id);
    if (STATI.indexOf(dati.stato) === -1) throw new Error('Stato non valido.');
    const approva = dati.stato === 'Approvato';
    if (approva && t.col.consenso && /^(|no|false|falso)$/i.test(String(r.consenso).trim())) {
      throw new Error('Manca il consenso alla pubblicazione: questo racconto non si può approvare.');
    }
    const nuovo = {
      stato: dati.stato, tipo: String(dati.tipo || ''), quartiere: String(dati.quartiere || '').trim(),
      lat: coordinata_(dati.lat, 90), lng: coordinata_(dati.lng, 180)
    };
    if ((nuovo.lat === '') !== (nuovo.lng === '')) throw new Error('Scrivi sia la latitudine sia la longitudine, oppure nessuna delle due.');

    let messaggio = { 'Scartato': 'Scartato: non comparirà nella guida.', 'Da leggere': 'Rimesso tra i racconti da leggere.' }[dati.stato];
    if (approva) {
      if (nuovo.lat === '') {
        const p = coordinate_(r);
        if (p) { nuovo.lat = p.lat; nuovo.lng = p.lng; }
      }
      messaggio = nuovo.lat === ''
        ? 'Pubblicato, ma senza segnaposto: indirizzo non trovato. Scrivi latitudine e longitudine e approva di nuovo.'
        : 'Pubblicato: la scheda e il segnaposto sono nella guida.';
    }
    Object.keys(nuovo).forEach(function (k) {
      t.foglio.getRange(r._riga, t.col[k]).setValue(nuovo[k]);
      r[k] = nuovo[k];
    });
    return { racconto: perPagina_(r), messaggio: messaggio };
  });
}

function segnaFeedback(id, letto) {
  soloIo_();
  conBlocco_(function () {
    const t = leggi_(FOGLIO_FEEDBACK, COL_FEEDBACK);
    t.foglio.getRange(trova_(t, id)._riga, t.col.letto).setValue(letto ? 'Sì' : '');
  });
}

/* ---------- Da lanciare una volta dall'editor ---------- */

/** Crea fogli e colonne mancanti e carica i 15 luoghi della redazione. Si può rilanciare senza doppioni. */
function prepara() {
  const ss = SpreadsheetApp.getActive();
  [[FOGLIO_RACCONTI, COL_RACCONTI_EMAIL], [FOGLIO_FEEDBACK, COL_FEEDBACK]].forEach(function (f) {
    if (!ss.getSheetByName(f[0])) ss.insertSheet(f[0]);
    colonne_(ss.getSheetByName(f[0]), f[1], true);
  });
  const t = leggi_(FOGLIO_RACCONTI, COL_RACCONTI);
  const presenti = t.righe.map(function (r) { return String(r.id); });
  const nuove = LUOGHI_REDAZIONE.filter(function (p) { return presenti.indexOf(p.id) === -1; }).map(function (p) {
    const riga = new Array(t.foglio.getLastColumn()).fill('');
    const v = {
      data: new Date(), nome: p.name, citta: p.city, indirizzo: p.addr, testo: p.text, firma: p.autore,
      consenso: 'Sì', stato: 'Approvato', tipo: p.cat, quartiere: p.zona, lat: p.lat, lng: p.lng,
      riassunto: p.breve, info: p.info, chiavi: p.kw, id: p.id
    };
    Object.keys(v).forEach(function (k) { riga[t.col[k] - 1] = v[k]; });
    return riga;
  });
  if (nuove.length) t.foglio.getRange(t.foglio.getLastRow() + 1, 1, nuove.length, nuove[0].length).setValues(nuove);
  Logger.log('Pronto. Luoghi della redazione aggiunti: ' + nuove.length);
}

/* ---------- Strumenti interni ---------- */

// Nella distribuzione pubblica l'utente attivo è vuoto o diverso dal proprietario: niente dashboard.
function sonoIo_() {
  const chi = Session.getActiveUser().getEmail();
  return !!chi && chi === Session.getEffectiveUser().getEmail();
}
function soloIo_() { if (!sonoIo_()) throw new Error('Accesso riservato.'); }

function conBlocco_(fn) {
  const blocco = LockService.getScriptLock();
  blocco.waitLock(10000);
  try { return fn(); } finally { SpreadsheetApp.flush(); blocco.releaseLock(); }
}

function norm_(t) {
  return String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
}

/** Trova le colonne per titolo, in qualsiasi ordine. Con crea=true aggiunge a destra quelle che mancano. */
function colonne_(foglio, schema, crea) {
  const larghezza = foglio.getLastColumn();
  const titoli = larghezza ? foglio.getRange(1, 1, 1, larghezza).getValues()[0].map(norm_) : [];
  const col = {};
  let ultima = larghezza;
  Object.keys(schema).forEach(function (k) {
    const i = titoli.indexOf(norm_(schema[k]));
    if (i !== -1) col[k] = i + 1;
    else if (crea) { col[k] = ++ultima; foglio.getRange(1, ultima).setValue(schema[k]); }
  });
  return col;
}

function leggi_(nome, schema) {
  const foglio = SpreadsheetApp.getActive().getSheetByName(nome);
  if (!foglio) throw new Error('Manca il foglio "' + nome + '": lancia la funzione prepara.');
  const col = colonne_(foglio, schema, false);
  const n = foglio.getLastRow() - 1;
  const valori = n > 0 ? foglio.getRange(2, 1, n, foglio.getLastColumn()).getValues() : [];
  return {
    foglio: foglio, col: col,
    righe: valori.map(function (v, i) {
      const r = { _riga: i + 2 };
      Object.keys(schema).forEach(function (k) { r[k] = col[k] ? v[col[k] - 1] : ''; });
      return r;
    })
  };
}

function assegnaId_(nome, schema) {
  conBlocco_(function () {
    const t = leggi_(nome, schema);
    if (!t.col.id) throw new Error('Nel foglio "' + nome + '" mancano delle colonne: lancia la funzione prepara.');
    t.righe.forEach(function (r) {
      if (!r.id && (r.nome || r.testo || r.tema || r.destinazione)) {
        t.foglio.getRange(r._riga, t.col.id).setValue(nuovoId_());
      }
    });
  });
}

function nuovoId_() { return 'p-' + Utilities.getUuid().replace(/-/g, '').slice(0, 12); }

function trova_(t, id) {
  const r = t.righe.find(function (x) { return String(x.id) === String(id); });
  if (!r) throw new Error('Riga non trovata: ricarica la pagina.');
  return r;
}

function coordinata_(v, max) {
  const s = String(v == null ? '' : v).trim().replace(',', '.');
  if (!s) return '';
  const n = Number(s);
  if (!isFinite(n) || Math.abs(n) > max) throw new Error('Coordinata non valida: ' + v);
  return n;
}

function coordinate_(r) {
  const prove = [[r.nome, r.indirizzo, r.citta, r.nazione], [r.indirizzo, r.citta, r.nazione]];
  for (let i = 0; i < prove.length; i++) {
    if (!r.indirizzo) return null;
    const esito = Maps.newGeocoder().setLanguage('it').geocode(prove[i].filter(String).join(', '));
    // Un risultato grande come una città o una nazione non è un segnaposto.
    const buono = esito.status === 'OK' && esito.results.find(function (x) {
      return !x.types.some(function (t) { return /^(country|locality|administrative_area_level_\d)$/.test(t); });
    });
    if (buono) return buono.geometry.location;
  }
  return null;
}

function tempo_(d) { const t = new Date(d).getTime(); return isNaN(t) ? 0 : t; }
function recenti_(a, b) { return tempo_(b.data) - tempo_(a.data); }

// google.script.run non trasporta le date: diventano testo.
function perPagina_(r) {
  const o = {};
  Object.keys(r).forEach(function (k) { if (k !== '_riga') o[k] = r[k] instanceof Date ? '' : r[k]; });
  const t = tempo_(r.data);
  o.data = t ? Utilities.formatDate(new Date(t), 'Europe/Rome', 'd/M/yyyy') : '';
  return o;
}
