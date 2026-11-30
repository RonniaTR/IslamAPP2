#!/usr/bin/env python3
"""Çevrimdışı paketleri üretir: backend/data → frontend/public/packs/*.json (mealler, tefsir, hadisler)

Paketler uygulamayla birlikte yayımlanır (aynı alan adı); servis çalışanı ve IndexedDB sayesinde bağlantı
olmadan da okunur. Metinlere DOKUNULMAZ; yalnız kap biçimi sadeleşir. Sürüm ve kaynak pakette taşınır.

Kullanım (depo kökünden):  python3 frontend/scripts/build-packs.py [--mushaf]
  --mushaf : Arapça Mushaf paketini de üretir. Kurul onayı gelmeden ÜRETME — paket herkese açık bir dosyadır.
"""
import json, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "backend" / "data"
OUT = ROOT / "frontend" / "public" / "packs"
OUT.mkdir(parents=True, exist_ok=True)
index = {}

def dump(name, obj):
    p = OUT / f"{name}.json"
    p.write_text(json.dumps(obj, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    index[name] = {"bytes": p.stat().st_size, "version": (obj.get("edition") or {}).get("version", ""),
                   "name": (obj.get("edition") or {}).get("name", name)}
    print(f"{name}: {p.stat().st_size // 1024} KB")

for key in ("turkish_rwwad", "english_rwwad", "turkish_mokhtasar"):
    src = DATA / "translations" / f"{key}.json"
    if not src.exists():
        print(f"ATLANDI {key}: önce backend/scripts/fetch_quranenc.py çalıştır"); continue
    d = json.loads(src.read_text(encoding="utf-8"))["data"]
    # s[sure-1] = [[metin, dipnot], …]  — ayet sırası korunur
    dump(key, {"edition": d["edition"], "s": [[[a["text"], a.get("footnotes", "")] for a in s["ayahs"]] for s in d["surahs"]]})

if "--mushaf" in sys.argv:
    d = json.loads((DATA / "quran_arabic.json").read_text(encoding="utf-8"))["data"]
    pages, names = {}, {}
    for s in d["surahs"]:
        names[s["number"]] = s["name"]
        for a in s["ayahs"]:
            pages.setdefault(str(a["page"]), []).append([s["number"], a["numberInSurah"], a["juz"], 1 if a.get("sajda") else 0, a["text"]])
    dump("mushaf", {"edition": {**d["edition"], "version": "tanzil-uthmani"}, "names": names, "pages": pages})
else:
    old = OUT / "mushaf.json"
    if old.exists():
        print("UYARI: public/packs/mushaf.json duruyor; Kurul onayı yoksa sil.")

# Hadis paketleri (HadeethEnc.com) — metinlere dokunulmaz; yalnız kap sadeleşir. Dil başına ayrı paket.
HAD = DATA / "hadeethenc" / "hadeethenc.json"
if HAD.exists():
    hd = json.loads(HAD.read_text(encoding="utf-8"))
    ed = hd["edition"]
    def liste(v):
        return v if isinstance(v, list) else ([v] if v else [])
    for dil in [d for d in ed.get("languages", []) if d != "ar"]:
        kat = {str(k["id"]): [k.get("title", ""), str(k.get("parent_id") or "")] for k in hd["kategoriler"].get(dil, [])}
        satir, atlanan = [], 0
        for h in hd["hadisler"]:
            ar, t = h.get("ar") or {}, h.get(dil) or {}
            if not (ar.get("hadeeth") and t.get("hadeeth")):
                atlanan += 1; continue
            satir.append([
                str(h["id"]), t.get("title", ""), ar["hadeeth"], t["hadeeth"],
                t.get("attribution", "") or "", t.get("grade", "") or "",
                t.get("explanation", "") or "", liste(t.get("hints")),
                [str(c) for c in liste(t.get("categories") or ar.get("categories"))],
                ar.get("attribution", "") or "", ar.get("grade", "") or "",
            ])
        edition = {"name": f"HadeethEnc.com ({dil})", "source": ed["source"], "url": ed["url"], "publisher": ed.get("publisher", ""),
                   "version": ed.get("fetched_at", "")[:10], "terms": ed.get("terms", [])}
        dump(f"hadis_{dil}", {"edition": edition, "alanlar": ["id", "baslik", "ar", "metin", "tahric", "derece", "serh", "faydalar", "kategoriler", "tahric_ar", "derece_ar"], "kat": kat, "h": satir})
        if atlanan:
            print(f"  hadis_{dil}: çevirisi ya da Arapçası eksik {atlanan} hadis pakete alınmadı")
else:
    print("ATLANDI hadis: önce backend/scripts/fetch_hadeethenc.py çalıştır")

(OUT / "index.json").write_text(json.dumps(index, ensure_ascii=False, indent=1), encoding="utf-8")
