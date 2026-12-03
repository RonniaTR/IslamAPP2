import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Aynı Firebase projesi (islamapp-5942a). Bu web yapılandırması gizli değildir; güvenlik firestore.rules'tadır:
// ask_odasi belgelerini yalnız odaya katılmış iki kişi okuyup yazabilir.
const app = initializeApp({
  projectId: 'islamapp-5942a',
  appId: '1:1026208289813:web:87f8257802d5ce721c6a1c',
  apiKey: 'AIzaSyDKUYQbivGq2P-Ve-zacpovDXzFHSuVx2g',
  authDomain: 'islamapp-5942a.firebaseapp.com',
  storageBucket: 'islamapp-5942a.firebasestorage.app',
  messagingSenderId: '1026208289813',
});

export const auth = getAuth(app);
export const db = getFirestore(app);
