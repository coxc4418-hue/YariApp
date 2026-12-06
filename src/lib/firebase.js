import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from 'firebase/firestore';

export const firebaseConfig = {
  projectId: 'yariapp-mx',
  appId: '1:935022209859:web:8bc0744d44f84364f01df6',
  storageBucket: 'yariapp-mx.firebasestorage.app',
  apiKey: 'AIzaSyDxly24A0MNlwWaJROXi_xH1sd1anjmBa8',
  authDomain: 'yariapp-mx.firebaseapp.com',
  messagingSenderId: '935022209859'
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
auth.languageCode = 'es';

let cache;
try {
  cache = persistentLocalCache({ tabManager: persistentMultipleTabManager() });
} catch {
  cache = undefined;
}
export const db = initializeFirestore(app, cache ? { localCache: cache } : {});
