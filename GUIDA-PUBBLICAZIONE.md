# Pubblicare la guida, passo passo

Tutto gratuito. Servono un account Google, uno Tally e uno GitHub.
Il sito funziona già dopo il passo 1. I passi 2-5 collegano i moduli e la dashboard.

## 1. Mettere il sito online (GitHub Pages)
1. Su github.com apri il repository: **Settings → General → Danger Zone → Change visibility → Public**. Con il piano gratuito Pages funziona solo con i repository pubblici.
2. **Settings → Pages → Source: Deploy from a branch**, ramo **main**, cartella **/docs**, **Save**.
3. Dopo un minuto o due l'indirizzo del sito compare in cima alla stessa pagina.

Da qui in poi, ogni modifica inviata a GitHub aggiorna il sito da sola.

## 2. Creare il foglio
1. Crea un foglio Google, per esempio "PLETHORA".
2. Crea due schede chiamate esattamente **Racconti** e **Feedback**. Lasciale vuote.

## 3. Creare i moduli Tally
Dai alle domande esattamente questi titoli: lo script riconosce le colonne dal titolo.

**Modulo "Racconta un luogo"**

| Titolo della domanda | Tipo | Obbligatoria |
|---|---|---|
| Nome del luogo | Risposta breve | sì |
| Città | Risposta breve | sì |
| Nazione | Risposta breve | sì |
| Indirizzo o zona | Risposta breve | sì |
| Racconto | Risposta lunga | sì |
| Tempo da dedicargli | Menu a tendina: Il tempo di un caffè, Qualche ora, Una giornata intera, Un weekend o più | no |
| Periodo migliore | Risposta breve | no |
| Consiglio segreto | Risposta breve | no |
| Firma | Risposta breve | no |
| Email | Email | no |
| Consenso | Casella: "Acconsento alla pubblicazione del mio racconto nella guida di PLETHORA." | sì |

**Modulo "Cosa manca alla guida"** (anonimo: non aggiungere nome né email)

| Titolo della domanda | Tipo | Obbligatoria |
|---|---|---|
| Di cosa si tratta | Caselle: Nuove destinazioni, Itinerari pronti, Più foto, Mappa e ricerca, Salvare i preferiti, Altro | no |
| Cosa vorresti che ci fosse | Risposta lunga | sì |
| Destinazione | Risposta breve | no |

Per ciascun modulo:
1. **Publish**.
2. **Integrations → Google Sheets**: scegli il foglio già creato e la scheda giusta.
3. Invia una risposta di prova e controlla che arrivi nel foglio, con i titoli nella prima riga.

Fai questa prova **prima** del passo 4: così le colonne di Tally vengono create per prime.

## 4. Installare la dashboard (Apps Script)
1. Nel foglio: **Estensioni → Apps Script**.
2. Incolla il contenuto di `apps-script/Code.gs` nel file `Code.gs` (in italiano si chiama `Codice.gs`).
3. Con **+ → Script** crea `Redazione` e incolla `apps-script/Redazione.gs`.
4. Con **+ → HTML** crea `Admin` e incolla `apps-script/Admin.html`.
5. Salva, scegli la funzione **prepara** e premi **Esegui**. Google chiede i permessi: lo script è tuo, accetta. Vengono aggiunte le colonne che mancano e i 15 luoghi della redazione.
6. **Esegui il deployment → Nuovo deployment → App web**, due volte:

| | Esegui come | Chi può accedere | A cosa serve |
|---|---|---|---|
| **Pubblico** | Me | Chiunque | Dà al sito i luoghi approvati, senza email |
| **Admin** | Me | Solo io | La tua dashboard |

La dashboard si apre con l'indirizzo **Admin** seguito da `?admin=1`. Salvalo nei preferiti.

Se in futuro cambi lo script: **Gestisci deployment → Modifica → Nuova versione**, per tutti e due.

## 5. Collegare il sito
Apri `docs/js/config.js` e compila:
- `tallyRacconto` e `tallyFeedback`: il codice in fondo all'indirizzo dei moduli. In `https://tally.so/r/abc123` è `abc123`.
- `endpoint`: l'indirizzo del deployment **Pubblico**, che finisce con `/exec`.
- `instagram`: l'indirizzo del profilo. Finché è vuoto, il collegamento non si vede.

Invia la modifica a GitHub. Poi prova tutto il giro: manda un racconto dal sito, approvalo dalla dashboard, ricarica il sito.

## Buono a sapersi
- **Il foglio comanda.** Dopo il passo 5 il sito mostra ciò che è approvato nel foglio. I 15 luoghi in `docs/data/luoghi.js` restano come riserva, se Google non risponde.
- **Segnaposto.** All'approvazione le coordinate si trovano da sole dall'indirizzo. Se non si trovano, scrivile a mano nella dashboard: in Google Maps, tasto destro sul punto.
- **Schede più curate.** Nel foglio puoi riempire a mano "Riassunto" (il testo breve della scheda), "Da sapere" e "Parole chiave" (aiutano la ricerca).
- **Privacy.** Il modulo raccoglie email: prima di aprire il sito al pubblico serve una breve informativa privacy.
