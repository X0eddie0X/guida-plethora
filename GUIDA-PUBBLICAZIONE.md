# Pubblicare la guida, passo passo

Tutto gratuito. Servono un account Google e uno GitHub.
Il sito funziona già dopo il passo 1. I passi 2-4 collegano i moduli e la dashboard.

## 1. Mettere il sito online (GitHub Pages)
1. Su github.com apri il repository: **Settings → General → Danger Zone → Change visibility → Public**. Con il piano gratuito Pages funziona solo con i repository pubblici.
2. **Settings → Pages → Source: Deploy from a branch**, ramo **main**, cartella **/docs**, **Save**.
3. Dopo un minuto o due l'indirizzo del sito compare in cima alla stessa pagina.

Da qui in poi, ogni modifica inviata a GitHub aggiorna il sito da sola.

## 2. Creare il foglio
1. Crea un foglio Google chiamato "PLETHORA".
2. Crea due schede chiamate esattamente **Racconti** e **Feedback**. Lasciale vuote: le colonne le crea lo script.

Non condividere il foglio: conterrà le email di chi scrive.

## 3. Installare lo script
1. Nel foglio: **Estensioni → Apps Script**.
2. Cancella quello che c'è nel file `Codice.gs` (o `Code.gs`) e incolla il contenuto di `apps-script/Code.gs`.
3. Con **+ → Script** crea `Redazione` e incolla `apps-script/Redazione.gs`.
4. Con **+ → HTML** crea `Admin` e incolla `apps-script/Admin.html` al posto di quello che c'è.
5. Salva, scegli la funzione **prepara** in alto e premi **Esegui**. Google chiede i permessi: lo script è tuo, accetta. Nel foglio compaiono le colonne e i 15 luoghi della redazione.
6. **Esegui il deployment → Nuovo deployment → App web**, due volte:

| | Esegui come | Chi può accedere | A cosa serve |
|---|---|---|---|
| **Pubblico** | Me | Chiunque | Riceve i moduli e dà al sito i luoghi approvati, senza email |
| **Admin** | Me | Solo io | La tua dashboard |

La dashboard si apre con l'indirizzo **Admin** seguito da `?admin=1`. Salvalo nei preferiti.

Se in futuro cambi lo script: **Gestisci deployment → Modifica → Nuova versione**, per tutti e due.

## 4. Collegare il sito
Apri `docs/js/config.js` e compila:
- `endpoint`: l'indirizzo del deployment **Pubblico**, che finisce con `/exec`.
- `instagram`: l'indirizzo del profilo. Finché è vuoto, il collegamento non si vede.

Invia la modifica a GitHub. Poi prova tutto il giro: manda un racconto dal sito, approvalo dalla dashboard, ricarica il sito.

## Buono a sapersi
- **Il foglio comanda.** Dopo il passo 4 il sito mostra ciò che è approvato nel foglio. I 15 luoghi in `docs/data/luoghi.js` restano come riserva, se Google non risponde.
- **Messaggi spazzatura.** Il modulo ha un campo trappola e accetta al massimo 30 invii ogni 10 minuti. Nulla va sul sito senza la tua approvazione.
- **Indirizzi.** Chi scrive deve scegliere una via che esiste su OpenStreetMap, quindi il racconto arriva già con le coordinate. Nella dashboard puoi correggerle: in Google Maps, tasto destro sul punto.
- **Schede più curate.** Nel foglio puoi riempire a mano "Riassunto" (il testo breve della scheda), "Da sapere" e "Parole chiave" (aiutano la ricerca).
- **Privacy.** Il modulo raccoglie email e manda gli indirizzi cercati a OpenStreetMap: prima di aprire il sito al pubblico serve una breve informativa privacy.
