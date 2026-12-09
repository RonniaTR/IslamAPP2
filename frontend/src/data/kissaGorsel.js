// 🎨 Kıssa sahneleri — koddan çizilmiş, telifsiz "mat boyama" resimler (public/kissa/).
//   <id>.webp       → 480×640 kapak (liste kartları)
//   <id>-arka.webp  → 900×1200 arka katman (gök, uzak, orta plan)
//   <id>-on.webp    → 900×1200 ön katman (saydam; kişiler, ön zemin) — paralaks/derinlik için
// isik: [x, y, renk, güç] nabız atan ışık noktaları (0–1 oran), parca: süzülen parçacık türü,
// odak: sinema kamerasının başladığı nokta.
export const KISSA_GORSEL = {
  'kandil': {"isik": [[0.609, 0.723, "#ffcf7a", 0.5], [0.167, 0.637, "#ffc46a", 0.25], [0.844, 0.646, "#ffc46a", 0.22]], "parca": "kor", "odak": [0.55, 0.72]},
  'yasli-fidan': {"isik": [[0.767, 0.542, "#ffd690", 0.45]], "parca": "toz", "odak": [0.48, 0.78]},
  'catlak-testi': {"isik": [[0.189, 0.5, "#fff0c8", 0.4]], "parca": "damla", "odak": [0.5, 0.75], "damla": [0.467, 0.814]},
  'tuz': {"isik": [[0.5, 0.533, "#ffd9a8", 0.4]], "parca": "parilti", "odak": [0.42, 0.8], "parilti": [0.5, 0.62]},
  'kuyu': {"isik": [[0.667, 0.5, "#ffd9a8", 0.4], [0.593, 0.625, "#ffcf5a", 0.3]], "parca": "toz", "odak": [0.5, 0.7]},
  'uc-soru': {"isik": [[0.289, 0.542, "#ffd28a", 0.4], [0.861, 0.652, "#ffc46a", 0.3]], "parca": "toz", "odak": [0.45, 0.75]},
  'kor-cocuk': {"isik": [[0.8, 0.35, "#fff6dc", 0.3]], "parca": "yaprak", "odak": [0.45, 0.8]},
  'marangoz': {"isik": [[0.711, 0.55, "#ffd28a", 0.45]], "parca": "toz", "odak": [0.45, 0.7]},
  'tohum': {"isik": [[0.5, 0.85, "#fff1c8", 0.4]], "parca": "toz", "odak": [0.5, 0.82]},
  'iki-deniz': {"isik": [[0.5, 0.433, "#fff0c8", 0.35]], "parca": "parilti", "odak": [0.5, 0.65], "parilti": [0.3, 0.64]},
  'civi': {"isik": [[0.8, 0.5, "#ffd690", 0.4]], "parca": "toz", "odak": [0.5, 0.75]},
  'kelebek': {"isik": [[0.778, 0.217, "#fff2c0", 0.35]], "parca": "toz", "odak": [0.52, 0.46]},
  'balikci': {"isik": [[0.622, 0.517, "#ffd28a", 0.45]], "parca": "parilti", "odak": [0.5, 0.72], "parilti": [0.62, 0.66]},
  'bin-deve': {"isik": [[0.333, 0.5, "#ffd28a", 0.45]], "parca": "toz", "odak": [0.5, 0.7]},
  'kartal': {"isik": [[0.244, 0.467, "#ffd9a8", 0.4]], "parca": "toz", "odak": [0.48, 0.4]},
  'iki-tohum': {"isik": [[0.333, 0.492, "#fff6c8", 0.35]], "parca": "toz", "odak": [0.42, 0.55]},
  'fil': {"isik": [[0.689, 0.533, "#ffd28a", 0.45]], "parca": "toz", "odak": [0.5, 0.75]},
  'bir-yudum-su': {"isik": [[0.522, 0.533, "#ffd28a", 0.4], [0.5, 0.775, "#bfe8f8", 0.3]], "parca": "toz", "odak": [0.5, 0.7]},
  'iki-kus': {"isik": [[0.778, 0.1, "#fff8d8", 0.35]], "parca": "toz", "odak": [0.5, 0.55]},
};

export const kapakUrl = (id) => `/kissa/${id}.webp`;
export const katmanUrl = (id, k) => `/kissa/${id}-${k}.webp`;
export const gorselVar = (id) => !!KISSA_GORSEL[id];
