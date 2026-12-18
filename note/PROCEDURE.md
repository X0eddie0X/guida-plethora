# Procedure fatte a mano

Tutto quello che non si fa con il codice ma cliccando su GitHub, Google, il registrar del dominio o la dashboard.
Ricostruito dal repository e dalle note del progetto il 18 dicembre 2026. Dove un dettaglio non risulta, c'è scritto **(da verificare)**.

Per la prima installazione completa vale anche `GUIDA-PUBBLICAZIONE.md`. Qui ci sono le stesse cose più quelle venute dopo, e come si fanno le operazioni di tutti i giorni.

---

## 1. Pubblicare una modifica del sito

Il sito è la cartella `docs/` del ramo `main`. GitHub Pages la ripubblica da solo a ogni modifica.

**Da Claude Code o dal terminale**
1. Modifica i file dentro `docs/`.
2. Prova in locale (sezione 11).
3. `git add`, `git commit -m "frase che dice cosa cambia"`, `git push`.
4. Dopo uno o due minuti la modifica è su plethorabranches.com. Se non la vedi, ricarica con Ctrl+Shift+R (Cmd+Shift+R su Mac): il browser tiene in memoria la versione vecchia.

**Dal sito di GitHub** (per piccole correzioni di testo)
1. Apri il file su github.com, matita in alto a destra.
2. Modifica, poi **Commit changes**.
3. Prima di lavorare di nuovo da Claude Code, fai `git pull`, altrimenti le due versioni si scontrano.

Non mettere mai in `docs/` file che non devono essere pubblici: tutto quello che c'è dentro è visibile a chiunque.

## 2. Rendere il repository pubblico e attivare Pages (fatto una volta)

1. github.com → repository → **Settings → General → Danger Zone → Change visibility → Public**. Con il piano gratuito Pages funziona solo con i repository pubblici.
2. **Settings → Pages → Source: Deploy from a branch**, ramo **main**, cartella **/docs**, **Save**.
3. `docs/.nojekyll` deve restare: dice a GitHub di pubblicare i file così come sono.

## 3. Dominio personalizzato plethorabranches.com (fatto il 18 dicembre 2026)

Il file `docs/CNAME` contiene una sola riga: `plethorabranches.com`. È quello che dice a GitHub quale dominio usare. Non cancellarlo e non rinominarlo.

**Lato GitHub**
1. **Settings → Pages → Custom domain**: `plethorabranches.com`, **Save**. GitHub crea o aggiorna da solo `docs/CNAME` con un commit.
2. Aspetta che il controllo DNS diventi verde.
3. Spunta **Enforce HTTPS** (il certificato può richiedere fino a un giorno). **(da verificare se è già spuntato)**

**Lato registrar del dominio** (dove è stato comprato: **da verificare**)
Nella gestione DNS del dominio servono questi record:

| Tipo | Nome | Valore |
|---|---|---|
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| CNAME | www | plethorabranches.github.io |

Facoltativi, per IPv6: quattro record AAAA su `@` con `2606:50c0:8000::153`, `...8001::153`, `...8002::153`, `...8003::153`.
Togli eventuali record A o pagine di parcheggio messi dal registrar, altrimenti il dominio punta in due posti.

**Se il dominio smette di funzionare**
- In Settings → Pages controlla il messaggio accanto al dominio.
- Il 18 dicembre il file `CNAME` è stato creato, cancellato e ricreato in pochi minuti dal sito di GitHub: è il modo per forzare GitHub a ricontrollare il dominio. Si può rifare togliendo e rimettendo il dominio in Settings → Pages.
- Le modifiche ai DNS possono richiedere da pochi minuti a 48 ore.
- Il dominio va **rinnovato ogni anno** dal registrar: segnati la scadenza **(da verificare)**. Se scade, il sito resta raggiungibile solo da plethorabranches.github.io/guida-plethora.

## 4. Riavviare la pubblicazione se Pages si blocca

Se una modifica non compare dopo 10 minuti:
1. github.com → repository → **Actions**: guarda se l'ultima "pages build and deployment" è rossa e leggi l'errore.
2. Per ripartire basta un commit qualsiasi. Il 13 dicembre è stato fatto con un commit vuoto:
   `git commit --allow-empty -m "Riavvia la pubblicazione su GitHub Pages"` e poi `git push`.

## 5. Il foglio Google (fatto una volta)

1. Su Google Drive crea un foglio chiamato "PLETHORA". Il link non risulta nel repository: tienilo nei preferiti **(da verificare dove)**.
2. Due schede chiamate esattamente **Racconti** e **Feedback**. Le colonne le crea lo script.
3. **Non condividere il foglio**: contiene le email di chi scrive.

Le colonne si possono spostare, ma **non rinominare**: lo script le trova per titolo. L'elenco è in `apps-script/Code.gs` (`COL_RACCONTI`, `COL_FEEDBACK`).

## 6. Installare o aggiornare Apps Script

**Prima installazione (fatta)**
1. Nel foglio: **Estensioni → Apps Script**.
2. Sostituisci `Code.gs` con il contenuto di `apps-script/Code.gs`.
3. **+ → Script** → `Redazione`, incolla `apps-script/Redazione.gs`.
4. **+ → HTML** → `Admin`, incolla `apps-script/Admin.html`.
5. Scegli la funzione **prepara** e premi **Esegui**. Accetta i permessi (lo script è tuo). Crea colonne e 15 luoghi della redazione. Si può rilanciare: non crea doppioni.
6. **Esegui il deployment → Nuovo deployment → App web**, due volte:

