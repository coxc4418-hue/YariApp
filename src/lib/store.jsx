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
  increment,
  serverTimestamp,
  query,
  where
} from 'firebase/firestore';
import { auth, db } from './firebase.js';
import { CONFIG_DEMO } from '../data/demoData.js';
import { genId, slugify } from './utils.js';

const AppCtx = createContext(null);
export const useApp = () => useContext(AppCtx);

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
  const [toastMsg, setToastMsg] = useState(null);
  const [deferredPrompt, setDeferredPrompt] = useState(null);

  // Limpiar cualquier residuo viejo de localStorage si existió antes
  useEffect(() => {
    try {
      localStorage.removeItem('yariapp_demo_v1');
      localStorage.removeItem('yariapp_demo_mx_v2');
    } catch {}
  }, []);

  // Capturar evento PWA beforeinstallprompt
  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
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

  // Escuchar Firebase Auth real
  useEffect(() => {
    return onAuthStateChanged(auth, (u) => {
      setFbUser(u || null);
    });
  }, []);

  // Escuchar perfil del usuario autenticado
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

  // Escuchar colecciones públicas (config, categorías, reseñas)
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

  const config = fbConfig ? { ...CONFIG_DEMO, ...fbConfig } : CONFIG_DEMO;
  const categorias = useMemo(() => [...fbCategorias].sort((a, b) => (a.orden || 99) - (b.orden || 99)), [fbCategorias]);
  const cursos = useMemo(() => [...fbCursos].sort((a, b) => String(b.creadoEn || '').localeCompare(String(a.creadoEn || ''))), [fbCursos]);
  const usuarios = fbUsuarios;
  const estilistas = useMemo(() => usuarios.filter((u) => u.rol === 'estilista'), [usuarios]);
  const compras = useMemo(() => [...fbCompras].sort((a, b) => String(b.creadoEn || '').localeCompare(String(a.creadoEn || ''))), [fbCompras]);
  const resenas = useMemo(() => [...fbResenas].sort((a, b) => String(b.creadoEn || '').localeCompare(String(a.creadoEn || ''))), [fbResenas]);
  const retiros = useMemo(() => [...fbRetiros].sort((a, b) => String(b.creadoEn || '').localeCompare(String(a.creadoEn || ''))), [fbRetiros]);

  const perfil = useMemo(() => {
    if (fbPerfil) return fbPerfil;
    if (fbUser && fbUser.email === 'admin@yariapp.com') {
      return { id: fbUser.uid, nombre: fbUser.displayName || 'Admin YariApp', email: fbUser.email, rol: 'admin', verificado: true };
    }
    return null;
  }, [fbPerfil, fbUser]);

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
    toast(`Bienvenida a YariApp, ${datos.nombre.trim()}`);
    return cred.user;
  }

  async function iniciarSesion(email, password) {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    toast('Sesión iniciada');
    return cred.user;
  }

  async function cerrarSesion() {
    await signOut(auth);
    toast('Sesión cerrada');
  }

  async function recuperarClave(email) {
    await sendPasswordResetEmail(auth, email.trim());
    toast('Te enviamos un correo para restablecer tu contraseña');
  }

  // ---------- Perfil y Favoritos ----------
  async function actualizarPerfil(uid, datos) {
    await updateDoc(doc(db, 'usuarios', uid), { ...datos, actualizadoEn: new Date().toISOString() });
    toast('Perfil actualizado');
  }

  async function toggleFavorito(cursoId) {
    if (!perfil) {
      toast('Inicia sesión para guardar cursos en favoritos', 'warn');
      return;
    }
    const favs = new Set(perfil.favoritos || []);
    if (favs.has(cursoId)) favs.delete(cursoId);
    else favs.add(cursoId);
    await updateDoc(doc(db, 'usuarios', perfil.id), { favoritos: [...favs] });
  }

  // ---------- Cursos (Estilista + Admin) ----------
  async function guardarCurso(cursoData) {
    const esAdm = perfil?.rol === 'admin';
    const id = cursoData.id || genId('curso');
    const ahora = new Date().toISOString();
    const existente = cursos.find((c) => c.id === id);

    const estadoFinal = esAdm
      ? (cursoData.estado || existente?.estado || 'aprobado')
      : (cursoData.estado === 'borrador' ? 'borrador' : 'en_revision');

    const est = usuarios.find((u) => u.id === (cursoData.estilistaId || perfil?.id)) || perfil;
    const payload = {
      titulo: String(cursoData.titulo || '').trim(),
      subtitulo: String(cursoData.subtitulo || '').trim(),
      categoriaId: cursoData.categoriaId || 'unas',
      subcategoria: String(cursoData.subcategoria || '').trim(),
      estilistaId: est?.id || perfil?.id || '',
      estilistaNombre: cursoData.estilistaNombre || est?.nombre || 'Estilista YariApp',
      estilistaFoto: cursoData.estilistaFoto ?? est?.foto ?? '/img/cat-unas.jpg',
      estilistaVerificada: Boolean(est?.verificado),
      precioMxn: Math.max(0, Number(cursoData.precioMxn) || 0),
      precioAntesMxn: Number(cursoData.precioAntesMxn) > 0 ? Number(cursoData.precioAntesMxn) : null,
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

    await setDoc(doc(db, 'cursos', id), payload, { merge: true });
    toast(
      esAdm
        ? (existente ? 'Curso actualizado' : 'Curso creado')
        : (estadoFinal === 'borrador' ? 'Borrador guardado' : 'Curso enviado a revisión del administrador')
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
    await updateDoc(doc(db, 'cursos', cursoId), patch);
    toast(estado === 'aprobado' ? 'Curso aprobado y publicado' : 'Curso rechazado con observaciones');
  }

  async function destacarCurso(cursoId, destacado) {
    await updateDoc(doc(db, 'cursos', cursoId), { destacado });
    toast(destacado ? 'Curso marcado como destacado' : 'Curso quitado de destacados');
  }

  async function eliminarCurso(cursoId) {
    await deleteDoc(doc(db, 'cursos', cursoId));
    toast('Curso eliminado');
  }

  // ---------- Compras / Inscripciones ----------
  async function registrarCompra({ curso, metodo, referencia, titular, comprobante, usuarioObjetivo, aprobarDirecto = false }) {
    const usr = usuarioObjetivo || perfil;
    const comPct = Number(config.comisionPct ?? 15);
    const montoMxn = Number(curso.precioMxn || 0);
    const comisionMxn = Math.round(montoMxn * (comPct / 100) * 100) / 100;
    const netoEstilistaMxn = Math.round((montoMxn - comisionMxn) * 100) / 100;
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
      montoMxn,
      comisionPct: comPct,
      comisionMxn,
      netoEstilistaMxn,
      metodo: metodo || 'spei',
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

    await setDoc(doc(db, 'compras', id), payload);
    if (estado === 'aprobado') {
      await updateDoc(doc(db, 'cursos', curso.id), { ventasCount: increment(1) }).catch(() => {});
    }
    toast(estado === 'aprobado' ? 'Inscripción activada' : 'Pago enviado. Administración lo validará en breve.');
    return id;
  }

  async function revisarCompra(compra, estado, notaAdmin = '') {
    const patch = { estado, notaAdmin, revisadoEn: new Date().toISOString() };
    await updateDoc(doc(db, 'compras', compra.id), patch);
    if (estado === 'aprobado' && compra.estado !== 'aprobado') {
      await updateDoc(doc(db, 'cursos', compra.cursoId), { ventasCount: increment(1) }).catch(() => {});
    }
    toast(estado === 'aprobado' ? 'Pago aprobado · Acceso activado' : 'Pago rechazado');
  }

  async function eliminarCompra(compraId) {
    await deleteDoc(doc(db, 'compras', compraId));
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
    await updateDoc(doc(db, 'compras', compra.id), {
      progreso: prog,
      completado,
      codigoCertificado,
      ultimoAcceso: new Date().toISOString()
    });
    if (completado && !compra.completado) toast('Felicidades: completaste el curso y desbloqueaste tu certificado.');
  }

  // ---------- Categorías (Admin CRUD total) ----------
  async function guardarCategoria(cat) {
    const id = cat.id || slugify(cat.nombre);
    const payload = {
      nombre: String(cat.nombre || '').trim(),
      slug: id,
      icono: cat.icono || '•',
      descripcion: String(cat.descripcion || '').trim(),
      subcategorias: Array.isArray(cat.subcategorias) ? cat.subcategorias.filter(Boolean) : [],
      imagen: cat.imagen || '/img/hero-salon.jpg',
      orden: Number(cat.orden) || categorias.length + 1,
      activa: cat.activa !== false
    };
    await setDoc(doc(db, 'categorias', id), payload, { merge: true });
    toast('Categoría guardada');
  }

  async function eliminarCategoria(id) {
    await deleteDoc(doc(db, 'categorias', id));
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
    await setDoc(doc(db, 'usuarios', id), payload, { merge: true });
    toast('Usuario guardado');
  }

  async function eliminarUsuarioAdmin(uid) {
    await deleteDoc(doc(db, 'usuarios', uid));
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

    await setDoc(doc(db, 'resenas', id), payload);
    await updateDoc(doc(db, 'cursos', cursoId), { ratingPromedio: avg, ratingCount: todas.length }).catch(() => {});
    toast('Gracias por tu reseña');
  }

  async function eliminarResena(id) {
    await deleteDoc(doc(db, 'resenas', id));
    toast('Reseña eliminada');
  }

  // ---------- Retiros / Liquidaciones ----------
  async function solicitarRetiro({ montoMxn, metodo, datosPago }) {
    const id = genId('ret');
    await setDoc(doc(db, 'retiros', id), {
      estilistaId: perfil.id,
      estilistaNombre: perfil.nombre,
      montoMxn: Number(montoMxn),
      metodo,
      datosPago: String(datosPago || '').trim(),
      estado: 'pendiente',
      creadoEn: new Date().toISOString()
    });
    toast('Solicitud de retiro enviada');
  }

  async function procesarRetiro(id, estado, notaAdmin = '') {
    await updateDoc(doc(db, 'retiros', id), { estado, notaAdmin, procesadoEn: new Date().toISOString() });
    toast(estado === 'pagado' ? 'Retiro marcado como pagado' : 'Retiro actualizado');
  }

  // ---------- Configuración global ----------
  async function guardarConfig(nuevaConfig) {
    await setDoc(doc(db, 'config', 'general'), { ...nuevaConfig, actualizadoEn: serverTimestamp() }, { merge: true });
    toast('Ajustes globales guardados');
  }

  const value = {
    fbUser,
    perfil,
    config,
    categorias,
    cursos,
    usuarios,
    estilistas,
    compras,
    resenas,
    retiros,
    toastMsg,
    toast,
    deferredPrompt,
    setDeferredPrompt,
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
    guardarConfig
  };

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}
