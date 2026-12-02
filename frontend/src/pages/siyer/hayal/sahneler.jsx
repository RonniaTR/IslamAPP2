import React from 'react';
import {
  Yildizlar, Hilal, Gunes, Daglar, Vadi, Kumul, Ruzgar, Hurma, Kabe, Evler, Bina, Cadir, Kuyu, Kandiller,
  Putlar, Kilic, Ceylan, Kazma, Toz, Deve, Kervan, Fil, KusSurusu, Insan, Kalabalik, Ordu, Nur, IsikIzi,
} from './siluet';

// 🎭 HAYAL PERDESİ SAHNELERİ
// Her sahne: ışık (perdenin arkasındaki kandilin rengi), ruh (müzik havası), kamera (yavaş yakınlaşma) ve çizim.
//   ışık: gece | safak | gun | altin | kizil
//   ruh : huzur | gizem | gerilim | nur | col
// Peygamber Efendimiz (s.a.v.) yalnız <Nur/> ile gösterilir.

export const SAHNELER = {
  // ─────────── genel
  acilis: {
    isik: 'gece', ruh: 'huzur', kamera: { oz: '50% 70%', z: [1.02, 1.1] },
    ciz: () => (<><Yildizlar n={90} /><Hilal /><Daglar kat="uzak" /><Vadi /><Kabe x={800} y={760} s={0.85} isik /><Kervan y={735} s={0.45} n={6} sure={70} /></>),
  },
  harita: {
    isik: 'gun', ruh: 'col', kamera: { oz: '50% 55%', z: [1.0, 1.12] },
    ciz: () => (<><Gunes x={1200} y={230} r={70} /><Daglar kat="uzak" y={40} /><Kumul y={720} /><Ruzgar /><Kervan y={690} s={0.55} n={7} sure={55} /><Nur x={800} y={560} r={14} isin={false} /></>),
  },
  'kabe-insa': {
    isik: 'altin', ruh: 'nur', kamera: { oz: '50% 72%', z: [1.0, 1.06] },
    ciz: () => (<><Daglar kat="uzak" /><Vadi o={0.7} /><Kabe x={800} y={770} s={1.1} insa isik /></>),
  },
  putlar: {
    isik: 'kizil', ruh: 'gizem', kamera: { oz: '50% 75%', z: [1.04, 1.12] },
    ciz: () => (<><Daglar kat="uzak" /><Vadi o={0.6} /><Kabe x={800} y={700} s={0.8} /><Putlar x={800} y={790} n={13} aralik={86} s={0.9} /></>),
  },
  kabile: {
    isik: 'kizil', ruh: 'gerilim', kamera: { oz: '40% 70%', z: [1.0, 1.1] },
    ciz: () => (<><Daglar kat="uzak" /><Kumul y={760} o={0.8} /><Cadir x={260} y={760} s={1.2} bayrak /><Cadir x={470} y={770} s={0.9} />
      <Cadir x={1180} y={760} s={1.1} bayrak /><Cadir x={1380} y={770} s={0.85} />
      <Kilic x={760} y={560} s={1.4} r={-32} /><Kilic x={840} y={560} s={1.4} r={32} /><Toz x={760} y={720} n={10} /></>),
  },
  ukaz: {
    isik: 'gun', ruh: 'col', kamera: { oz: '50% 70%', z: [1.0, 1.08] },
    ciz: () => (<><Daglar kat="uzak" /><Kumul y={770} o={0.8} />
      {[140, 360, 580, 1020, 1240, 1460].map((x, i) => <Cadir key={x} x={x} y={770} s={0.9 + (i % 2) * 0.25} bayrak={i % 2 === 0} />)}
      <Kalabalik x={640} y={790} n={14} s={1.2} aralik={24} /><Deve x={300} y={800} s={0.8} /><Deve x={1350} y={800} s={0.8} ters /></>),
  },
  'kum-sir': {
    isik: 'gece', ruh: 'gizem', kamera: { oz: '50% 80%', z: [1.06, 1.0] },
    ciz: () => (<><Yildizlar n={50} alt={420} /><Kumul y={740} /><Ruzgar n={12} y={700} />
      <Kandiller x={500} y={480} n={4} aralik={200} yanik={[]} sonuk={0.35} /></>),
  },
  hanif: {
    isik: 'gece', ruh: 'huzur', kamera: { oz: '50% 60%', z: [1.0, 1.07] },
    ciz: () => (<><Yildizlar n={80} /><Daglar kat="uzak" /><Daglar kat="orta" /><Kandiller x={230} y={200} n={7} aralik={190} yanik={[1, 4, 6]} />
      <Kervan y={760} s={0.4} n={4} sure={80} ters /></>),
  },
  ruya: {
    isik: 'gece', ruh: 'nur', kamera: { oz: '55% 75%', z: [1.0, 1.1] },
    ciz: () => (<><Yildizlar n={100} /><Hilal x={1300} y={140} /><Vadi o={0.8} /><Evler x={60} y={790} n={4} s={0.8} aralik={130} /><Evler x={1100} y={790} n={4} s={0.8} aralik={120} />
      <Kabe x={760} y={770} s={0.9} /><g style={{ animation: 'hyNabiz 3s ease-in-out infinite' }}><circle cx="1000" cy="770" r="80" fill="url(#hyHale)" /></g></>),
  },
  // ─────────── Bölüm 2
  'col-susuz': {
    isik: 'gun', ruh: 'col', kamera: { oz: '50% 70%', z: [1.0, 1.1] },
    ciz: () => (<><Gunes x={800} y={170} r={90} /><Kumul y={720} /><Ruzgar n={10} /><Kervan y={700} s={0.65} n={5} sure={90} />
      <path d="M200 860 L300 820 L360 850 L470 815 M900 850 L1000 825 L1080 860 L1180 830" stroke="#170d06" strokeWidth="3" fill="none" opacity="0.6" /></>),
  },
  'issiz-vadi': {
    isik: 'safak', ruh: 'huzur', kamera: { oz: '50% 70%', z: [1.0, 1.06] },
    ciz: () => (<><Gunes x={800} y={720} r={60} /><Daglar kat="uzak" /><Vadi /><Insan x={800} y={760} s={1.1} tur="kadin" o={0.7} /></>),
  },
  hacer: {
    isik: 'gun', ruh: 'nur', kamera: { oz: '50% 68%', z: [1.0, 1.08] },
    ciz: () => (<><Daglar kat="uzak" /><path d="M260 760 L420 560 L560 760 Z M1040 760 L1180 590 L1340 760 Z" fill="#170d06" />
      <Kumul y={790} o={0.95} /><IsikIzi x1={420} x2={1180} y={600} /></>),
  },
  zemzem: {
    isik: 'altin', ruh: 'nur', kamera: { oz: '50% 78%', z: [1.04, 1.14] },
    ciz: () => (<><Daglar kat="uzak" /><Vadi o={0.6} /><Kuyu x={800} y={790} s={1.1} su /></>),
  },
  curhum: {
    isik: 'safak', ruh: 'gizem', kamera: { oz: '50% 78%', z: [1.0, 1.08] },
    ciz: () => (<><Daglar kat="uzak" /><Cadir x={360} y={780} s={0.9} /><Cadir x={1240} y={780} s={0.9} /><Kuyu x={800} y={790} s={1} ortu /><Ruzgar n={8} y={720} /></>),
  },
  kazi: {
    isik: 'altin', ruh: 'gerilim', kamera: { oz: '50% 80%', z: [1.02, 1.12] },
    ciz: () => (<><Daglar kat="uzak" /><Kabe x={330} y={700} s={0.55} /><Kazma x={820} y={770} s={1.2} /><Toz x={800} y={790} n={10} />
      <Kilic x={1040} y={800} s={0.8} r={70} altin /><Ceylan x={1180} y={810} s={0.9} /><Kumul y={840} /></>),
  },
  'zemzem-uyanis': {
    isik: 'altin', ruh: 'nur', kamera: { oz: '50% 80%', z: [1.0, 1.1] },
    ciz: () => (<><Daglar kat="uzak" /><Kabe x={420} y={760} s={0.7} /><Kuyu x={980} y={800} s={1.15} su /></>),
  },
  ogullar: {
    isik: 'gece', ruh: 'huzur', kamera: { oz: '50% 40%', z: [1.0, 1.06] },
    ciz: () => (<><Yildizlar n={60} alt={300} /><Kandiller x={110} y={210} n={13} aralik={115} yanik={[1, 3, 6, 8, 11]} /><Daglar kat="yakin" y={60} /></>),
  },
  'yemen-tehdit': {
    isik: 'kizil', ruh: 'gerilim', kamera: { oz: '70% 70%', z: [1.0, 1.12] },
    ciz: () => (<><Daglar kat="uzak" /><Kumul y={760} /><Fil x={1150} y={730} s={0.7} /><Toz x={1050} y={730} n={8} /><Evler x={60} y={800} n={3} s={0.7} aralik={130} /></>),
  },
  // ─────────── Bölüm 3
  sana: {
    isik: 'altin', ruh: 'gizem', kamera: { oz: '50% 70%', z: [1.0, 1.08] },
    ciz: () => (<><Daglar kat="uzak" /><Bina x={800} y={790} s={1.1} /><Kandiller x={380} y={60} n={6} aralik={170} /><Kumul y={830} /></>),
  },
  'ordu-yuruyus': {
    isik: 'kizil', ruh: 'gerilim', kamera: { oz: '30% 75%', z: [1.0, 1.12] },
    ciz: () => (<><Daglar kat="uzak" /><Kumul y={800} o={0.6} /><Fil x={1180} y={800} s={0.95} /><Ordu x={140} y={800} n={26} s={1} /><Toz x={900} y={790} n={12} /></>),
  },
  karargah: {
    isik: 'gece', ruh: 'gerilim', kamera: { oz: '60% 75%', z: [1.0, 1.08] },
    ciz: () => (<><Yildizlar n={60} alt={380} /><Daglar kat="uzak" />{[220, 420, 620, 820].map((x) => <Cadir key={x} x={x} y={790} s={0.9} />)}
      <Fil x={1060} y={790} s={0.6} /><Evler x={1240} y={760} n={3} s={0.55} aralik={100} /></>),
  },
  'kabe-yalniz': {
    isik: 'gece', ruh: 'nur', kamera: { oz: '50% 75%', z: [1.06, 1.0] },
    ciz: () => (<><Yildizlar n={110} /><Hilal x={1180} y={160} r={54} /><Vadi /><Kabe x={800} y={770} s={1} isik /></>),
  },
  'daglar-izleyen': {
    isik: 'gece', ruh: 'gizem', kamera: { oz: '50% 50%', z: [1.0, 1.08] },
    ciz: () => (<><Yildizlar n={70} alt={300} /><path d="M0 470 L180 380 L360 470 L520 420 L640 520 L640 900 L0 900 Z M1600 470 L1430 380 L1260 460 L1100 410 L960 520 L960 900 L1600 900 Z" fill="#170d06" />
      <Kalabalik x={150} y={394} n={8} s={0.55} aralik={20} /><Kalabalik x={1330} y={394} n={8} s={0.55} aralik={20} /><Kabe x={800} y={800} s={0.6} />
      {[700, 760, 830, 900].map((x) => <circle key={x} cx={x} cy={860} r="8" fill="#FFE3A3" opacity="0.8" style={{ animation: 'hyPirilti 1.6s ease-in-out infinite' }} />)}</>),
  },
  'fil-cok': {
    isik: 'kizil', ruh: 'gerilim', kamera: { oz: '55% 65%', z: [1.0, 1.1] },
    ciz: () => (<><Daglar kat="uzak" /><Kabe x={300} y={730} s={0.55} /><Fil x={860} y={800} s={0.9} cok /><Ordu x={430} y={815} n={12} s={0.8} dagil /><KusSurusu n={55} y={70} tas /></>),
  },
  'fil-yili': {
    isik: 'safak', ruh: 'nur', kamera: { oz: '50% 72%', z: [1.0, 1.06] },
    ciz: () => (<><Gunes x={800} y={600} r={110} dogus /><Daglar kat="uzak" /><Vadi /><Kabe x={800} y={770} s={0.9} /></>),
  },
  dogum: {
    isik: 'safak', ruh: 'nur', kamera: { oz: '50% 70%', z: [1.02, 1.12] },
    ciz: () => (<><Yildizlar n={40} alt={260} /><Daglar kat="uzak" /><Evler x={80} y={800} n={10} s={0.95} aralik={150} isikli={false} />
      <Nur x={800} y={660} r={34} /></>),
  },
  'kabe-nur': {
    isik: 'gece', ruh: 'nur', kamera: { oz: '50% 75%', z: [1.0, 1.08] },
    ciz: () => (<><Yildizlar n={120} /><Vadi /><Kabe x={930} y={770} s={0.8} isik />
      <g style={{ animation: 'hyBelir 2s ease both' }}><Insan x={700} y={780} s={1.5} yuru /><Nur x={712} y={700} r={16} /></g></>),
  },
  // ─────────── tanıtım (gelecek perdeler)
  hira: {
    isik: 'gece', ruh: 'nur', kamera: { oz: '50% 55%', z: [1.0, 1.1] },
    ciz: () => (<><Yildizlar n={120} /><path d="M200 900 L640 330 L780 250 L900 300 L1400 900 Z" fill="#170d06" /><Nur x={760} y={330} r={22} /><Evler x={40} y={880} n={5} s={0.6} aralik={100} /></>),
  },
  medine: {
    isik: 'safak', ruh: 'huzur', kamera: { oz: '50% 70%', z: [1.0, 1.08] },
    ciz: () => (<><Gunes x={800} y={640} r={90} /><Daglar kat="uzak" />{[160, 300, 1260, 1420].map((x, i) => <Hurma key={x} x={x} y={800} s={1 + (i % 2) * 0.2} />)}
      <Evler x={480} y={800} n={5} s={0.8} aralik={130} isikli={false} /><Kalabalik x={560} y={830} n={16} s={0.9} aralik={30} /></>),
  },
};

export const sahneAl = (id) => SAHNELER[id] || SAHNELER.acilis;

// Perde arkasındaki kandilin rengi (ışık türüne göre)
export const ISIK = {
  gece: { ic: '#E9B46A', dis: '#3A2414', parlaklik: 0.85 },
  safak: { ic: '#F7C98E', dis: '#5A2E26', parlaklik: 0.95 },
  gun: { ic: '#FBE6B4', dis: '#8A5A2A', parlaklik: 1.05 },
  altin: { ic: '#FFD98A', dis: '#6E4512', parlaklik: 1.0 },
  kizil: { ic: '#F29A5C', dis: '#4A160C', parlaklik: 0.95 },
};
