# Kıssa ressamı

Kıssa resimleri koddan çizilir (telifsiz). Her sahne `SAHNE[id]()` → `{ arka, on, isik, parca, odak }`.

    cd frontend/scripts/kissa-ressam
    python3 ciz.py kandil,tuz out      # out/<id>.webp, <id>-arka.webp, <id>-on.webp, meta-*.json
    cp out/*.webp ../../public/kissa/

Yeni kıssa: `sahne2.js` içine bir sahne ekle, çiz, meta'daki isik/parca/odak değerlerini
`src/data/kissaGorsel.js` içine ekle. Ses kaydı için `src/data/sesKatalogu.js` → `'kissa:<id>'`.
