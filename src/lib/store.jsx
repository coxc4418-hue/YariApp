import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile
} from 'firebase/auth';
import {
  collection,
  doc,
  onSnapshot,
  setDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
  increment,
  serverTimestamp,
  query,
  where
} from 'firebase/firestore';
import { auth, db } from './firebase.js';
import {
  CONFIG_DEMO,
  CATEGORIAS_DEMO,
  USUARIOS_DEMO,
  CURSOS_DEMO,
  COMPRAS_DEMO,
  RESENAS_DEMO,
  RETIROS_DEMO
} from '../data/demoData.js';
import { genId, obtenerTasaBCV, slugify } from './utils.js';

const DEMO_KEY = 'yariapp_demo_v1';
const DEMO_TTL_MS = 30 * 60 * 1000; // 30 minutos

const AppCtx = createContext(null);
export const useApp = () => useContext(AppCtx);

function cargarEstadoDemo() {
  try {
    const raw = localStorage.getItem(DEMO_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed.expira || Date.now() > parsed.expira) {
      localStorage.removeItem(DEMO_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function nuevoEstadoDemo(rol = 'admin') {
  const uidPorRol = { admin: 'demo-admin', estilista: 'est-yari', usuario: 'demo-usuario' };
  return {
    activo: true,
    rol,
    uid: uidPorRol[rol] || 'demo-admin',
    expira: Date.now() + DEMO_TTL_MS,
    config: structuredClone(CONFIG_DEMO),
    categorias: structuredClone(CATEGORIAS_DEMO),
    usuarios: structuredClone(USUARIOS_DEMO),
    cursos: structuredClone(CURSOS_DEMO),
    compras: structuredClone(COMPRAS_DEMO),
    resenas: structuredClone(RESENAS_DEMO),
    retiros: structuredClone(RETIROS_DEMO)
  };
}

export function AppProvider({ children }) {
  const [fbUser, setFbUser] = useState(undefined);
  const [fbPerfil, setFbPerfil] = useState(null);
  const [fbConfig, setFbConfig] = useState(null);
  const [fbCategorias, setFbCategorias] = useState([]);
  const [fbCursos, setFbCursos] = useState([]);
  const [fbUsuarios, setFbUsuarios] = useState([]);
  const [fbCompras, setFbCompras] = useState([]);
  const [fbResenas, setFbResenas] = useState([]);
  const [fbRetiros, setFbRetiros] = useState([]);
  const [tasa, setTasa] = useState(48.5);
  const [toastMsg, setToastMsg] = useState(null);
  const [deferredPrompt, setDeferredPrompt] = useState(null);

  const [demo, setDemo] = useState(() => cargarEstadoDemo());

  // Persistir cambios del modo demo
  useEffect(() => {
    try {
      if (demo) localStorage.setItem(DEMO_KEY, JSON.stringify(demo));
      else localStorage.removeItem(DEMO_KEY);
    } catch {}
  }, [demo]);

  // Capturar evento PWA beforeinstallprompt
  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  // Tasa BCV oficial en vivo
  useEffect(() => {
    obtenerTasaBCV().then((v) => { if (v > 0) setTasa(v); });
  }, []);

  // Toast helper
  function toast(texto, tipo = 'ok') {
    setToastMsg({ texto, tipo, id: Date.now() });
  }
  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(null), 3800);
    return () => clearTimeout(t);
  }, [toastMsg]);

  // Escuchar Firebase Auth
  useEffect(() => {
    return onAuthStateChanged(auth, (u) => {
      setFbUser(u || null);
      if (u) setDemo(null); // si inicia sesión real, desactivar modo demo
    });
  }, []);

  // Escuchar perfil del usuario real
  useEffect(() => {
    if (!fbUser) {
      setFbPerfil(null);
      return;
    }
    return onSnapshot(
      doc(db, 'usuarios', fbUser.uid),
      (snap) => setFbPerfil(snap.exists() ? { id: snap.id, ...snap.data() } : null),
      () => setFbPerfil(null)
    );
  }, [fbUser?.uid]);

  // Escuchar colecciones públicas (config, categorías, reseñas, estilistas y cursos aprobados)
  useEffect(() => {
    const u1 = onSnapshot(doc(db, 'config', 'general'), (s) => setFbConfig(s.exists() ? s.data() : null), () => {});
    const u2 = onSnapshot(collection(db, 'categorias'), (s) => setFbCategorias(s.docs.map((d) => ({ id: d.id, ...d.data() }))), () => {});
    const u3 = onSnapshot(collection(db, 'resenas'), (s) => setFbResenas(s.docs.map((d) => ({ id: d.id, ...d.data() }))), () => {});
    return () => { u1(); u2(); u3(); };
  }, []);

  // Escuchar cursos, usuarios, compras y retiros según el rol real
  const rolReal = fbPerfil?.rol || (fbUser?.email === 'admin@yariapp.com' ? 'admin' : null);

  useEffect(() => {
    const unsubs = [];
    if (rolReal === 'admin') {
      unsubs.push(onSnapshot(collection(db, 'cursos'), (s) => setFbCursos(s.docs.map((d) => ({ id: d.id, ...d.data() }))), () => {}));
      unsubs.push(onSnapshot(collection(db, 'usuarios'), (s) => setFbUsuarios(s.docs.map((d) => ({ id: d.id, ...d.data() }))), () => {}));
      unsubs.push(onSnapshot(collection(db, 'compras'), (s) => setFbCompras(s.docs.map((d) => ({ id: d.id, ...d.data() }))), () => {}));
      unsubs.push(onSnapshot(collection(db, 'retiros'), (s) => setFbRetiros(s.docs.map((d) => ({ id: d.id, ...d.data() }))), () => {}));
    } else {
      // Público + estilistas + usuario logueado
      const qAprob = query(collection(db, 'cursos'), where('estado', '==', 'aprobado'));
      let cursosAprob = [];
      let cursosPropios = [];
      const fusionarCursos = () => {
        const map = new Map();
        for (const c of [...cursosAprob, ...cursosPropios]) map.set(c.id, c);
        setFbCursos([...map.values()]);
      };
      unsubs.push(onSnapshot(qAprob, (s) => { cursosAprob = s.docs.map((d) => ({ id: d.id, ...d.data() })); fusionarCursos(); }, () => {}));

      const qEst = query(collection(db, 'usuarios'), where('rol', '==', 'estilista'));
      unsubs.push(onSnapshot(qEst, (s) => setFbUsuarios(s.docs.map((d) => ({ id: d.id, ...d.data() }))), () => {}));

      if (fbUser && rolReal === 'estilista') {
        const qMios = query(collection(db, 'cursos'), where('estilistaId', '==', fbUser.uid));
        unsubs.push(onSnapshot(qMios, (s) => { cursosPropios = s.docs.map((d) => ({ id: d.id, ...d.data() })); fusionarCursos(); }, () => {}));
        const qCompEst = query(collection(db, 'compras'), where('estilistaId', '==', fbUser.uid));
        const qCompUsr = query(collection(db, 'compras'), where('usuarioId', '==', fbUser.uid));
        let cEst = [], cUsr = [];
        const mergeC = () => {
          const m = new Map();
          for (const x of [...cEst, ...cUsr]) m.set(x.id, x);
          setFbCompras([...m.values()]);
        };
        unsubs.push(onSnapshot(qCompEst, (s) => { cEst = s.docs.map((d) => ({ id: d.id, ...d.data() })); mergeC(); }, () => {}));
        unsubs.push(onSnapshot(qCompUsr, (s) => { cUsr = s.docs.map((d) => ({ id: d.id, ...d.data() })); mergeC(); }, () => {}));
        unsubs.push(onSnapshot(query(collection(db, 'retiros'), where('estilistaId', '==', fbUser.uid)), (s) => setFbRetiros(s.docs.map((d) => ({ id: d.id, ...d.data() }))), () => {}));
      } else if (fbUser) {
        unsubs.push(onSnapshot(query(collection(db, 'compras'), where('usuarioId', '==', fbUser.uid)), (s) => setFbCompras(s.docs.map((d) => ({ id: d.id, ...d.data() }))), () => {}));
        setFbRetiros([]);
      } else {
        setFbCompras([]);
        setFbRetiros([]);
      }
    }
    return () => unsubs.forEach((f) => f());
  }, [fbUser?.uid, rolReal]);

  // ---------- Resolución unificada (Demo vs Firestore con respaldo de catálogo demo si Firestore está vacío) ----------
  const enDemo = !!demo?.activo;
  const firestoreTieneDatos = fbCursos.length > 0 || fbCategorias.length > 0;

  const config = enDemo ? demo.config : (fbConfig ? { ...CONFIG_DEMO, ...fbConfig } : CONFIG_DEMO);
  const categorias = useMemo(() => {
    const base = enDemo ? demo.categorias : (fbCategorias.length ? fbCategorias : CATEGORIAS_DEMO);
    return [...base].sort((a, b) => (a.orden || 99) - (b.orden || 99));
  }, [enDemo, demo?.categorias, fbCategorias]);

  const cursos = useMemo(() => {
    const base = enDemo ? demo.cursos : (firestoreTieneDatos ? fbCursos : CURSOS_DEMO);
    return [...base].sort((a, b) => String(b.creadoEn || '').localeCompare(String(a.creadoEn || '')));
  }, [enDemo, demo?.cursos, fbCursos, firestoreTieneDatos]);

  const usuarios = useMemo(() => {
    if (enDemo) return demo.usuarios;
    if (fbUsuarios.length) return fbUsuarios;
    return USUARIOS_DEMO.filter((u) => u.rol === 'estilista');
  }, [enDemo, demo?.usuarios, fbUsuarios]);

  const estilistas = useMemo(() => usuarios.filter((u) => u.rol === 'estilista'), [usuarios]);

  const compras = useMemo(() => {
    const base = enDemo ? demo.compras : fbCompras;
    return [...base].sort((a, b) => String(b.creadoEn || '').localeCompare(String(a.creadoEn || '')));
  }, [enDemo, demo?.compras, fbCompras]);

  const resenas = useMemo(() => {
    const base = enDemo ? demo.resenas : (fbResenas.length || firestoreTieneDatos ? fbResenas : RESENAS_DEMO);
    return [...base].sort((a, b) => String(b.creadoEn || '').localeCompare(String(a.creadoEn || '')));
  }, [enDemo, demo?.resenas, fbResenas, firestoreTieneDatos]);

  const retiros = useMemo(() => {
    const base = enDemo ? demo.retiros : fbRetiros;
    return [...base].sort((a, b) => String(b.creadoEn || '').localeCompare(String(a.creadoEn || '')));
  }, [enDemo, demo?.retiros, fbRetiros]);

  const perfil = useMemo(() => {
    if (enDemo) return demo.usuarios.find((u) => u.id === demo.uid) || null;
    if (fbPerfil) return fbPerfil;
    if (fbUser && fbUser.email === 'admin@yariapp.com') {
      return { id: fbUser.uid, nombre: fbUser.displayName || 'Admin YariApp', email: fbUser.email, rol: 'admin', verificado: true };
    }
    return null;
  }, [enDemo, demo, fbPerfil, fbUser]);

  const tasaActiva = Number(config?.tasaManual) > 0 ? Number(config.tasaManual) : tasa;

  // ---------- Acciones Modo Demo ----------
  function activarDemo(rol = 'admin') {
    const actual = cargarEstadoDemo();
    const uidPorRol = { admin: 'demo-admin', estilista: 'est-yari', usuario: 'demo-usuario' };
    if (actual) {
      setDemo({ ...actual, rol, uid: uidPorRol[rol] || 'demo-admin', expira: Date.now() + DEMO_TTL_MS });
    } else {
      setDemo(nuevoEstadoDemo(rol));
    }
    const label = { admin: 'Administrador', estilista: 'Estilista (Yarimar)', usuario: 'Alumna (Mariana)' }[rol];
    toast(`✨ Modo Demo activo como ${label}`);
  }

  function reiniciarDemo() {
    if (!demo) return;
    setDemo(nuevoEstadoDemo(demo.rol));
    toast('Datos demo restablecidos');
  }

  function salirDemo() {
    setDemo(null);
    toast('Saliste del Modo Demo');
  }

  // ---------- Auth real ----------
  async function registrarUsuario(datos) {
    const cred = await createUserWithEmailAndPassword(auth, datos.email.trim(), datos.password);
    await updateProfile(cred.user, { displayName: datos.nombre.trim() }).catch(() => {});
    const esAdm = cred.user.email === 'admin@yariapp.com';
    const docData = {
      nombre: datos.nombre.trim(),
      email: cred.user.email,
      rol: esAdm ? 'admin' : (datos.rol === 'estilista' ? 'estilista' : 'usuario'),
      telefono: (datos.telefono || '').trim(),
      ciudad: (datos.ciudad || '').trim(),
      estado: (datos.estado || '').trim(),
      estudio: (datos.estudio || '').trim(),
      especialidad: (datos.especialidad || '').trim(),
      especialidades: datos.especialidades || [],
      bio: (datos.bio || '').trim(),
      instagram: (datos.instagram || '').trim(),
      foto: datos.foto || '',
      verificado: false,
      favoritos: [],
      activo: true,
      creadoEn: new Date().toISOString()
    };
    await setDoc(doc(db, 'usuarios', cred.user.uid), docData);
    setDemo(null);
    toast(`¡Bienvenida a YariApp, ${datos.nombre.trim()}!`);
    return cred.user;
  }

  async function iniciarSesion(email, password) {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    setDemo(null);
    toast('Sesión iniciada correctamente');
    return cred.user;
  }

  async function cerrarSesion() {
    if (enDemo) {
      salirDemo();
      return;
    }
    await signOut(auth);
    toast('Sesión cerrada');
  }

  async function recuperarClave(email) {
    await sendPasswordResetEmail(auth, email.trim());
    toast('Te enviamos un correo para restablecer tu contraseña');
  }

  // ---------- Perfil y Favoritos ----------
  async function actualizarPerfil(uid, datos) {
    if (enDemo) {
      setDemo((d) => ({ ...d, usuarios: d.usuarios.map((u) => (u.id === uid ? { ...u, ...datos } : u)) }));
      toast('Perfil actualizado');
      return;
    }
    await updateDoc(doc(db, 'usuarios', uid), { ...datos, actualizadoEn: new Date().toISOString() });
    toast('Perfil actualizado');
  }

  async function toggleFavorito(cursoId) {
    if (!perfil) { toast('Inicia sesión o activa el Modo Demo para guardar favoritos', 'warn'); return; }
    const favs = new Set(perfil.favoritos || []);
    if (favs.has(cursoId)) favs.delete(cursoId);
    else favs.add(cursoId);
    const lista = [...favs];
    if (enDemo) {
      setDemo((d) => ({ ...d, usuarios: d.usuarios.map((u) => (u.id === perfil.id ? { ...u, favoritos: lista } : u)) }));
      return;
    }
    await updateDoc(doc(db, 'usuarios', perfil.id), { favoritos: lista });
  }

  // ---------- Cursos (Estilista + Admin) ----------
  async function guardarCurso(cursoData) {
    const esAdm = perfil?.rol === 'admin';
    const id = cursoData.id || genId('curso');
    const ahora = new Date().toISOString();
    const existente = cursos.find((c) => c.id === id);

    // Si es estilista, nunca puede auto-aprobarse ni auto-destacarse
    const estadoFinal = esAdm
      ? (cursoData.estado || existente?.estado || 'aprobado')
      : (cursoData.estado === 'borrador' ? 'borrador' : 'en_revision');

    const est = usuarios.find((u) => u.id === (cursoData.estilistaId || perfil?.id)) || perfil;
    const payload = {
      titulo: String(cursoData.titulo || '').trim(),
      subtitulo: String(cursoData.subtitulo || '').trim(),
      categoriaId: cursoData.categoriaId || 'unas',
      subcategoria: String(cursoData.subcategoria || '').trim(),
      estilistaId: est?.id || perfil?.id || 'est-yari',
      estilistaNombre: cursoData.estilistaNombre || est?.nombre || 'Estilista YariApp',
      estilistaFoto: cursoData.estilistaFoto ?? est?.foto ?? '/img/cat-unas.jpg',
      estilistaVerificada: Boolean(est?.verificado),
      precioUsd: Math.max(0, Number(cursoData.precioUsd) || 0),
      precioAntesUsd: Number(cursoData.precioAntesUsd) > 0 ? Number(cursoData.precioAntesUsd) : null,
      nivel: cursoData.nivel || 'Todos los niveles',
      modalidad: cursoData.modalidad || 'Online grabado',
      duracionHoras: Number(cursoData.duracionHoras) || 1,
      portada: cursoData.portada || '/img/cat-unas.jpg',
      videoPreview: String(cursoData.videoPreview || '').trim(),
      descripcion: String(cursoData.descripcion || '').trim(),
      queAprenderas: (cursoData.queAprenderas || []).filter(Boolean),
      requisitos: (cursoData.requisitos || []).filter(Boolean),
      incluye: (cursoData.incluye || []).filter(Boolean),
      modulos: cursoData.modulos || [],
      estado: estadoFinal,
      motivoRechazo: estadoFinal === 'rechazado' ? (cursoData.motivoRechazo || '') : '',
      destacado: esAdm ? Boolean(cursoData.destacado) : Boolean(existente?.destacado || false),
      ventasCount: existente?.ventasCount || 0,
      ratingPromedio: existente?.ratingPromedio || 0,
      ratingCount: existente?.ratingCount || 0,
      creadoEn: existente?.creadoEn || ahora,
      actualizadoEn: ahora,
      ...(estadoFinal === 'aprobado' ? { aprobadoEn: existente?.aprobadoEn || ahora } : {})
    };

    if (enDemo) {
      setDemo((d) => {
        const existe = d.cursos.some((c) => c.id === id);
        return {
          ...d,
          cursos: existe
            ? d.cursos.map((c) => (c.id === id ? { id, ...payload } : c))
            : [{ id, ...payload }, ...d.cursos]
        };
      });
    } else {
      await setDoc(doc(db, 'cursos', id), payload, { merge: true });
    }

    toast(
      esAdm
        ? (existente ? 'Curso actualizado' : 'Curso creado')
        : (estadoFinal === 'borrador' ? 'Borrador guardado' : 'Curso enviado a revisión del administrador ✨')
    );
    return id;
  }

  async function revisarCurso(cursoId, estado, motivoRechazo = '') {
    const patch = {
      estado,
      motivoRechazo: estado === 'rechazado' ? motivoRechazo : '',
      actualizadoEn: new Date().toISOString(),
      ...(estado === 'aprobado' ? { aprobadoEn: new Date().toISOString() } : {})
    };
    if (enDemo) {
      setDemo((d) => ({ ...d, cursos: d.cursos.map((c) => (c.id === cursoId ? { ...c, ...patch } : c)) }));
    } else {
      await updateDoc(doc(db, 'cursos', cursoId), patch);
    }
    toast(estado === 'aprobado' ? '✅ Curso aprobado y publicado en el marketplace' : 'Curso rechazado con observaciones');
  }

  async function destacarCurso(cursoId, destacado) {
    if (enDemo) {
      setDemo((d) => ({ ...d, cursos: d.cursos.map((c) => (c.id === cursoId ? { ...c, destacado } : c)) }));
    } else {
      await updateDoc(doc(db, 'cursos', cursoId), { destacado });
    }
    toast(destacado ? '⭐ Curso marcado como destacado' : 'Curso quitado de destacados');
  }

  async function eliminarCurso(cursoId) {
    if (enDemo) {
      setDemo((d) => ({ ...d, cursos: d.cursos.filter((c) => c.id !== cursoId) }));
    } else {
      await deleteDoc(doc(db, 'cursos', cursoId));
    }
    toast('Curso eliminado');
  }

  // ---------- Compras / Inscripciones ----------
  async function registrarCompra({ curso, metodo, referencia, titular, comprobante, usuarioObjetivo, aprobarDirecto = false }) {
    const usr = usuarioObjetivo || perfil;
    const comPct = Number(config.comisionPct ?? 15);
    const montoUsd = Number(curso.precioUsd || 0);
    const comisionUsd = Math.round(montoUsd * (comPct / 100) * 100) / 100;
    const netoEstilistaUsd = Math.round((montoUsd - comisionUsd) * 100) / 100;
    const id = genId('comp');
    const estado = aprobarDirecto ? 'aprobado' : 'pendiente';
    const payload = {
      usuarioId: usr.id,
      usuarioNombre: usr.nombre || usr.email,
      usuarioEmail: usr.email || '',
      usuarioTelefono: usr.telefono || '',
      cursoId: curso.id,
      cursoTitulo: curso.titulo,
      cursoPortada: curso.portada || '/img/cat-unas.jpg',
      estilistaId: curso.estilistaId,
      estilistaNombre: curso.estilistaNombre || 'Estilista',
      montoUsd,
      montoBs: Math.round(montoUsd * tasaActiva * 100) / 100,
      tasaBCV: tasaActiva,
      comisionPct: comPct,
      comisionUsd,
      netoEstilistaUsd,
      metodo: metodo || 'pagoMovil',
      referencia: String(referencia || '').trim(),
      titular: String(titular || usr.nombre || '').trim(),
      comprobante: comprobante || null,
      fechaPago: new Date().toISOString().slice(0, 10),
      estado,
      progreso: {},
      completado: false,
      creadoEn: new Date().toISOString(),
      ...(estado === 'aprobado' ? { revisadoEn: new Date().toISOString() } : {})
    };

    if (enDemo) {
      setDemo((d) => ({
        ...d,
        compras: [{ id, ...payload }, ...d.compras],
        cursos: estado === 'aprobado'
          ? d.cursos.map((c) => (c.id === curso.id ? { ...c, ventasCount: (c.ventasCount || 0) + 1 } : c))
          : d.cursos
      }));
    } else {
      await setDoc(doc(db, 'compras', id), payload);
      if (estado === 'aprobado') {
        await updateDoc(doc(db, 'cursos', curso.id), { ventasCount: increment(1) }).catch(() => {});
      }
    }

    toast(estado === 'aprobado' ? '🎉 Inscripción aprobada y activada' : '💳 Pago enviado. El administrador lo validará en breve.');
    return id;
  }

  async function revisarCompra(compra, estado, notaAdmin = '') {
    const patch = { estado, notaAdmin, revisadoEn: new Date().toISOString() };
    if (enDemo) {
      setDemo((d) => ({
        ...d,
        compras: d.compras.map((x) => (x.id === compra.id ? { ...x, ...patch } : x)),
        cursos: estado === 'aprobado' && compra.estado !== 'aprobado'
          ? d.cursos.map((c) => (c.id === compra.cursoId ? { ...c, ventasCount: (c.ventasCount || 0) + 1 } : c))
          : d.cursos
      }));
    } else {
      await updateDoc(doc(db, 'compras', compra.id), patch);
      if (estado === 'aprobado' && compra.estado !== 'aprobado') {
        await updateDoc(doc(db, 'cursos', compra.cursoId), { ventasCount: increment(1) }).catch(() => {});
      }
    }
    toast(estado === 'aprobado' ? '✅ Pago aprobado · Alumna inscrita al aula' : 'Pago rechazado');
  }

  async function eliminarCompra(compraId) {
    if (enDemo) {
      setDemo((d) => ({ ...d, compras: d.compras.filter((x) => x.id !== compraId) }));
    } else {
      await deleteDoc(doc(db, 'compras', compraId));
    }
    toast('Registro de compra eliminado');
  }

  async function marcarLeccion(compra, leccionId, totalLecciones) {
    const prog = { ...(compra.progreso || {}) };
    if (prog[leccionId]) delete prog[leccionId];
    else prog[leccionId] = true;
    const hechas = Object.keys(prog).length;
    const completado = totalLecciones > 0 && hechas >= totalLecciones;
    const codigoCertificado = completado
      ? (compra.codigoCertificado || `YARI-${compra.id.slice(-4).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`)
      : (compra.codigoCertificado || '');
    const patch = { progreso: prog, completado, codigoCertificado, ultimoAcceso: new Date().toISOString() };

    if (enDemo) {
      setDemo((d) => ({ ...d, compras: d.compras.map((x) => (x.id === compra.id ? { ...x, ...patch } : x)) }));
    } else {
      await updateDoc(doc(db, 'compras', compra.id), patch);
    }
    if (completado && !compra.completado) toast('🎓 ¡Felicidades! Completaste el curso y desbloqueaste tu certificado.');
  }

  // ---------- Categorías (Admin CRUD total) ----------
  async function guardarCategoria(cat) {
    const id = cat.id || slugify(cat.nombre);
    const payload = {
      nombre: String(cat.nombre || '').trim(),
      slug: id,
      icono: cat.icono || '✨',
      descripcion: String(cat.descripcion || '').trim(),
      subcategorias: Array.isArray(cat.subcategorias) ? cat.subcategorias.filter(Boolean) : [],
      imagen: cat.imagen || '/img/hero-salon.jpg',
      orden: Number(cat.orden) || categorias.length + 1,
      activa: cat.activa !== false
    };
    if (enDemo) {
      setDemo((d) => {
        const ex = d.categorias.some((x) => x.id === id);
        return { ...d, categorias: ex ? d.categorias.map((x) => (x.id === id ? { id, ...payload } : x)) : [...d.categorias, { id, ...payload }] };
      });
    } else {
      await setDoc(doc(db, 'categorias', id), payload, { merge: true });
    }
    toast('Categoría guardada');
  }

  async function eliminarCategoria(id) {
    if (enDemo) {
      setDemo((d) => ({ ...d, categorias: d.categorias.filter((x) => x.id !== id) }));
    } else {
      await deleteDoc(doc(db, 'categorias', id));
    }
    toast('Categoría eliminada');
  }

  // ---------- Usuarios / Estilistas (Admin CRUD total) ----------
  async function guardarUsuarioAdmin(uData) {
    const id = uData.id || genId(uData.rol === 'estilista' ? 'est' : 'usr');
    const payload = {
      nombre: String(uData.nombre || '').trim(),
      email: String(uData.email || '').trim().toLowerCase(),
      rol: uData.rol || 'usuario',
      telefono: String(uData.telefono || '').trim(),
      ciudad: String(uData.ciudad || '').trim(),
      estado: String(uData.estado || '').trim(),
      estudio: String(uData.estudio || '').trim(),
      especialidad: String(uData.especialidad || '').trim(),
      especialidades: Array.isArray(uData.especialidades) ? uData.especialidades.filter(Boolean) : [],
      bio: String(uData.bio || '').trim(),
      instagram: String(uData.instagram || '').trim(),
      foto: uData.foto || '',
      verificado: Boolean(uData.verificado),
      activo: uData.activo !== false,
      datosPago: String(uData.datosPago || '').trim(),
      creadoEn: uData.creadoEn || new Date().toISOString()
    };
    if (enDemo) {
      setDemo((d) => {
        const ex = d.usuarios.some((x) => x.id === id);
        return { ...d, usuarios: ex ? d.usuarios.map((x) => (x.id === id ? { id, ...payload } : x)) : [{ id, ...payload }, ...d.usuarios] };
      });
    } else {
      await setDoc(doc(db, 'usuarios', id), payload, { merge: true });
    }
    toast('Usuario guardado');
  }

  async function eliminarUsuarioAdmin(uid) {
    if (enDemo) {
      setDemo((d) => ({ ...d, usuarios: d.usuarios.filter((x) => x.id !== uid) }));
    } else {
      await deleteDoc(doc(db, 'usuarios', uid));
    }
    toast('Usuario eliminado');
  }

  // ---------- Reseñas ----------
  async function crearResena({ cursoId, rating, comentario }) {
    const id = genId('res');
    const payload = {
      cursoId,
      usuarioId: perfil.id,
      usuarioNombre: perfil.nombre || 'Alumna',
      rating: Number(rating) || 5,
      comentario: String(comentario || '').trim(),
      creadoEn: new Date().toISOString()
    };
    const prevRes = resenas.filter((r) => r.cursoId === cursoId);
    const todas = [...prevRes, payload];
    const avg = Math.round((todas.reduce((a, r) => a + r.rating, 0) / todas.length) * 10) / 10;

    if (enDemo) {
      setDemo((d) => ({
        ...d,
        resenas: [{ id, ...payload }, ...d.resenas],
        cursos: d.cursos.map((c) => (c.id === cursoId ? { ...c, ratingPromedio: avg, ratingCount: todas.length } : c))
      }));
    } else {
      await setDoc(doc(db, 'resenas', id), payload);
      await updateDoc(doc(db, 'cursos', cursoId), { ratingPromedio: avg, ratingCount: todas.length }).catch(() => {});
    }
    toast('⭐ ¡Gracias por tu reseña!');
  }

  async function eliminarResena(id) {
    if (enDemo) {
      setDemo((d) => ({ ...d, resenas: d.resenas.filter((r) => r.id !== id) }));
    } else {
      await deleteDoc(doc(db, 'resenas', id));
    }
    toast('Reseña eliminada');
  }

  // ---------- Retiros / Liquidaciones ----------
  async function solicitarRetiro({ montoUsd, metodo, datosPago }) {
    const id = genId('ret');
    const payload = {
      estilistaId: perfil.id,
      estilistaNombre: perfil.nombre,
      montoUsd: Number(montoUsd),
      metodo,
      datosPago: String(datosPago || '').trim(),
      estado: 'pendiente',
      creadoEn: new Date().toISOString()
    };
    if (enDemo) {
      setDemo((d) => ({ ...d, retiros: [{ id, ...payload }, ...d.retiros] }));
    } else {
      await setDoc(doc(db, 'retiros', id), payload);
    }
    toast('Solicitud de retiro enviada al administrador');
  }

  async function procesarRetiro(id, estado, notaAdmin = '') {
    const patch = { estado, notaAdmin, procesadoEn: new Date().toISOString() };
    if (enDemo) {
      setDemo((d) => ({ ...d, retiros: d.retiros.map((r) => (r.id === id ? { ...r, ...patch } : r)) }));
    } else {
      await updateDoc(doc(db, 'retiros', id), patch);
    }
    toast(estado === 'pagado' ? '💸 Retiro marcado como pagado' : 'Retiro actualizado');
  }

  // ---------- Configuración global ----------
  async function guardarConfig(nuevaConfig) {
    if (enDemo) {
      setDemo((d) => ({ ...d, config: { ...d.config, ...nuevaConfig } }));
    } else {
      await setDoc(doc(db, 'config', 'general'), { ...nuevaConfig, actualizadoEn: serverTimestamp() }, { merge: true });
    }
    toast('Ajustes globales guardados');
  }

  // ---------- Sembrar datos demo reales en Firestore (1 clic desde Admin) ----------
  async function sembrarDemoEnFirestore() {
    if (enDemo) {
      reiniciarDemo();
      return;
    }
    const batch = writeBatch(db);
    batch.set(doc(db, 'config', 'general'), CONFIG_DEMO, { merge: true });
    for (const c of CATEGORIAS_DEMO) batch.set(doc(db, 'categorias', c.id), c, { merge: true });
    for (const u of USUARIOS_DEMO) {
      if (u.rol === 'admin') continue; // no sobreescribir al admin real
      batch.set(doc(db, 'usuarios', u.id), u, { merge: true });
    }
    for (const c of CURSOS_DEMO) batch.set(doc(db, 'cursos', c.id), c, { merge: true });
    for (const r of RESENAS_DEMO) batch.set(doc(db, 'resenas', r.id), r, { merge: true });
    for (const co of COMPRAS_DEMO) batch.set(doc(db, 'compras', co.id), co, { merge: true });
    for (const rt of RETIROS_DEMO) batch.set(doc(db, 'retiros', rt.id), rt, { merge: true });
    await batch.commit();
    toast('🌱 ¡Catálogo y datos demo cargados en Firestore en vivo!');
  }

  const value = {
    fbUser,
    perfil,
    enDemo,
    demoExpira: demo?.expira || null,
    config,
    categorias,
    cursos,
    usuarios,
    estilistas,
    compras,
    resenas,
    retiros,
    tasaActiva,
    toastMsg,
    toast,
    deferredPrompt,
    setDeferredPrompt,
    activarDemo,
    reiniciarDemo,
    salirDemo,
    registrarUsuario,
    iniciarSesion,
    cerrarSesion,
    recuperarClave,
    actualizarPerfil,
    toggleFavorito,
    guardarCurso,
    revisarCurso,
    destacarCurso,
    eliminarCurso,
    registrarCompra,
    revisarCompra,
    eliminarCompra,
    marcarLeccion,
    guardarCategoria,
    eliminarCategoria,
    guardarUsuarioAdmin,
    eliminarUsuarioAdmin,
    crearResena,
    eliminarResena,
    solicitarRetiro,
    procesarRetiro,
    guardarConfig,
    sembrarDemoEnFirestore
  };

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}