| Nome | Esegui come | Chi può accedere | A cosa serve |
|---|---|---|---|
| Pubblico | Me | Chiunque | Riceve i moduli, dà al sito i luoghi approvati senza email |
| Admin | Me | Solo io | Dashboard, si apre con l'indirizzo seguito da `?admin=1` |

**Ogni volta che cambia un file in `apps-script/`**
Lo script nel foglio **non** si aggiorna da solo con GitHub.
1. Copia il file nuovo dal repository e incollalo al posto del vecchio nell'editor di Apps Script. Salva.
2. **Esegui il deployment → Gestisci deployment**, matita su **Pubblico** → Versione: **Nuova versione** → **Esegui il deployment**.
3. Lo stesso per **Admin**.
4. Così gli indirizzi `/exec` restano uguali e `config.js` non va toccato. Se invece crei un "Nuovo deployment", l'indirizzo cambia e va rifatta la sezione 7.
5. Se lo script chiede nuovi permessi, accettali dall'editor eseguendo una funzione qualsiasi (per esempio `prepara`).

## 7. Collegare il sito allo script (fatto il 13 dicembre 2026)

1. Copia l'indirizzo del deployment **Pubblico** (finisce con `/exec`).
2. Incollalo in `docs/js/config.js` alla voce `endpoint`. Pubblica (sezione 1).
3. Da quel momento il sito mostra i luoghi approvati nel foglio. Se Google non risponde, mostra i 15 luoghi di `docs/data/luoghi.js`.

Lo stesso file ha la voce `instagram`: finché è vuota il collegamento non si vede. Da compilare con l'indirizzo completo del profilo.

## 8. Moderare i racconti (ogni volta che ne arriva uno)

1. Apri la dashboard: indirizzo del deployment **Admin** + `?admin=1`. Funziona solo con l'account Google proprietario.
2. Leggi il racconto. Scegli **Tipo di luogo** e **Quartiere**.
3. **Approva e pubblica**. Le coordinate arrivano già dal modulo. Se mancano, lo script le cerca con Google Maps.
4. Se il segnaposto è nel posto sbagliato: su Google Maps tasto destro sul punto giusto, clic sulle coordinate per copiarle, incolla latitudine e longitudine nella dashboard, approva di nuovo.
5. **Scarta** se non va bene, **Rimetti da leggere** per decidere dopo.
6. Un racconto senza consenso non si può approvare: lo script lo blocca.
7. Ricarica il sito per vedere la scheda.

**Schede più curate**: nel foglio, per ogni luogo, puoi scrivere a mano **Riassunto** (testo breve della scheda), **Da sapere** e **Parole chiave** (aiutano la ricerca).

**Feedback**: nella stessa dashboard, scheda Feedback. Segnali come letti quelli già visti.

## 9. Pulizia promessa dalla privacy (una volta al mese)

La pagina `privacy.html` promette:
- racconti non pubblicati e messaggi di feedback cancellati entro 12 mesi;
- email cancellate entro 12 mesi dall'invio;
- risposta entro un mese alle richieste scritte a info.plethora1@gmail.com.

Quindi, una volta al mese, nel foglio:
1. Scheda **Racconti**: cancella le righe **Scartato** o **Da leggere** più vecchie di 12 mesi. Nei racconti approvati più vecchi di 12 mesi svuota la cella **Email (privata)**.
2. Scheda **Feedback**: cancella le righe più vecchie di 12 mesi.
3. Controlla la casella info.plethora1@gmail.com per richieste di cancellazione. Per togliere un racconto pubblicato: Stato → Scartato dalla dashboard, poi cancella la riga.
4. Se cambi cosa raccogli (per esempio le foto), aggiorna prima `privacy.html` e la data in fondo.

## 10. Aggiungere o correggere i luoghi della redazione

I 15 luoghi iniziali stanno in `data/luoghi.json`.
1. Modifica `data/luoghi.json`.
2. Lancia `python3 scripts/aggiorna-dati.py`. Rigenera `docs/data/luoghi.js` (riserva del sito) e `apps-script/Redazione.gs`.
3. Pubblica il sito (sezione 1).
4. Copia il nuovo `Redazione.gs` nell'editor di Apps Script ed esegui **prepara**: aggiunge al foglio solo i luoghi nuovi.
5. Le correzioni a luoghi già nel foglio vanno fatte direttamente nel foglio: `prepara` non sovrascrive.

Per i luoghi normali non serve: arrivano dal modulo e si approvano dalla dashboard.

## 11. Vedere il sito in locale

- Dal terminale: `python3 -m http.server 8000 -d docs`, poi http://localhost:8000.
- Oppure doppio clic su `docs/index.html` (alcune parti funzionano solo con il comando sopra).
- In locale i moduli scrivono nel **foglio vero**: per le prove, scarta poi i racconti dalla dashboard.

## 12. Cambiare il design

1. Il design approvato è su Claude Design. Le copie sono in `design/*.dc.html`, solo come riferimento.
2. Fai la modifica su Claude Design, esporta, sostituisci il file in `design/`.
3. Chiedi a Claude Code di riportare la modifica in `docs/` come HTML/CSS/JS normali. I file `.dc.html` non si pubblicano.
4. Rispetta il sistema di design di `CLAUDE.md`.

## 13. Copia di sicurezza (consigliata, una volta al mese)

Il sito è già salvato su GitHub. Il foglio no.
- Nel foglio: **File → Crea una copia**, oppure **File → Scarica → Microsoft Excel**. Tieni la copia privata: contiene email.
- Lo script è già nel repository (`apps-script/`), purché ogni modifica sia passata da qui prima di essere incollata.
