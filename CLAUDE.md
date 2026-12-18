# PLETHORA · La guida — istruzioni per Claude Code

## Leggi prima
- `note/CONTESTO.md` — chi è Edoardo, cos'è PLETHORA, decisioni prese in ordine, stato attuale e punti aperti.
- `note/PROCEDURE.md` — tutto quello che si fa a mano (GitHub, dominio, foglio, Apps Script, dashboard, privacy).

Il sito è online su **https://plethorabranches.com** (GitHub Pages, cartella `docs/`, file `docs/CNAME`).
Il repository è pubblico: niente dati personali, password o chiavi nei file. Tutto ciò che sta in `docs/` è pubblicato.
Quando cambi un file in `apps-script/`, ricorda a Edoardo di incollarlo nel foglio e fare "Nuova versione" (PROCEDURE, sezione 6).
A fine sessione aggiorna `note/CONTESTO.md` (decisioni e stato) e, se è nata una nuova operazione manuale, `note/PROCEDURE.md`.

## Cos'è
Una guida collaborativa di luoghi "da vivere con calma" (caffè, enoteche, librerie, parchi, viste), a casa e in viaggio. Gli utenti raccontano un luogo con un modulo; l'admin (Edoardo) approva; i luoghi approvati compaiono sul sito con scheda, mappa e filtri.

"Vivere lento" è una metafora: non vuol dire andare piano, vuol dire esserci, guardare, dare tempo alle cose.

## Vincolo principale
**Tutto deve restare gratuito.** Niente piani a pagamento, niente WordPress, niente servizi con prova a tempo.

## Architettura scelta (tutta gratuita)
1. **Sito pubblico statico**: HTML, CSS e JS semplici (niente framework obbligatorio), pubblicato su **GitHub Pages**.
2. **Mappa vera**: Leaflet + tile di OpenStreetMap. Mostra solo i luoghi approvati, ricerca per città.
3. **Moduli**: "Racconta un luogo" e "Cosa manca alla guida" (anonimo, senza nome né email) sono pagine del sito e inviano alla web app Apps Script (`doPost`). Niente Tally, per scelta di Edoardo (13 dicembre 2026). L'indirizzo del racconto deve esistere sulla mappa: si sceglie da una ricerca OpenStreetMap (Nominatim, solo su richiesta: il servizio vieta il completamento automatico).
4. **Archivio**: **Google Sheets**. Un foglio "Racconti", uno "Feedback", scritti da Apps Script.
5. **Dashboard admin**: web app **Google Apps Script** legata al foglio, distribuita con accesso "Solo io". Replica `design/admin.dc.html`: lista, dettaglio, Approva e pubblica / Scarta / Rimetti da leggere, tipo di luogo, quartiere, scheda Feedback.
6. **Il sito legge i dati approvati** dal foglio (endpoint JSON pubblico esposto dalla stessa Apps Script, solo righe con Stato = Approvato, solo campi pubblici: mai l'email).
7. **Coordinate**: alla approvazione, Apps Script converte l'indirizzo in lat/lng (`Maps.newGeocoder()`, gratuito in Apps Script) e le scrive nel foglio; l'admin può correggerle a mano.

## Colonne del foglio "Racconti"
Data · Nome del luogo · Città · Nazione · Indirizzo o zona · Racconto · Tempo da dedicargli · Periodo migliore · Consiglio segreto · Firma · Email (privata) · Consenso · **Stato** (Da leggere / Approvato / Scartato) · **Tipo di luogo** · **Quartiere** · Lat · Lng

## Cosa c'è in questa cartella
- `design/*.dc.html` — il design approvato su Claude Design (riferimento visivo e di comportamento). Sono file di un formato interno: **non vanno pubblicati così**, vanno riscritti come HTML/CSS/JS normali. La logica JS dentro `<script type="text/x-dc">` mostra ricerca, filtri, pannello racconto, dashboard.
  - `home.dc.html` — home: apertura, mappa, ricerca a frase libera interpretata + "Prova con", filtro per destinazione, schede racconti, riquadro valori, invito, footer.
  - `racconta.dc.html` — modulo racconto.
  - `feedback.dc.html` — feedback anonimo.
  - `admin.dc.html` — dashboard admin (dati di esempio).
- `data/luoghi.json` — i 15 luoghi della redazione (11 Roma, Parigi, Nizza, Barcellona, Londra) da caricare come righe già approvate. **Verificare le coordinate dei luoghi fuori Roma** prima di pubblicare.

## Sistema di design (rispettarlo sempre)
- Atmosfera: calda, editoriale, calma, artigianale. Rivista indipendente su carta opaca. Mai tech, mai "startup".
- Colori: Carta #F4EFE8 (sfondo) · Marrone #4A3B2F (testo, titoli) · Salvia #6E7A67 (accento, bottone principale) · Crema #EAE3D9 (sezioni alternate) · Sabbia #BDAF9E (linee, bordi) · Bianco caldo #FBF9F6 (schede) · Legno #8C735C (solo segnaposto foto). Niente nero o bianco puro, niente gradienti decorativi.
- Font: titoli Cormorant Garamond 500, testo Jost 300 18px interlinea 1.7. Etichette Jost 12px maiuscolo spaziatura 0.25em in Salvia. PLETHORA sempre maiuscolo, spaziatura 0.3em.
- Bottoni rettangolari, angoli vivi, testo maiuscolo spaziato. Schede senza ombre né arrotondamenti. Filtri a pillole con bordo Sabbia, attiva piena Salvia.
- Niente emoji, niente punti esclamativi, frasi brevi. Alternare "luogo" e "posto". Niente valutazioni (né stelle né foglie).
- Immagine delle schede: per ora un riquadro basso con il simbolo dell'albero a tratto sottile. Gli utenti non caricano foto.
- Mobile first, accessibile (contrasto, tastiera, testi alternativi), movimento lento e discreto, rispetta "riduci movimento".

## Stato (18 dicembre 2026)
Fatti: sito statico in `docs/`, mappa Leaflet, codice Apps Script con dashboard ed endpoint, foglio collegato (`docs/js/config.js`), pagina privacy, dominio plethorabranches.com.
Punti aperti (dettagli in `note/CONTESTO.md`): foto dei luoghi da confermare con Edoardo, collegamento Instagram da compilare, coordinate fuori Roma da verificare, HTTPS forzato da controllare.
