#!/usr/bin/env python3
"""
HadeethEnc.com'dan (Rowad Tercüme Merkezi'nin hadis ansiklopedisi) hadisleri indirir.

Her hadis için Arapça asıl, Türkçe ve İngilizce çeviri, derece (sıhhat), kaynak (tahrîc), şerh ve
faydalar gelir. Uygulama hadisi ELLE YAZMAZ ve ÇEVİRMEZ: hepsi buradan, değiştirilmeden alınır.

Kullanım (ağ erişimi olan bir makinede, backend/ klasöründen):
    python scripts/fetch_hadeethenc.py            # tr + en (Arapça her zaman)
    python scripts/fetch_hadeethenc.py tr         # yalnız Türkçe (Arapça ile)
    python scripts/fetch_hadeethenc.py --tazele   # önbelleği yok sayıp hepsini yeniden indir

Çıktı:  backend/data/hadeethenc/hadeethenc.json   (depoya girer)
Önbellek: backend/data/hadeethenc/_ham/<dil>/<id>.json  (depoya GİRMEZ; yarıda kalırsa kaldığı yerden sürer)
Sonra:  python frontend/scripts/build-packs.py     → frontend/public/packs/hadis_tr.json, hadis_en.json

HadeethEnc kullanım şartları (https://hadeethenc.com — Developers API):
  · Çeviri metni anlamı değişecek biçimde değiştirilmez; kaynak (HadeethEnc.com) açıkça belirtilir.
  · Hadis çevirileri ücretli duvarın / kilidin arkasına konmaz; içeriğin yanında uygunsuz reklam olmaz.
  · Sürüm bilgisi korunur, güncellemeler izlenir, çeviri notları HadeethEnc'e bildirilir.
"""

import json
import sys
import time
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

API = "https://hadeethenc.com/api/v1"
KOK = Path(__file__).resolve().parent.parent / "data" / "hadeethenc"
HAM = KOK / "_ham"
BEKLE = 0.12  # kaynağa yük bindirme


def get(yol: str, **q):
    url = f"{API}/{yol}/" + ("?" + urllib.parse.urlencode(q) if q else "")
    for deneme in range(5):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "IslamAPP2-hadis-sync/1.0", "Accept": "application/json"})
            with urllib.request.urlopen(req, timeout=40) as r:
                return json.loads(r.read().decode("utf-8"))
        except Exception as e:  # ağ hatasında birkaç kez dene
            if deneme == 4:
                raise SystemExit(f"İndirilemedi: {url}\n  {e}")
            time.sleep(2 + deneme * 3)


def kategoriler(dil: str):
    k = get("categories/list", language=dil)
    return k if isinstance(k, list) else k.get("data", [])


def kategori_hadisleri(dil: str, kat_id):
    ids, sayfa = [], 1
    while True:
        r = get("hadeeths/list", language=dil, category_id=kat_id, page=sayfa, per_page=100)
        veri = r.get("data", []) if isinstance(r, dict) else r
        ids += [(str(x["id"]), x.get("translations") or []) for x in veri]
        meta = r.get("meta", {}) if isinstance(r, dict) else {}
        son = int(meta.get("last_page") or 1)
        if sayfa >= son or not veri:
            return ids
        sayfa += 1
        time.sleep(BEKLE)


def tek(dil: str, hid: str, tazele: bool):
    p = HAM / dil / f"{hid}.json"
    if p.exists() and not tazele:
        return json.loads(p.read_text(encoding="utf-8"))
    veri = get("hadeeths/one", language=dil, id=hid)
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(veri, ensure_ascii=False), encoding="utf-8")
    time.sleep(BEKLE)
    return veri


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    tazele = "--tazele" in sys.argv
    diller = args or ["tr", "en"]
    for d in diller:
        if d not in ("tr", "en"):
            raise SystemExit(f"Desteklenmeyen dil: {d} (tr, en)")
    HAM.mkdir(parents=True, exist_ok=True)

    # 1) Kategoriler (her dilde başlıklar ayrı)
    kat = {d: kategoriler(d) for d in ["ar", *diller]}
    print("Kategori sayısı:", {d: len(v) for d, v in kat.items()})

    # 2) Türkçe (ya da ilk istenen dil) çevirisi olan bütün hadis kimlikleri; bir hadis birden çok kategoride olabilir
    ana = diller[0]
    hadis_dilleri = {}
    for i, k in enumerate(kat[ana], 1):
        for hid, cev in kategori_hadisleri(ana, k["id"]):
            hadis_dilleri.setdefault(hid, set(cev) | {ana})
        print(f"  kategori {i}/{len(kat[ana])}  toplam hadis: {len(hadis_dilleri)}", end="\r")
    print()

    # 3) Her hadis: Arapça + istenen diller
    hadisler = []
    toplam = len(hadis_dilleri)
    for n, (hid, cev) in enumerate(sorted(hadis_dilleri.items(), key=lambda x: int(x[0])), 1):
        kayit = {"id": hid, "ar": tek("ar", hid, tazele)}
        for d in diller:
            if d in cev:
                kayit[d] = tek(d, hid, tazele)
        hadisler.append(kayit)
        if n % 25 == 0 or n == toplam:
            print(f"  hadis {n}/{toplam}", end="\r")
    print()

    cikti = {
        "edition": {
            "source": "HadeethEnc.com",
            "url": "https://hadeethenc.com",
            "publisher": "Rowad Translation Center (Markaz Rowad at-Tarjama)",
            "languages": ["ar", *diller],
            "fetched_at": datetime.now(timezone.utc).isoformat(),
            "terms": [
                "Çeviri metni anlamı değişecek biçimde değiştirilmez.",
                "Kaynak HadeethEnc.com olarak belirtilir.",
                "Hadis çevirileri ücretli duvarın ya da kilidin arkasına konmaz.",
                "İçeriğin yanında uygunsuz reklam bulunmaz.",
                "Sürüm bilgisi korunur; güncellemeler izlenir; çeviri notları kaynağa bildirilir.",
            ],
        },
        "kategoriler": kat,
        "hadisler": hadisler,
    }
    KOK.mkdir(parents=True, exist_ok=True)
    out = KOK / "hadeethenc.json"
    out.write_text(json.dumps(cikti, ensure_ascii=False), encoding="utf-8")
    print(f"Yazıldı: {out}  ({len(hadisler)} hadis, {out.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
