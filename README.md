# PLETHORA · La guida

## Vedere il sito
Doppio clic su `docs/index.html`.

Oppure, dal terminale di VS Code, `python3 -m http.server 8000 -d docs` e poi http://localhost:8000

## Metterlo online e collegare i moduli
Segui `GUIDA-PUBBLICAZIONE.md`.

## Struttura
- `docs/` — il sito da pubblicare: home con mappa, ricerca e racconti, `racconta.html`, `feedback.html`
- `docs/js/config.js` — i collegamenti da compilare (Apps Script, Instagram)
- `data/luoghi.json` — i 15 luoghi iniziali. Dopo una modifica lancia `python3 scripts/aggiorna-dati.py`
- `apps-script/` — ricezione dei moduli, dashboard admin e dati approvati, da incollare nel foglio Google
- `design/` — il design fatto su Claude Design (riferimento, non si pubblica)
- `CLAUDE.md` — istruzioni del progetto per Claude Code
- `note/CONTESTO.md` — decisioni prese, stato e punti aperti
- `note/PROCEDURE.md` — le operazioni da fare a mano (dominio, foglio, script, moderazione, privacy)

Online su https://plethorabranches.com
