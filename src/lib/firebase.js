import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from 'firebase/firestore';

export const firebaseConfig = {
  projectId: 'yariapp-ve',
  appId: '1:976878642989:web:a7f2ec64bff1ef857cd5a4',
  storageBucket: 'yariapp-ve.firebasestorage.app',
  apiKey: 'AIzaSyCzbIPCKVBb-8K4ciqE7YmGQ6nBf8MeNOE',
  authDomain: 'yariapp-ve.firebaseapp.com',
  messagingSenderId: '976878642989'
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
