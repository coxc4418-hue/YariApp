// Provisiona las 3 cuentas reales en Firebase Auth (Admin, Estilista, Alumna) y siembra los datos demo en Firestore en vivo (yariapp-mx)
import { initializeApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile, signOut } from 'firebase/auth';
import { getFirestore, doc, setDoc, writeBatch } from 'firebase/firestore';
import {
  CONFIG_DEMO,
  CATEGORIAS_DEMO,
  USUARIOS_DEMO,
  CURSOS_DEMO,
  COMPRAS_DEMO,
  RESENAS_DEMO,
  RETIROS_DEMO
} from '../src/data/demoData.js';

const firebaseConfig = {
  projectId: 'yariapp-mx',
  appId: '1:935022209859:web:8bc0744d44f84364f01df6',
  storageBucket: 'yariapp-mx.firebasestorage.app',
  apiKey: 'AIzaSyDxly24A0MNlwWaJROXi_xH1sd1anjmBa8',
  authDomain: 'yariapp-mx.firebaseapp.com',
  messagingSenderId: '935022209859'
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

async function asegurarCuenta(email, password, nombre) {
  try {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(cred.user, { displayName: nombre }).catch(() => {});
    console.log('✓ Cuenta creada:', email, '->', cred.user.uid);
    return cred.user;
  } catch (e) {
    if (e.code === 'auth/email-already-in-use') {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      console.log('✓ Cuenta existente autenticada:', email, '->', cred.user.uid);
      return cred.user;
    }
    throw e;
  }
}

// 1. Crear / autenticar Estilista principal (Yarimar González)
const uEst = await asegurarCuenta('estilista@yariapp.com', 'YariEstilista2026!', 'Yarimar González');
const uidEst = uEst.uid;
await signOut(auth);

// 2. Crear / autenticar Alumna principal (Mariana López)
const uUsr = await asegurarCuenta('usuario@yariapp.com', 'YariAlumna2026!', 'Mariana López');
const uidUsr = uUsr.uid;
await signOut(auth);

// 3. Crear / autenticar Admin principal (admin@yariapp.com)
const uAdm = await asegurarCuenta('admin@yariapp.com', 'YariAdmin2026!', 'Yari Administración');
const uidAdm = uAdm.uid;

// 4. Crear perfil de Admin primero (para que firestore.rules reconozca esAdmin())
await setDoc(doc(db, 'usuarios', uidAdm), {
  nombre: 'Yari Administración',
  email: 'admin@yariapp.com',
  rol: 'admin',
  telefono: '55 4821 9034',
  ciudad: 'Ciudad de México',
  estado: 'Ciudad de México',
  estudio: 'YariApp México HQ',
  verificado: true,
  activo: true,
  creadoEn: new Date().toISOString()
}, { merge: true });
console.log('✓ Perfil admin guardado en Firestore');

// 5. Sembrar TODO el marketplace real en Firestore (mapeando UIDs reales de estilista y alumna)
const batch = writeBatch(db);

batch.set(doc(db, 'config', 'general'), CONFIG_DEMO, { merge: true });

for (const cat of CATEGORIAS_DEMO) {
  batch.set(doc(db, 'categorias', cat.id), cat, { merge: true });
}

for (const u of USUARIOS_DEMO) {
  if (u.rol === 'admin') continue;
  const targetId = u.id === 'est-yari' ? uidEst : u.id === 'demo-usuario' ? uidUsr : u.id;
  const { id: _old, ...resto } = u;
  batch.set(doc(db, 'usuarios', targetId), resto, { merge: true });
}

for (const c of CURSOS_DEMO) {
  const { id, ...resto } = c;
  const estilistaId = c.estilistaId === 'est-yari' ? uidEst : c.estilistaId;
  batch.set(doc(db, 'cursos', id), { ...resto, estilistaId }, { merge: true });
}

for (const comp of COMPRAS_DEMO) {
  const { id, ...resto } = comp;
  const usuarioId = comp.usuarioId === 'demo-usuario' ? uidUsr : comp.usuarioId;
  const estilistaId = comp.estilistaId === 'est-yari' ? uidEst : comp.estilistaId;
  batch.set(doc(db, 'compras', id), { ...resto, usuarioId, estilistaId }, { merge: true });
}

for (const r of RESENAS_DEMO) {
  const { id, ...resto } = r;
  const usuarioId = r.usuarioId === 'demo-usuario' ? uidUsr : r.usuarioId;
  batch.set(doc(db, 'resenas', id), { ...resto, usuarioId }, { merge: true });
}

for (const ret of RETIROS_DEMO) {
  const { id, ...resto } = ret;
  const estilistaId = ret.estilistaId === 'est-yari' ? uidEst : ret.estilistaId;
  batch.set(doc(db, 'retiros', id), { ...resto, estilistaId }, { merge: true });
}

await batch.commit();
console.log('✓ Catálogo completo, estilistas, cursos, compras, reseñas y retiros sembrados en Firestore (yariapp-mx)');

await signOut(auth);
process.exit(0);
