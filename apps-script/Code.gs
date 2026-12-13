/**
 * PLETHORA · La guida
 * Legge i fogli riempiti da Tally, dà ai lettori i luoghi approvati (JSON)
 * e a chi amministra la dashboard (indirizzo privato + ?admin=1).
 * Istruzioni: GUIDA-PUBBLICAZIONE.md
 */
const FOGLIO_RACCONTI = 'Racconti';
const FOGLIO_FEEDBACK = 'Feedback';

// Campo interno → titoli di colonna accettati. Il primo è quello usato per creare la colonna.
const COL_RACCONTI = {
  data: ['Data', 'Submitted at', 'Created at'],
  nome: ['Nome del luogo', 'Come si chiama'],
  citta: ['Città', 'Città o paese'],
  nazione: ['Nazione'],
  indirizzo: ['Indirizzo o zona'],
  testo: ['Racconto', "Raccontaci com'è andata"],
  tempo: ['Tempo da dedicargli', 'Quanto tempo dedicargli'],
  periodo: ['Periodo migliore', 'Il periodo migliore'],
  consiglio: ['Consiglio segreto', 'Il consiglio segreto'],
  firma: ['Firma', 'Come vuoi firmarti'],
  consenso: ['Consenso'],
  stato: ['Stato'],
  tipo: ['Tipo di luogo'],
  quartiere: ['Quartiere'],
  lat: ['Lat'],
  lng: ['Lng'],
  riassunto: ['Riassunto'],
  info: ['Da sapere'],
  chiavi: ['Parole chiave'],
  id: ['Id PLETHORA']
};
const COL_FEEDBACK = {
  data: ['Data', 'Submitted at', 'Created at'],
  tema: ['Di cosa si tratta'],
  testo: ['Cosa vorresti che ci fosse'],
  destinazione: ['Destinazione', 'Una destinazione che ti piacerebbe vedere nella guida'],
  letto: ['Letto'],
  id: ['Id PLETHORA']
};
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
  [[FOGLIO_RACCONTI, COL_RACCONTI], [FOGLIO_FEEDBACK, COL_FEEDBACK]].forEach(function (f) {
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
    const nomi = schema[k].map(norm_);
    let i = titoli.findIndex(function (t) { return nomi.indexOf(t) !== -1; });
    // Tally può allungare il titolo delle caselle: "Consenso (Acconsento...)".
    if (i === -1 && k === 'consenso') i = titoli.findIndex(function (t) { return t.indexOf('consenso') === 0; });
    if (i !== -1) col[k] = i + 1;
    else if (crea) { col[k] = ++ultima; foglio.getRange(1, ultima).setValue(schema[k][0]); }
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
        t.foglio.getRange(r._riga, t.col.id).setValue('p-' + Utilities.getUuid().slice(0, 8));
      }
    });
  });
}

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
