#!/usr/bin/env python3
"""Da data/luoghi.json genera i file usati dal sito e da Apps Script.

Si lancia dopo ogni modifica a data/luoghi.json:
    python3 scripts/aggiorna-dati.py
"""
import json
from pathlib import Path

radice = Path(__file__).resolve().parent.parent
luoghi = json.loads((radice / "data/luoghi.json").read_text(encoding="utf-8"))
pubblici = [
    {k: v for k, v in p.items() if k not in ("img", "alt", "status")}
    for p in luoghi
    if p.get("status") == "approvato"
]
testo = json.dumps(pubblici, ensure_ascii=False, indent=1)
nota = "// Generato da scripts/aggiorna-dati.py: modifica data/luoghi.json, non questo file.\n"

(radice / "docs/data/luoghi.js").write_text(
    nota + "window.PLETHORA_LUOGHI = " + testo + ";\n", encoding="utf-8")
(radice / "apps-script/Redazione.gs").write_text(
    nota + "const LUOGHI_REDAZIONE = " + testo + ";\n", encoding="utf-8")
print(f"{len(pubblici)} luoghi aggiornati.")
