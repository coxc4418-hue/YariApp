// Utilidades generales de YariApp (moneda USD/Bs BCV, fechas, imágenes, video embed, WhatsApp)

export const ESTADOS_VE = [
  'Amazonas', 'Anzoátegui', 'Apure', 'Aragua', 'Barinas', 'Bolívar', 'Carabobo',
  'Cojedes', 'Delta Amacuro', 'Distrito Capital', 'Falcón', 'Guárico', 'La Guaira',
  'Lara', 'Mérida', 'Miranda', 'Monagas', 'Nueva Esparta', 'Portuguesa', 'Sucre',
  'Táchira', 'Trujillo', 'Yaracuy', 'Zulia'
];

export const NIVELES = ['Principiante', 'Intermedio', 'Avanzado', 'Todos los niveles'];
export const MODALIDADES = ['Online grabado', 'En vivo (Zoom)', 'Presencial', 'Híbrido'];

export function usd(n) {
  if (n == null || Number.isNaN(Number(n))) return '$0';
  const v = Number(n);
  return '$' + v.toLocaleString('es-VE', {
    minimumFractionDigits: Number.isInteger(v) ? 0 : 2,
    maximumFractionDigits: 2
  });
}

export function bs(n) {
  if (n == null || Number.isNaN(Number(n))) return 'Bs. 0,00';
  return 'Bs. ' + Number(n).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function fecha(t) {
  if (!t) return '—';
  const d = t?.toDate ? t.toDate() : new Date(t);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('es-VE', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function fechaHora(t) {
  if (!t) return '';
  const d = t?.toDate ? t.toDate() : new Date(t);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString('es-VE', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
}

export function genId(pref = 'id') {
  return `${pref}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function slugify(txt) {
  return String(txt || '')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || genId('cat');
}

export function enlaceWhatsApp(numero, texto = '') {
  const n = String(numero || '').replace(/\D/g, '');
  const ve = n.startsWith('0') ? '58' + n.slice(1) : n;
  return `https://wa.me/${ve}${texto ? '?text=' + encodeURIComponent(texto) : ''}`;
}

export function contarLecciones(curso) {
  return (curso?.modulos || []).reduce((acc, m) => acc + (m.lecciones?.length || 0), 0);
}

export function embedVideoUrl(url) {
  const u = String(url || '').trim();
  if (!u) return '';
  if (u.includes('youtube.com/embed/') || u.includes('player.vimeo.com/video/')) return u;
  const yt1 = u.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{6,})/);
  if (yt1) return `https://www.youtube.com/embed/${yt1[1]}`;
  const vm = u.match(/vimeo\.com\/(\d+)/);
  if (vm) return `https://player.vimeo.com/video/${vm[1]}`;
  return u;
}

let tasaCache = null;
export async function obtenerTasaBCV() {
  if (tasaCache && Date.now() - tasaCache.t < 20 * 60e3) return tasaCache.v;
  try {
    const r = await fetch('https://ve.dolarapi.com/v1/dolares/oficial');
    const j = await r.json();
    const v = Number(j.promedio || j.venta || j.compra);
    if (v > 0) {
      tasaCache = { v, t: Date.now() };
      return v;
    }
  } catch {}
  return 48.5;
}

export async function comprimirImagen(file, maxW = 900, quality = 0.72) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((ok, mal) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = mal;
      i.src = url;
    });
    const ratio = Math.min(1, maxW / Math.max(img.width, img.height));
    const c = document.createElement('canvas');
    c.width = Math.round(img.width * ratio);
    c.height = Math.round(img.height * ratio);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', quality);
  } finally {
    URL.revokeObjectURL(url);
  }
}

const ERRORES_FB = {
  'auth/invalid-credential': 'Correo o contraseña incorrectos.',
  'auth/wrong-password': 'Correo o contraseña incorrectos.',
  'auth/user-not-found': 'No encontramos una cuenta con ese correo.',
  'auth/email-already-in-use': 'Ya existe una cuenta registrada con ese correo.',
  'auth/weak-password': 'La contraseña debe tener al menos 6 caracteres.',
  'auth/invalid-email': 'El correo electrónico no es válido.',
  'auth/operation-not-allowed': 'Activa "Correo electrónico/contraseña" en Firebase Console → Authentication para iniciar sesión real (o usa el Modo Demo ahora mismo).',
  'auth/configuration-not-found': 'Falta activar Firebase Authentication (Correo/Contraseña) en la consola de Firebase. Mientras tanto puedes explorar todo con el Modo Demo.',
  'auth/too-many-requests': 'Demasiados intentos. Espera un momento.',
  'permission-denied': 'No tienes permisos para realizar esta acción.'
};

export function mensajeError(e) {
  return ERRORES_FB[e?.code] || e?.message || 'Ocurrió un error inesperado.';
}
