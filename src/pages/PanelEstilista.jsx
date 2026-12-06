import { useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import {
  Plus, Edit3, Trash2, DollarSign, BookOpen, Users, Clock,
  BadgeCheck, Wallet, User, Upload, AlertCircle
} from 'lucide-react';
import { useApp } from '../lib/store.jsx';
import CursoFormModal from '../components/CursoFormModal.jsx';
import { mxn, fecha, comprimirImagen, ESTADOS_MX } from '../lib/utils.js';

const BADGE_EST = {
  aprobado: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  en_revision: 'bg-amber-50 text-amber-800 border-amber-200',
  rechazado: 'bg-rose-50 text-rose-700 border-rose-200',
  borrador: 'bg-slate-100 text-slate-600 border-slate-200'
};

export default function PanelEstilista() {
  const {
    perfil, cursos, compras, retiros, config,
    eliminarCurso, actualizarPerfil, solicitarRetiro, toast
  } = useApp();

  const [tab, setTab] = useState('cursos');
  const [modalCurso, setModalCurso] = useState(null); // null | 'nuevo' | cursoObj
  const [retiroMonto, setRetiroMonto] = useState('');
  const [retiroMetodo, setRetiroMetodo] = useState('Transferencia SPEI');
  const [retiroDatos, setRetiroDatos] = useState(() => perfil?.datosPago || '');

  const [pf, setPf] = useState(() => ({
    nombre: perfil?.nombre || '',
    estudio: perfil?.estudio || '',
    especialidad: perfil?.especialidad || '',
    especialidadesTexto: (perfil?.especialidades || []).join(', '),
    bio: perfil?.bio || '',
    telefono: perfil?.telefono || '',
    instagram: perfil?.instagram || '',
    ciudad: perfil?.ciudad || '',
    estado: perfil?.estado || '',
    foto: perfil?.foto || '',
    datosPago: perfil?.datosPago || ''
  }));

  if (!perfil) return <Navigate to="/entrar" replace />;
  if (perfil.rol !== 'estilista' && perfil.rol !== 'admin') return <Navigate to="/mi-cuenta" replace />;

  const misCursos = cursos.filter((c) => c.estilistaId === perfil.id);
  const misVentas = compras.filter((c) => c.estilistaId === perfil.id);
  const ventasAprob = misVentas.filter((c) => c.estado === 'aprobado');
  const misRetiros = retiros.filter((r) => r.estilistaId === perfil.id);

  const totalNeto = ventasAprob.reduce((a, v) => a + Number(v.netoEstilistaMxn || v.montoMxn * 0.85), 0);
  const totalRetirado = misRetiros.filter((r) => r.estado !== 'rechazado').reduce((a, r) => a + Number(r.montoMxn || 0), 0);
  const disponible = Math.max(0, Math.round((totalNeto - totalRetirado) * 100) / 100);

  async function subirFoto(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await comprimirImagen(file, 450, 0.78);
      setPf((p) => ({ ...p, foto: dataUrl }));
    } catch {
      toast('No se pudo cargar la foto', 'warn');
    }
  }

  async function guardarMiPerfil(e) {
    e.preventDefault();
    await actualizarPerfil(perfil.id, {
      nombre: pf.nombre.trim(),
      estudio: pf.estudio.trim(),
      especialidad: pf.especialidad.trim(),
      especialidades: pf.especialidadesTexto.split(',').map((s) => s.trim()).filter(Boolean),
      bio: pf.bio.trim(),
      telefono: pf.telefono.trim(),
      instagram: pf.instagram.trim(),
      ciudad: pf.ciudad.trim(),
      estado: pf.estado,
      foto: pf.foto,
      datosPago: pf.datosPago.trim()
    });
  }

  async function pedirRetiro(e) {
    e.preventDefault();
    const m = Number(retiroMonto);
    if (!(m > 0) || m > disponible) return toast(`Ingresa un monto entre $10 MXN y ${mxn(disponible)}`, 'warn');
    if (!retiroDatos.trim()) return toast('Indica tu CLABE interbancaria SPEI, Mercado Pago o correo PayPal', 'warn');
    await solicitarRetiro({ montoMxn: m, metodo: retiroMetodo, datosPago: retiroDatos });
    setRetiroMonto('');
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-6">
      {/* Cabecera */}
      <div className="bg-luxury rounded-3xl p-6 sm:p-8 text-white flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <img src={perfil.foto || '/img/cat-unas.jpg'} alt={perfil.nombre} className="w-16 h-16 rounded-2xl object-cover border-2 border-[#E8BE87]" />
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#E8BE87]">
              <span>Panel de Estilista</span>
              {perfil.verificado && <BadgeCheck className="w-4 h-4" />}
            </div>
            <h1 className="font-editorial text-3xl font-bold">{perfil.nombre}</h1>
            <div className="text-xs text-[#DFC8D2]">{perfil.estudio || perfil.especialidad || 'Instructora YariApp'} · Comisión plataforma: {config.comisionPct ?? 15}%</div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setModalCurso('nuevo')}
          className="btn-gold px-5 py-3 rounded-2xl text-sm inline-flex items-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Subir nuevo curso
        </button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          ['Cursos publicados', misCursos.filter((c) => c.estado === 'aprobado').length, BookOpen],
          ['En revisión', misCursos.filter((c) => c.estado === 'en_revision').length, Clock],
          ['Alumnas inscritas', ventasAprob.length, Users],
          ['Saldo disponible', mxn(disponible), DollarSign]
        ].map(([k, v, Icon]) => (
          <div key={k} className="card-editorial p-5">
            <div className="flex items-center justify-between text-xs font-bold text-[#7D5C6E]">
              <span>{k}</span>
              <Icon className="w-4 h-4 text-[#B84A6A]" />
            </div>
            <div className="font-editorial text-3xl font-bold text-[#2A0E22] mt-1">{v}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          ['cursos', BookOpen, `Mis Cursos (${misCursos.length})`],
          ['ventas', Users, `Ventas y Alumnas (${misVentas.length})`],
          ['retiros', Wallet, `Ingresos y Retiros`],
          ['perfil', User, 'Perfil Público']
        ].map(([id, Icon, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`px-4 py-2.5 rounded-2xl text-xs font-bold inline-flex items-center gap-2 cursor-pointer transition ${
              tab === id ? 'bg-[#2A0E22] text-[#F6DFBA]' : 'bg-white border border-[#EFE2DA] text-[#5A394C] hover:bg-[#FAF0E2]'
            }`}
          >
            <Icon className="w-4 h-4" /> {label}
          </button>
        ))}
      </div>

      {/* TAB MIS CURSOS */}
      {tab === 'cursos' && (
        <div className="space-y-4">
          <div className="p-3.5 rounded-2xl bg-[#FAF0E2] border border-[#E7C697] text-xs text-[#4A2238]">
            💡 <b>Flujo de revisión:</b> Cuando creas o editas un curso, pasa automáticamente a <b>En revisión</b> para que el administrador de YariApp verifique calidad y temario antes de publicarlo.
          </div>

          {misCursos.length === 0 ? (
            <div className="card-editorial p-12 text-center space-y-3">
              <div className="text-4xl">💅</div>
              <h3 className="font-editorial text-2xl font-bold text-[#2A0E22]">Sube tu primer curso hoy</h3>
              <p className="text-sm text-[#7D5C6E]">Comparte tu técnica de uñas, pestañas, cabello o maquillaje y fija tu propio precio en MXN.</p>
              <button type="button" onClick={() => setModalCurso('nuevo')} className="btn-gold px-5 py-2.5 rounded-xl text-sm cursor-pointer">
                + Crear mi primer curso
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {misCursos.map((c) => (
                <div key={c.id} className="card-editorial p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <img src={c.portada || '/img/cat-unas.jpg'} alt={c.titulo} className="w-full sm:w-32 h-24 rounded-xl object-cover shrink-0" />
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${BADGE_EST[c.estado] || BADGE_EST.borrador}`}>
                        {c.estado === 'aprobado' ? '✓ Publicado' : c.estado === 'en_revision' ? '⏳ En revisión' : c.estado === 'rechazado' ? '✕ Requiere cambios' : 'Borrador'}
                      </span>
                      <span className="text-xs font-bold text-[#2A0E22]">{mxn(c.precioMxn)}</span>
                      <span className="text-xs text-[#8C6A7B]">· {c.ventasCount || 0} ventas</span>
                    </div>
                    <h3 className="font-editorial text-xl font-bold text-[#2A0E22] truncate">{c.titulo}</h3>
                    {c.estado === 'rechazado' && c.motivoRechazo && (
                      <div className="flex items-start gap-1.5 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-2 mt-1">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span><b>Observación del Admin:</b> {c.motivoRechazo}</span>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                    <Link to={`/curso/${c.id}`} className="px-3 py-2 rounded-xl border border-[#E7D6CC] text-xs font-bold text-[#2A0E22] hover:bg-[#FAF5F2]">
                      Ver
                    </Link>
                    <button
                      type="button"
                      onClick={() => setModalCurso(c)}
                      className="px-3 py-2 rounded-xl bg-[#FAF0E2] hover:bg-[#E8BE87] text-xs font-bold text-[#2A0E22] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => { if (confirm('¿Eliminar este curso permanentemente?')) eliminarCurso(c.id); }}
                      className="p-2 rounded-xl text-rose-600 hover:bg-rose-50 cursor-pointer"
                      title="Eliminar curso"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB VENTAS */}
      {tab === 'ventas' && (
        <div className="card-editorial p-5">
          <h2 className="font-editorial text-2xl font-bold text-[#2A0E22] mb-4">Alumnas y ventas de tus cursos</h2>
          {misVentas.length === 0 ? (
            <p className="text-sm text-[#7D5C6E]">Aún no tienes ventas registradas.</p>
          ) : (
            <div className="divide-y divide-[#F3E8E1]">
              {misVentas.map((v) => (
                <div key={v.id} className="py-3.5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-sm text-[#2A0E22]">{v.usuarioNombre} <span className="text-xs font-normal text-[#7D5C6E]">· {v.usuarioEmail}</span></div>
                    <div className="text-xs text-[#6B4E5E]">{v.cursoTitulo} · {fecha(v.creadoEn)}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-extrabold text-emerald-700">+{mxn(v.netoEstilistaMxn)} neto</div>
                    <div className="text-[11px] text-[#8C6A7B]">Venta {mxn(v.montoMxn)} · {v.estado}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB RETIROS */}
      {tab === 'retiros' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={pedirRetiro} className="lg:col-span-5 card-editorial p-6 space-y-4">
            <h2 className="font-editorial text-2xl font-bold text-[#2A0E22]">Solicitar retiro de ganancias</h2>
            <div className="p-4 rounded-2xl bg-[#FAF0E2] border border-[#E5C69A]">
              <div className="text-xs font-semibold text-[#5A394C]">Saldo disponible para retirar</div>
              <div className="font-editorial text-3xl font-bold text-[#2A0E22]">{mxn(disponible)}</div>
              <div className="text-[11px] text-[#7D5C6E]">Ganancias netas totales: {mxn(totalNeto)}</div>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#4A263A] mb-1">Monto a retirar (MXN)</label>
              <input className="input-yari" type="number" min="10" step="10" max={disponible} value={retiroMonto} onChange={(e) => setRetiroMonto(e.target.value)} placeholder="Ej. 500" required />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#4A263A] mb-1">Método de cobro</label>
              <select className="input-yari" value={retiroMetodo} onChange={(e) => setRetiroMetodo(e.target.value)}>
                <option>Transferencia SPEI</option>
                <option>Mercado Pago</option>
                <option>PayPal</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#4A263A] mb-1">Tus datos para recibir el depósito</label>
              <input className="input-yari" value={retiroDatos} onChange={(e) => setRetiroDatos(e.target.value)} placeholder="Banco, CLABE 18 dígitos y nombre titular" required />
            </div>
            <button type="submit" disabled={disponible <= 0} className="btn-gold w-full py-3 rounded-xl text-sm cursor-pointer disabled:opacity-50">
              Solicitar liquidación
            </button>
          </form>

          <div className="lg:col-span-7 card-editorial p-6">
            <h2 className="font-editorial text-2xl font-bold text-[#2A0E22] mb-4">Historial de retiros</h2>
            {misRetiros.length === 0 ? (
              <p className="text-sm text-[#7D5C6E]">No has solicitado retiros todavía.</p>
            ) : (
              <div className="divide-y divide-[#F3E8E1]">
                {misRetiros.map((r) => (
                  <div key={r.id} className="py-3 flex items-center justify-between gap-3">
                    <div>
                      <div className="font-bold text-sm text-[#2A0E22]">{mxn(r.montoMxn)} · {r.metodo}</div>
                      <div className="text-xs text-[#7D5C6E]">{r.datosPago} · {fecha(r.creadoEn)}</div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold border ${
                      r.estado === 'pagado' ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : r.estado === 'rechazado' ? 'bg-rose-50 text-rose-700 border-rose-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                    }`}>
                      {r.estado}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB PERFIL PÚBLICO */}
      {tab === 'perfil' && (
        <form onSubmit={guardarMiPerfil} className="card-editorial p-6 max-w-2xl space-y-4">
          <h2 className="font-editorial text-2xl font-bold text-[#2A0E22]">Tu Perfil Público de Estilista</h2>
          <div className="flex items-center gap-4">
            <img src={pf.foto || '/img/cat-unas.jpg'} alt="Avatar" className="w-16 h-16 rounded-2xl object-cover border-2 border-[#DDA96E]" />
            <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FAF0E2] hover:bg-[#E8BE87] text-xs font-bold text-[#2A0E22] cursor-pointer">
              <Upload className="w-3.5 h-3.5" /> Cambiar foto
              <input type="file" accept="image/*" hidden onChange={subirFoto} />
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div><label className="block text-xs font-bold text-[#4A263A] mb-1">Nombre público</label><input className="input-yari" value={pf.nombre} onChange={(e) => setPf({ ...pf, nombre: e.target.value })} /></div>
            <div><label className="block text-xs font-bold text-[#4A263A] mb-1">Nombre de tu estudio</label><input className="input-yari" value={pf.estudio} onChange={(e) => setPf({ ...pf, estudio: e.target.value })} /></div>
            <div><label className="block text-xs font-bold text-[#4A263A] mb-1">Título / Especialidad</label><input className="input-yari" value={pf.especialidad} onChange={(e) => setPf({ ...pf, especialidad: e.target.value })} /></div>
            <div><label className="block text-xs font-bold text-[#4A263A] mb-1">Instagram</label><input className="input-yari" value={pf.instagram} onChange={(e) => setPf({ ...pf, instagram: e.target.value })} /></div>
            <div><label className="block text-xs font-bold text-[#4A263A] mb-1">Teléfono / WhatsApp</label><input className="input-yari" value={pf.telefono} onChange={(e) => setPf({ ...pf, telefono: e.target.value })} /></div>
            <div><label className="block text-xs font-bold text-[#4A263A] mb-1">Ciudad</label><input className="input-yari" value={pf.ciudad} onChange={(e) => setPf({ ...pf, ciudad: e.target.value })} /></div>
            <div>
              <label className="block text-xs font-bold text-[#4A263A] mb-1">Estado</label>
              <select className="input-yari" value={pf.estado} onChange={(e) => setPf({ ...pf, estado: e.target.value })}>
                {ESTADOS_MX.map((e) => <option key={e}>{e}</option>)}
              </select>
            </div>
            <div><label className="block text-xs font-bold text-[#4A263A] mb-1">Etiquetas (separadas por coma)</label><input className="input-yari" value={pf.especialidadesTexto} onChange={(e) => setPf({ ...pf, especialidadesTexto: e.target.value })} /></div>
          </div>
          <div><label className="block text-xs font-bold text-[#4A263A] mb-1">Biografía profesional</label><textarea className="input-yari min-h-[84px]" value={pf.bio} onChange={(e) => setPf({ ...pf, bio: e.target.value })} /></div>
          <div><label className="block text-xs font-bold text-[#4A263A] mb-1">Datos de cobro predeterminados (CLABE SPEI / Mercado Pago / PayPal)</label><input className="input-yari" value={pf.datosPago} onChange={(e) => setPf({ ...pf, datosPago: e.target.value })} /></div>
          <button type="submit" className="btn-gold px-6 py-2.5 rounded-xl text-sm cursor-pointer">Guardar perfil</button>
        </form>
      )}

      {modalCurso && (
        <CursoFormModal
          cursoInicial={modalCurso === 'nuevo' ? null : modalCurso}
          onClose={() => setModalCurso(null)}
        />
      )}
    </div>
  );
}
