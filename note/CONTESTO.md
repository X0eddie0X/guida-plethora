# Contesto del progetto

Da leggere all'inizio di ogni sessione, insieme a `CLAUDE.md`.
Aggiornato al 18 dicembre 2026.

> Il repository è **pubblico**. Qui c'è solo ciò che serve al progetto: niente dati personali, password, chiavi o indirizzi privati.

## Chi è Edoardo

- Edoardo Lionetti, Roma. Studente alla magistrale in Finanza alla Sapienza, lavora in parallelo.
- Si sta spostando verso il digital marketing e vuole lavorare da freelance. Si forma da autodidatta, con Claude come tutor che assegna e corregge progetti.
- PLETHORA è il suo progetto personale. Lo usa anche come caso pratico per il marketing.
- Ha poco tempo, a blocchi. Preferisce costanza quotidiana con poco tempo a lunghe sessioni.
- Il codice lo diverte, ma debug e configurazioni sono la parte che sopporta meno. Preferisce dedicarsi a marketing e funzionalità, non diventare sviluppatore web. Quindi: spiegazioni semplici, passi numerati, il meno possibile da configurare a mano.
- Scrive in italiano. Rispondergli in italiano.

## Cos'è PLETHORA

Un media sul "vivere lento", con un modello in tre livelli, in sequenza:

1. **Media**: Instagram @plethorabranches (post propri con una frase sopra, qualche reel), poi articoli e interviste.
2. **Community**: le persone contribuiscono, per esempio raccontando luoghi.
3. **Marketplace**: noleggio e baratto tra privati a Roma, poi artigiani del restauro e seconda mano.

Si passa al livello dopo solo quando i dati lo giustificano ("prima la cultura, poi il servizio"). Si valida spendendo pochissimo, a mano prima che con il software.

"Vivere lento" è una metafora del modo di vivere le cose: esserci, guardare, dare tempo. Non vuol dire lentezza letterale.

Contatto pubblico del progetto: info.plethora1@gmail.com (è anche il proprietario dei commit).

## Questa guida

**PLETHORA · La guida**: una guida collaborativa di luoghi da vivere con calma (caffè, enoteche, librerie, parchi, viste), a casa e in viaggio. Nel tempo deve diventare anche una guida di viaggi.

- Online su **https://plethorabranches.com** (GitHub Pages, repository `plethorabranches/guida-plethora`, cartella `docs/`). L'indirizzo `plethorabranches.github.io/guida-plethora` rimanda lì.
- Chi legge cerca luoghi sulla mappa e nei racconti. Chi vuole, racconta un luogo con un modulo. Edoardo approva dalla dashboard. Solo i racconti approvati compaiono.
- Feedback anonimo "Cosa manca alla guida".
- Pagina privacy pubblicata il 18 dicembre 2026.

È **separata** dal futuro sito principale di PLETHORA (baratto, seconda vita, ecc.), per scelta.

## Decisioni prese, in ordine

| Quando | Decisione | Perché |
|---|---|---|
| ott 2026 | Ritmo Instagram: un post al giorno, 1-2 reel a settimana | Costruire pubblico prima del sito |
| fine ott 2026 | Gli utenti segnalano luoghi, Edoardo li modera | La guida cresce con la community, ma resta curata |
| nov 2026 | Per il sito principale: WordPress per le parti standard, codice su misura solo per il baratto | Non vuole imparare a sviluppare pagine |
| dic 2026 | La guida è separata dal sito PLETHORA | Poterne cambiare il design liberamente |
| dic 2026 | Abbandonato WordPress per la guida (il sito di prova plethoraguide.wordpress.com non si usa più) | Il piano gratuito non bastava per mappa e segnalazioni |
| dic 2026 | **Solo strumenti gratuiti**, sempre | Vincolo di progetto, non negoziabile |
| dic 2026 | Design fatto su Claude Design, poi riscritto in HTML/CSS/JS semplice | I file `.dc.html` non si possono pubblicare così |
| dic 2026 | Sito statico su GitHub Pages + Google Sheets come archivio + Apps Script per moduli, dashboard e dati | Tutto gratuito, nessun server da gestire |
| dic 2026 | Mappa con Leaflet e OpenStreetMap | Gratuita e senza chiavi |
| 13 dic 2026 | Niente Tally: i moduli sono pagine del sito che scrivono nel foglio | Meno servizi esterni, design coerente |
| 13 dic 2026 | L'indirizzo del racconto si sceglie da una ricerca OpenStreetMap (Nominatim), solo premendo Trova | Il luogo deve esistere sulla mappa. Nominatim vieta il completamento automatico |
| 13 dic 2026 | Sito collegato al foglio (endpoint in `docs/js/config.js`) | Da qui il foglio comanda |
| 18 dic 2026 | Carosello dei racconti, pagina privacy, barra di scorrimento propria, "Cosa manca alla guida" in testata | Rifiniture dopo le prime prove |
| 18 dic 2026 | Dominio personalizzato plethorabranches.com | Indirizzo da comunicare su Instagram |

Nei testi: alternare "luoghi" e "posti". Niente emoji, niente punti esclamativi, niente valutazioni. Il resto del sistema di design è in `CLAUDE.md`.

## Stato al 18 dicembre 2026

Fatto:
- Sito online sul dominio, con mappa, ricerca, filtri, racconti, modulo racconto, feedback, privacy.
- Foglio Google e Apps Script installati, deployment pubblico collegato al sito.
- 15 luoghi della redazione (11 a Roma, poi Parigi, Nizza, Barcellona, Londra).

Punti aperti:
- **Foto dei luoghi.** In una sessione precedente Edoardo ha chiesto che ogni utente possa allegare foto. Il sito oggi non lo permette (riquadro con il simbolo dell'albero, come dice `CLAUDE.md`). Chiedergli se vuole ancora le foto prima di toccare questa parte: richiede uno spazio gratuito per i file (per esempio una cartella Google Drive scritta da Apps Script) e un aggiornamento della privacy.
- **Instagram nel sito.** `instagram` in `docs/js/config.js` è vuoto, quindi il collegamento non si vede. Il profilo è @plethorabranches: chiedere conferma dell'indirizzo e compilarlo.
- **Coordinate fuori Roma.** Verificare a mano i 4 luoghi fuori Roma, se non è già stato fatto.
- **HTTPS sul dominio.** Controllare che in Settings → Pages "Enforce HTTPS" sia attivo (vedi `note/PROCEDURE.md`, sezione 3).
- **Cancellazioni promesse dalla privacy.** Racconti non pubblicati, messaggi ed email vanno cancellati entro 12 mesi: serve un controllo periodico (sezione 9 delle procedure).

## Altri progetti collegati (non in questo repository)

- **Sito principale PLETHORA**: baratto stile Tinder (scambio solo con match e doppia conferma), "Seconda vita" come marketplace di artigiani del restauro, guide di viaggio a prezzo simbolico ricavate dalla guida, brochure e simbolo scaricabile per i luoghi della guida. Da fare dopo la guida.
- **Vinted** usato come negozio di PLETHORA per oggetti di seconda mano.
- **Loopa**: idea precedente di noleggio di attrezzatura fotografica a Roma. Il lavoro fatto può servire per il noleggio di PLETHORA.
