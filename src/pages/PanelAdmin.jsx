import { useMemo, useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import {
  ShieldCheck, Clock, BookOpen, CreditCard, Users, FolderKanban,
  MessageSquare, Settings, Plus, Edit3, Trash2, CheckCircle2, XCircle,
  Star, BadgeCheck, Database, Eye, X, Wallet
} from 'lucide-react';
import { useApp } from '../lib/store.jsx';
import CursoFormModal from '../components/CursoFormModal.jsx';
import { mxn, fecha, contarLecciones, ESTADOS_MX } from '../lib/utils.js';

export default function PanelAdmin() {
  const {
    perfil, enDemo, config, categorias, cursos, usuarios, compras, resenas, retiros,
    revisarCurso, destacarCurso, eliminarCurso,
    revisarCompra, registrarCompra, eliminarCompra,
    guardarCategoria, eliminarCategoria,
    guardarUsuarioAdmin, eliminarUsuarioAdmin,
    eliminarResena, procesarRetiro, guardarConfig, sembrarDemoEnFirestore, toast
  } = useApp();

  const [tab, setTab] = useState('resumen');
  const [modalCurso, setModalCurso] = useState(null);
  const [modalCat, setModalCat] = useState(null);
  const [modalUsr, setModalUsr] = useState(null);
  const [modalInsc, setModalInsc] = useState(false);
  const [verCapture, setVerCapture] = useState(null);
  const [qCursos, setQCursos] = useState('');
  const [fEstadoCurso, setFEstadoCurso] = useState('todos');
  const [fEstadoPago, setFEstadoPago] = useState('pendiente');
  const [qUsr, setQUsr] = useState('');
  const [sembrando, setSembrando] = useState(false);

  // Estado formulario ajustes
  const [cfg, setCfg] = useState(() => structuredClone(config));
  // Estado inscripción manual
  const [inscUsrId, setInscUsrId] = useState('');
  const [inscCursoId, setInscCursoId] = useState('');

  const enRevision = useMemo(() => cursos.filter((c) => c.estado === 'en_revision'), [cursos]);
  const pagosPend = useMemo(() => compras.filter((p) => p.estado === 'pendiente'), [compras]);
  const retirosPend = useMemo(() => retiros.filter((r) => r.estado === 'pendiente'), [retiros]);
  const ventasAprob = useMemo(() => compras.filter((p) => p.estado === 'aprobado'), [compras]);
  const ingresosTotales = ventasAprob.reduce((a, p) => a + Number(p.montoMxn || 0), 0);
  const comisionesTotales = ventasAprob.reduce((a, p) => a + Number(p.comisionMxn || 0), 0);

  const cursosFiltrados = useMemo(() => {
    return cursos.filter((c) => {
      if (fEstadoCurso !== 'todos' && c.estado !== fEstadoCurso) return false;
      if (qCursos.trim()) {
        const hay = [c.titulo, c.estilistaNombre, c.subcategoria].join(' ').toLowerCase();
        if (!hay.includes(qCursos.toLowerCase())) return false;
      }
      return true;
    });
  }, [cursos, fEstadoCurso, qCursos]);

  const pagosFiltrados = useMemo(
    () => compras.filter((p) => fEstadoPago === 'todos' || p.estado === fEstadoPago),
    [compras, fEstadoPago]
  );

  const usuariosFiltrados = useMemo(
    () => usuarios.filter((u) => !qUsr.trim() || [u.nombre, u.email, u.rol, u.estudio, u.ciudad].join(' ').toLowerCase().includes(qUsr.toLowerCase())),
    [usuarios, qUsr]
  );

  if (!perfil) return <Navigate to="/entrar" replace />;
  if (perfil.rol !== 'admin') return <Navigate to={perfil.rol === 'estilista' ? '/estilista' : '/mi-cuenta'} replace />;

  async function sembrar() {
    setSembrando(true);
    try { await sembrarDemoEnFirestore(); } catch (e) { toast(e.message || 'Error al sembrar', 'warn'); }
    setSembrando(false);
  }

  async function rechazarCursoPrompt(c) {
    const motivo = prompt(`Motivo del rechazo / cambios solicitados para "${c.titulo}":`, 'Por favor mejora la descripción del temario y agrega al menos 2 clases.');
    if (motivo === null) return;
    await revisarCurso(c.id, 'rechazado', motivo);
  }

  async function rechazarPagoPrompt(p) {
    const nota = prompt('Motivo del rechazo (lo verá la alumna):', 'No pudimos ubicar esa referencia bancaria. Por favor verifica y vuelve a enviar.');
    if (nota === null) return;
    await revisarCompra(p, 'rechazado', nota);
  }

  async function crearInscripcionManual(e) {
    e.preventDefault();
    const u = usuarios.find((x) => x.id === inscUsrId);
    const c = cursos.find((x) => x.id === inscCursoId);
    if (!u || !c) return toast('Selecciona usuaria y curso', 'warn');
    await registrarCompra({
      curso: c,
      metodo: 'efectivo',
      referencia: 'ADMIN-MANUAL',
      titular: u.nombre,
      usuarioObjetivo: u,
      aprobarDirecto: true
    });
    setModalInsc(false);
  }

  async function guardarAjustes(e) {
    e.preventDefault();
    await guardarConfig({
      ...cfg,
      comisionPct: Math.min(60, Math.max(0, Number(cfg.comisionPct) || 0))
    });
  }

  const tabs = [
    ['resumen', ShieldCheck, 'Resumen', 0],
    ['revision', Clock, 'Revisión Cursos', enRevision.length],
    ['cursos', BookOpen, `Cursos (${cursos.length})`, 0],
    ['pagos', CreditCard, 'Pagos', pagosPend.length],
    ['usuarios', Users, `Usuarios (${usuarios.length})`, 0],
    ['categorias', FolderKanban, 'Categorías', 0],
    ['retiros', Wallet, 'Retiros y Reseñas', retirosPend.length],
    ['ajustes', Settings, 'Ajustes', 0]
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      {/* Encabezado Admin */}
      <div className="bg-luxury rounded-3xl p-6 sm:p-7 text-white flex flex-wrap items-center justify-between gap-4 border border-[#E5B982]/30">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#E8BE87]">Control Total · Administración</span>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold mt-1">Panel Maestro YariApp</h1>
          <p className="text-xs sm:text-sm text-[#DFC8D2]">Aprueba cursos, valida pagos, gestiona estilistas, categorías, usuarios y ajustes globales.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setModalCurso('nuevo')} className="btn-gold px-4 py-2.5 rounded-xl text-xs inline-flex items-center gap-1.5 cursor-pointer">
            <Plus className="w-4 h-4" /> Nuevo curso
          </button>
          {!enDemo && (
            <button type="button" onClick={sembrar} disabled={sembrando} className="px-4 py-2.5 rounded-xl bg-white/12 hover:bg-white/20 border border-white/20 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
              <Database className="w-4 h-4 text-[#E8BE87]" /> {sembrando ? 'Cargando…' : 'Sembrar datos demo en Firestore'}
            </button>
          )}
        </div>
      </div>

      {/* Navegación por pestañas */}
      <div className="flex flex-wrap gap-2">
        {tabs.map(([id, Icon, label, badge]) => (
          <button
            key={id}
            type="button"
            onClick={() => { setTab(id); if (id === 'ajustes') setCfg(structuredClone(config)); }}
            className={`px-3.5 py-2.5 rounded-2xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition ${
              tab === id ? 'bg-[#2A0E22] text-[#F6DFBA] shadow' : 'bg-white border border-[#EFE2DA] text-[#5A394C] hover:bg-[#FAF0E2]'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            <span>{label}</span>
            {badge > 0 && <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-[#B84A6A] text-white">{badge}</span>}
          </button>
        ))}
      </div>

      {/* ================= TAB RESUMEN ================= */}
      {tab === 'resumen' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              ['Ventas aprobadas', mxn(ingresosTotales), `${ventasAprob.length} inscripciones`],
              ['Comisión YariApp', mxn(comisionesTotales), `${config.comisionPct ?? 15}% por venta`],
              ['Cursos por revisar', enRevision.length, 'Esperando tu aprobación'],
              ['Pagos por validar', pagosPend.length, 'Comprobantes nuevos'],
              ['Cursos publicados', cursos.filter((c) => c.estado === 'aprobado').length, `${cursos.length} totales`],
              ['Estilistas registradas', usuarios.filter((u) => u.rol === 'estilista').length, `${usuarios.filter((u) => u.rol === 'estilista' && u.verificado).length} verificadas`],
              ['Categorías activas', categorias.filter((c) => c.activa !== false).length, 'Especialidades'],
              ['Retiros pendientes', retirosPend.length, 'Liquidaciones a estilistas']
            ].map(([titulo, val, sub]) => (
              <div key={titulo} className="card-editorial p-5">
                <div className="text-xs font-bold text-[#7D5C6E]">{titulo}</div>
                <div className="font-editorial text-3xl font-bold text-[#2A0E22] mt-1">{val}</div>
                <div className="text-[11px] text-[#9A7A8B] mt-0.5">{sub}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card-editorial p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-editorial text-2xl font-bold text-[#2A0E22]">⏳ Cola de revisión de cursos</h2>
                <button type="button" onClick={() => setTab('revision')} className="text-xs font-bold text-[#B84A6A] hover:underline cursor-pointer">Ver todos →</button>
              </div>
              {enRevision.length === 0 ? (
                <p className="text-sm text-[#7D5C6E]">¡Todo al día! No hay cursos pendientes por revisar.</p>
              ) : (
                enRevision.map((c) => (
                  <div key={c.id} className="p-3.5 rounded-2xl bg-[#FAF6F3] border border-[#EFE2DA] flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-bold text-sm text-[#2A0E22] truncate">{c.titulo}</div>
                      <div className="text-xs text-[#7D5C6E]">{c.estilistaNombre} · <b>{mxn(c.precioMxn)}</b></div>
                    </div>
                    <div className="flex gap-1.5 shrink-0">
                      <button type="button" onClick={() => revisarCurso(c.id, 'aprobado')} className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer">Aprobar</button>
                      <button type="button" onClick={() => rechazarCursoPrompt(c)} className="px-3 py-1.5 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-800 text-xs font-bold cursor-pointer">Rechazar</button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="card-editorial p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-editorial text-2xl font-bold text-[#2A0E22]">💳 Pagos por aprobar</h2>
                <button type="button" onClick={() => setTab('pagos')} className="text-xs font-bold text-[#B84A6A] hover:underline cursor-pointer">Ver todos →</button>
              </div>
              {pagosPend.length === 0 ? (
                <p className="text-sm text-[#7D5C6E]">No hay comprobantes pendientes por validar.</p>
              ) : (
                pagosPend.map((p) => (
                  <div key={p.id} className="p-3.5 rounded-2xl bg-[#FAF6F3] border border-[#EFE2DA] flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-bold text-sm text-[#2A0E22] truncate">{p.usuarioNombre} · {mxn(p.montoMxn)}</div>
                      <div className="text-xs text-[#7D5C6E] truncate">{p.cursoTitulo} · Ref. <b>{p.referencia}</b></div>
                    </div>
                    <div className="flex gap-1.5 shrink-0">
                      <button type="button" onClick={() => revisarCompra(p, 'aprobado')} className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer">Aprobar</button>
                      <button type="button" onClick={() => rechazarPagoPrompt(p)} className="px-3 py-1.5 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-800 text-xs font-bold cursor-pointer">Rechazar</button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB REVISIÓN DE CURSOS ================= */}
      {tab === 'revision' && (
        <div className="space-y-4">
          <h2 className="font-editorial text-3xl font-bold text-[#2A0E22]">
            Cursos pendientes de revisión y aprobación ({enRevision.length})
          </h2>
          {enRevision.length === 0 ? (
            <div className="card-editorial p-12 text-center space-y-2">
              <div className="text-4xl">✅</div>
              <div className="font-editorial text-2xl font-bold text-[#2A0E22]">No hay cursos esperando revisión</div>
              <p className="text-sm text-[#7D5C6E]">Cuando una estilista suba o edite un curso aparecerá aquí para que lo revises y apruebes.</p>
            </div>
          ) : (
            enRevision.map((c) => (
              <div key={c.id} className="card-editorial p-5 space-y-4">
                <div className="flex flex-col md:flex-row gap-5">
                  <img src={c.portada || '/img/cat-unas.jpg'} alt={c.titulo} className="w-full md:w-56 h-40 object-cover rounded-2xl border border-[#EFE2DA] shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 font-bold">⏳ Pendiente de revisión</span>
                      <span className="font-bold text-[#B84A6A]">{c.subcategoria || c.categoriaId}</span>
                      <span className="text-[#7D5C6E]">· {c.nivel} · {c.modalidad} · {c.duracionHoras}h ({contarLecciones(c)} clases)</span>
                    </div>
                    <h3 className="font-editorial text-2xl font-bold text-[#2A0E22]">{c.titulo}</h3>
                    <div className="text-xs text-[#6B4E5E]">Instructora: <b>{c.estilistaNombre}</b> · Precio asignado: <b className="text-[#2A0E22] text-sm">{mxn(c.precioMxn)}</b></div>
                    <p className="text-sm text-[#553848] leading-relaxed">{c.descripcion}</p>
                    <div className="text-xs text-[#6B4E5E] pt-1">
                      <b>Temario incluido:</b> {(c.modulos || []).map((m) => `${m.titulo} (${m.lecciones?.length || 0} clases)`).join(' · ') || 'Sin módulos'}
                    </div>
                  </div>
                </div>
                <div className="pt-3 border-t border-[#F2E7E0] flex flex-wrap items-center gap-2 justify-end">
                  <button type="button" onClick={() => setModalCurso(c)} className="px-3.5 py-2 rounded-xl border border-[#E7D6CC] text-xs font-bold text-[#2A0E22] hover:bg-[#FAF5F2] inline-flex items-center gap-1.5 cursor-pointer">
                    <Edit3 className="w-3.5 h-3.5" /> Editar antes de aprobar
                  </button>
                  <button type="button" onClick={() => rechazarCursoPrompt(c)} className="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
                    <XCircle className="w-4 h-4" /> Rechazar con cambios
                  </button>
                  <button type="button" onClick={() => revisarCurso(c.id, 'aprobado')} className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow">
                    <CheckCircle2 className="w-4 h-4" /> Aprobar y publicar ahora
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* ================= TAB TODOS LOS CURSOS ================= */}
      {tab === 'cursos' && (
        <div className="card-editorial p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-editorial text-2xl font-bold text-[#2A0E22]">Gestión total de cursos ({cursosFiltrados.length})</h2>
            <button type="button" onClick={() => setModalCurso('nuevo')} className="btn-gold px-4 py-2 rounded-xl text-xs inline-flex items-center gap-1.5 cursor-pointer">
              <Plus className="w-4 h-4" /> Crear curso nuevo
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input className="input-yari sm:col-span-2" value={qCursos} onChange={(e) => setQCursos(e.target.value)} placeholder="Buscar por título, estilista o especialidad…" />
            <select className="input-yari" value={fEstadoCurso} onChange={(e) => setFEstadoCurso(e.target.value)}>
              <option value="todos">Todos los estados</option>
              <option value="aprobado">Aprobados</option>
              <option value="en_revision">En revisión</option>
              <option value="rechazado">Rechazados</option>
              <option value="borrador">Borradores</option>
            </select>
          </div>

          <div className="divide-y divide-[#F3E8E1]">
            {cursosFiltrados.map((c) => (
              <div key={c.id} className="py-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <img src={c.portada || '/img/cat-unas.jpg'} alt={c.titulo} className="w-16 h-12 rounded-xl object-cover shrink-0" />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Link to={`/curso/${c.id}`} className="font-bold text-sm text-[#2A0E22] hover:text-[#B84A6A] truncate">{c.titulo}</Link>
                      {c.destacado && <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#FAF0E2] text-[#9A6200] font-bold">★ Destacado</span>}
                    </div>
                    <div className="text-xs text-[#7D5C6E]">
                      {c.estilistaNombre} · <b>{mxn(c.precioMxn)}</b> · Estado: <b>{c.estado}</b> · {c.ventasCount || 0} ventas
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => destacarCurso(c.id, !c.destacado)}
                    title="Destacar en portada"
                    className={`p-2 rounded-xl border cursor-pointer ${c.destacado ? 'bg-[#FAF0E2] border-[#E5B982] text-[#B77E42]' : 'border-[#EFE2DA] text-[#8C6A7B]'}`}
                  >
                    <Star className={`w-4 h-4 ${c.destacado ? 'fill-[#DDA96E]' : ''}`} />
                  </button>
                  {c.estado !== 'aprobado' && (
                    <button type="button" onClick={() => revisarCurso(c.id, 'aprobado')} className="px-2.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer">Aprobar</button>
                  )}
                  <button type="button" onClick={() => setModalCurso(c)} className="px-2.5 py-1.5 rounded-xl bg-[#FAF0E2] text-[#2A0E22] text-xs font-bold cursor-pointer">Editar</button>
                  <button type="button" onClick={() => { if (confirm(`¿Eliminar "${c.titulo}"?`)) eliminarCurso(c.id); }} className="p-2 rounded-xl text-rose-600 hover:bg-rose-50 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================= TAB PAGOS Y COMPRAS ================= */}
      {tab === 'pagos' && (
        <div className="card-editorial p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-editorial text-2xl font-bold text-[#2A0E22]">Pagos e Inscripciones</h2>
            <button type="button" onClick={() => { setInscUsrId(usuarios[0]?.id || ''); setInscCursoId(cursos[0]?.id || ''); setModalInsc(true); }} className="btn-gold px-4 py-2 rounded-xl text-xs inline-flex items-center gap-1.5 cursor-pointer">
              <Plus className="w-4 h-4" /> Crear inscripción manual
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {['pendiente', 'aprobado', 'rechazado', 'todos'].map((est) => (
              <button
                key={est}
                type="button"
                onClick={() => setFEstadoPago(est)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold capitalize cursor-pointer ${
                  fEstadoPago === est ? 'bg-[#2A0E22] text-[#F6DFBA]' : 'bg-[#FAF5F2] text-[#5A394C]'
                }`}
              >
                {est}
              </button>
            ))}
          </div>

          {pagosFiltrados.length === 0 ? (
            <p className="text-sm text-[#7D5C6E] py-6 text-center">No hay pagos en esta categoría.</p>
          ) : (
            <div className="divide-y divide-[#F3E8E1]">
              {pagosFiltrados.map((p) => (
                <div key={p.id} className="py-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-sm text-[#2A0E22]">{p.usuarioNombre} <span className="text-xs font-normal text-[#7D5C6E]">({p.usuarioEmail})</span></div>
                    <div className="text-xs text-[#4A263A]">{p.cursoTitulo} · Estilista: <b>{p.estilistaNombre}</b></div>
                    <div className="text-xs text-[#7D5C6E]">
                      <b>{mxn(p.montoMxn)}</b> · {p.metodo} · Ref. <b className="text-[#2A0E22]">{p.referencia}</b> · {fecha(p.creadoEn)}
                    </div>
                    {p.comprobante && (
                      <button type="button" onClick={() => setVerCapture(p.comprobante)} className="text-xs font-bold text-[#B84A6A] hover:underline inline-flex items-center gap-1 mt-1 cursor-pointer">
                        <Eye className="w-3.5 h-3.5" /> Ver comprobante adjunto
                      </button>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {p.estado === 'pendiente' ? (
                      <>
                        <button type="button" onClick={() => revisarCompra(p, 'aprobado')} className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer">Aprobar</button>
                        <button type="button" onClick={() => rechazarPagoPrompt(p)} className="px-3 py-1.5 rounded-xl bg-rose-100 text-rose-800 text-xs font-bold cursor-pointer">Rechazar</button>
                      </>
                    ) : (
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${p.estado === 'aprobado' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                        {p.estado}
                      </span>
                    )}
                    <button type="button" onClick={() => { if (confirm('¿Borrar registro de pago?')) eliminarCompra(p.id); }} className="p-2 text-rose-600 hover:bg-rose-50 rounded-xl cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ================= TAB USUARIOS Y ESTILISTAS ================= */}
      {tab === 'usuarios' && (
        <div className="card-editorial p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-editorial text-2xl font-bold text-[#2A0E22]">Estilistas y Usuarios ({usuariosFiltrados.length})</h2>
            <button type="button" onClick={() => setModalUsr({ rol: 'estilista', verificado: true })} className="btn-gold px-4 py-2 rounded-xl text-xs inline-flex items-center gap-1.5 cursor-pointer">
              <Plus className="w-4 h-4" /> Crear usuario / estilista
            </button>
          </div>
          <input className="input-yari" value={qUsr} onChange={(e) => setQUsr(e.target.value)} placeholder="Buscar por nombre, correo, rol o ciudad…" />

          <div className="divide-y divide-[#F3E8E1]">
            {usuariosFiltrados.map((u) => (
              <div key={u.id} className="py-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <img src={u.foto || '/img/cat-unas.jpg'} alt={u.nombre} className="w-11 h-11 rounded-full object-cover border border-[#E5B982] shrink-0" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <b className="text-sm text-[#2A0E22]">{u.nombre}</b>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        u.rol === 'admin' ? 'bg-[#2A0E22] text-[#F6DFBA]' : u.rol === 'estilista' ? 'bg-[#FAF0E2] text-[#9A6200]' : 'bg-slate-100 text-slate-600'
                      }`}>{u.rol}</span>
                      {u.rol === 'estilista' && u.verificado && <BadgeCheck className="w-4 h-4 text-[#B84A6A]" />}
                    </div>
                    <div className="text-xs text-[#7D5C6E] truncate">{u.email} {u.telefono ? `· ${u.telefono}` : ''} {u.estudio ? `· ${u.estudio}` : ''}</div>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  {u.rol === 'estilista' && (
                    <button
                      type="button"
                      onClick={() => guardarUsuarioAdmin({ ...u, verificado: !u.verificado })}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                        u.verificado ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-white text-[#5A394C] border-[#E7D6CC]'
                      }`}
                    >
                      {u.verificado ? '✓ Verificada' : 'Verificar'}
                    </button>
                  )}
                  <button type="button" onClick={() => setModalUsr(u)} className="px-2.5 py-1.5 rounded-xl bg-[#FAF0E2] text-[#2A0E22] text-xs font-bold cursor-pointer">Editar</button>
                  {u.id !== perfil.id && (
                    <button type="button" onClick={() => { if (confirm(`¿Eliminar a ${u.nombre}?`)) eliminarUsuarioAdmin(u.id); }} className="p-2 text-rose-600 hover:bg-rose-50 rounded-xl cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================= TAB CATEGORÍAS ================= */}
      {tab === 'categorias' && (
        <div className="card-editorial p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-editorial text-2xl font-bold text-[#2A0E22]">Categorías del Marketplace ({categorias.length})</h2>
            <button type="button" onClick={() => setModalCat({ icono: '💅', orden: categorias.length + 1, activa: true, imagen: '/img/cat-unas.jpg', subcategorias: [] })} className="btn-gold px-4 py-2 rounded-xl text-xs inline-flex items-center gap-1.5 cursor-pointer">
              <Plus className="w-4 h-4" /> Nueva categoría
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {categorias.map((c) => (
              <div key={c.id} className="p-4 rounded-2xl border border-[#EFE2DA] bg-[#FDF9F7] flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="font-bold text-sm text-[#2A0E22]">{c.icono} {c.nombre} <span className="text-xs font-normal text-[#8C6A7B]">(#{c.orden})</span></div>
                  <p className="text-xs text-[#6B4E5E]">{c.descripcion}</p>
                  <div className="flex flex-wrap gap-1 pt-1">
                    {(c.subcategorias || []).map((s) => <span key={s} className="px-2 py-0.5 rounded-full bg-white border border-[#EFE2DA] text-[10px] font-semibold text-[#5A394C]">{s}</span>)}
                  </div>
                </div>
                <div className="flex gap-1 shrink-0">
                  <button type="button" onClick={() => setModalCat(c)} className="p-2 rounded-xl bg-[#FAF0E2] text-[#2A0E22] cursor-pointer"><Edit3 className="w-4 h-4" /></button>
                  <button type="button" onClick={() => { if (confirm(`¿Eliminar categoría "${c.nombre}"?`)) eliminarCategoria(c.id); }} className="p-2 rounded-xl text-rose-600 hover:bg-rose-50 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================= TAB RETIROS Y RESEÑAS ================= */}
      {tab === 'retiros' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card-editorial p-5 space-y-3">
            <h2 className="font-editorial text-2xl font-bold text-[#2A0E22]">💸 Retiros de estilistas ({retiros.length})</h2>
            {retiros.length === 0 ? <p className="text-sm text-[#7D5C6E]">No hay solicitudes de retiro.</p> : (
              <div className="divide-y divide-[#F3E8E1]">
                {retiros.map((r) => (
                  <div key={r.id} className="py-3 flex items-center justify-between gap-3">
                    <div>
                      <div className="font-bold text-sm text-[#2A0E22]">{r.estilistaNombre} · {mxn(r.montoMxn)}</div>
                      <div className="text-xs text-[#7D5C6E]">{r.metodo} · {r.datosPago}</div>
                    </div>
                    {r.estado === 'pendiente' ? (
                      <div className="flex gap-1.5">
                        <button type="button" onClick={() => procesarRetiro(r.id, 'pagado')} className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer">Marcar pagado</button>
                        <button type="button" onClick={() => procesarRetiro(r.id, 'rechazado')} className="px-3 py-1.5 rounded-xl bg-rose-100 text-rose-800 text-xs font-bold cursor-pointer">Rechazar</button>
                      </div>
                    ) : <span className="px-2.5 py-1 rounded-full bg-slate-100 text-xs font-bold">{r.estado}</span>}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card-editorial p-5 space-y-3">
            <h2 className="font-editorial text-2xl font-bold text-[#2A0E22]">⭐ Moderación de reseñas ({resenas.length})</h2>
            {resenas.length === 0 ? <p className="text-sm text-[#7D5C6E]">Sin reseñas aún.</p> : (
              <div className="divide-y divide-[#F3E8E1]">
                {resenas.map((r) => (
                  <div key={r.id} className="py-3 flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs font-bold text-[#2A0E22]">{r.usuarioNombre} · {'★'.repeat(r.rating)}</div>
                      <p className="text-xs text-[#5B3B4D] mt-0.5">{r.comentario}</p>
                    </div>
                    <button type="button" onClick={() => eliminarResena(r.id)} className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= TAB AJUSTES GLOBALES ================= */}
      {tab === 'ajustes' && (
        <form onSubmit={guardarAjustes} className="card-editorial p-6 space-y-5 max-w-3xl">
          <h2 className="font-editorial text-2xl font-bold text-[#2A0E22]">Ajustes generales de YariApp</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><label className="block text-xs font-bold text-[#4A263A] mb-1">Nombre de la app</label><input className="input-yari" value={cfg.nombreApp || ''} onChange={(e) => setCfg({ ...cfg, nombreApp: e.target.value })} /></div>
            <div><label className="block text-xs font-bold text-[#4A263A] mb-1">Comisión de la plataforma (%)</label><input className="input-yari" type="number" min="0" max="60" value={cfg.comisionPct ?? 15} onChange={(e) => setCfg({ ...cfg, comisionPct: e.target.value })} /></div>
            <div><label className="block text-xs font-bold text-[#4A263A] mb-1">WhatsApp de soporte México (ej. 525548219034)</label><input className="input-yari" value={cfg.whatsapp || ''} onChange={(e) => setCfg({ ...cfg, whatsapp: e.target.value })} /></div>
            <div><label className="block text-xs font-bold text-[#4A263A] mb-1">Correo de soporte</label><input className="input-yari" value={cfg.correo || ''} onChange={(e) => setCfg({ ...cfg, correo: e.target.value })} /></div>
            <div className="sm:col-span-2"><label className="block text-xs font-bold text-[#4A263A] mb-1">Banner superior promocional</label><input className="input-yari" value={cfg.bannerPromo || ''} onChange={(e) => setCfg({ ...cfg, bannerPromo: e.target.value })} /></div>
          </div>

          <div className="pt-3 border-t border-[#F2E7E0] space-y-3">
            <h3 className="font-editorial text-xl font-bold text-[#2A0E22]">Cuentas de cobro en México (MXN)</h3>
            <div className="p-4 rounded-2xl bg-[#FAF6F3] border border-[#EFE2DA] space-y-3">
              <label className="inline-flex items-center gap-2 text-xs font-bold text-[#2A0E22]">
                <input type="checkbox" checked={cfg.pago?.spei?.activo !== false} onChange={(e) => setCfg({ ...cfg, pago: { ...cfg.pago, spei: { ...cfg.pago?.spei, activo: e.target.checked } } })} />
                🏦 Transferencia SPEI activa
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input className="input-yari text-xs" placeholder="Banco (ej. BBVA México)" value={cfg.pago?.spei?.banco || ''} onChange={(e) => setCfg({ ...cfg, pago: { ...cfg.pago, spei: { ...cfg.pago?.spei, banco: e.target.value } } })} />
                <input className="input-yari text-xs" placeholder="CLABE 18 dígitos" value={cfg.pago?.spei?.clabe || ''} onChange={(e) => setCfg({ ...cfg, pago: { ...cfg.pago, spei: { ...cfg.pago?.spei, clabe: e.target.value } } })} />
                <input className="input-yari text-xs" placeholder="Beneficiario" value={cfg.pago?.spei?.beneficiario || ''} onChange={(e) => setCfg({ ...cfg, pago: { ...cfg.pago, spei: { ...cfg.pago?.spei, beneficiario: e.target.value } } })} />
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-[#FAF6F3] border border-[#EFE2DA] space-y-3">
              <label className="inline-flex items-center gap-2 text-xs font-bold text-[#2A0E22]">
                <input type="checkbox" checked={Boolean(cfg.pago?.oxxo?.activo)} onChange={(e) => setCfg({ ...cfg, pago: { ...cfg.pago, oxxo: { ...cfg.pago?.oxxo, activo: e.target.checked } } })} />
                🏪 Depósito en OXXO activo
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input className="input-yari text-xs" placeholder="Número de tarjeta (16 dígitos)" value={cfg.pago?.oxxo?.tarjeta || ''} onChange={(e) => setCfg({ ...cfg, pago: { ...cfg.pago, oxxo: { ...cfg.pago?.oxxo, tarjeta: e.target.value } } })} />
                <input className="input-yari text-xs" placeholder="Banco / Spin by OXXO" value={cfg.pago?.oxxo?.banco || ''} onChange={(e) => setCfg({ ...cfg, pago: { ...cfg.pago, oxxo: { ...cfg.pago?.oxxo, banco: e.target.value } } })} />
                <input className="input-yari text-xs" placeholder="Titular" value={cfg.pago?.oxxo?.titular || ''} onChange={(e) => setCfg({ ...cfg, pago: { ...cfg.pago, oxxo: { ...cfg.pago?.oxxo, titular: e.target.value } } })} />
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-[#FAF6F3] border border-[#EFE2DA] space-y-3">
              <label className="inline-flex items-center gap-2 text-xs font-bold text-[#2A0E22]">
                <input type="checkbox" checked={Boolean(cfg.pago?.mercadoPago?.activo)} onChange={(e) => setCfg({ ...cfg, pago: { ...cfg.pago, mercadoPago: { ...cfg.pago?.mercadoPago, activo: e.target.checked } } })} />
                💙 Mercado Pago activo
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input className="input-yari text-xs" placeholder="Alias Mercado Pago" value={cfg.pago?.mercadoPago?.alias || ''} onChange={(e) => setCfg({ ...cfg, pago: { ...cfg.pago, mercadoPago: { ...cfg.pago?.mercadoPago, alias: e.target.value } } })} />
                <input className="input-yari text-xs" placeholder="CLABE STP" value={cfg.pago?.mercadoPago?.clabe || ''} onChange={(e) => setCfg({ ...cfg, pago: { ...cfg.pago, mercadoPago: { ...cfg.pago?.mercadoPago, clabe: e.target.value } } })} />
                <input className="input-yari text-xs" placeholder="Titular" value={cfg.pago?.mercadoPago?.titular || ''} onChange={(e) => setCfg({ ...cfg, pago: { ...cfg.pago, mercadoPago: { ...cfg.pago?.mercadoPago, titular: e.target.value } } })} />
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-[#FAF6F3] border border-[#EFE2DA] space-y-3">
              <label className="inline-flex items-center gap-2 text-xs font-bold text-[#2A0E22]">
                <input type="checkbox" checked={Boolean(cfg.pago?.paypal?.activo)} onChange={(e) => setCfg({ ...cfg, pago: { ...cfg.pago, paypal: { ...cfg.pago?.paypal, activo: e.target.checked } } })} />
                💳 PayPal / Tarjeta activo
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input className="input-yari text-xs" placeholder="Correo PayPal" value={cfg.pago?.paypal?.correo || ''} onChange={(e) => setCfg({ ...cfg, pago: { ...cfg.pago, paypal: { ...cfg.pago?.paypal, correo: e.target.value } } })} />
                <input className="input-yari text-xs" placeholder="Nota" value={cfg.pago?.paypal?.nota || ''} onChange={(e) => setCfg({ ...cfg, pago: { ...cfg.pago, paypal: { ...cfg.pago?.paypal, nota: e.target.value } } })} />
              </div>
            </div>
          </div>

          <button type="submit" className="btn-gold px-6 py-3 rounded-xl text-sm cursor-pointer">Guardar ajustes globales</button>
        </form>
      )}

      {/* ================= MODALES CRUD ================= */}
      {modalCurso && (
        <CursoFormModal cursoInicial={modalCurso === 'nuevo' ? null : modalCurso} onClose={() => setModalCurso(null)} />
      )}

      {modalCat && (
        <ModalCategoria inicial={modalCat} onClose={() => setModalCat(null)} onSave={async (d) => { await guardarCategoria(d); setModalCat(null); }} />
      )}

      {modalUsr && (
        <ModalUsuario inicial={modalUsr} onClose={() => setModalUsr(null)} onSave={async (d) => { await guardarUsuarioAdmin(d); setModalUsr(null); }} />
      )}

      {modalInsc && (
        <div className="fixed inset-0 z-50 bg-[#170612]/70 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={crearInscripcionManual} className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-2xl font-bold text-[#2A0E22]">Inscripción manual</h3>
              <button type="button" onClick={() => setModalInsc(false)} className="p-1.5 rounded-full hover:bg-[#F7EFEA] cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#4A263A] mb-1">Usuario / Alumna</label>
              <select className="input-yari" value={inscUsrId} onChange={(e) => setInscUsrId(e.target.value)}>
                {usuarios.map((u) => <option key={u.id} value={u.id}>{u.nombre} ({u.email})</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#4A263A] mb-1">Curso</label>
              <select className="input-yari" value={inscCursoId} onChange={(e) => setInscCursoId(e.target.value)}>
                {cursos.map((c) => <option key={c.id} value={c.id}>{c.titulo} ({mxn(c.precioMxn)})</option>)}
              </select>
            </div>
            <button type="submit" className="btn-gold w-full py-3 rounded-xl text-sm cursor-pointer">Activar acceso inmediato</button>
          </form>
        </div>
      )}

      {verCapture && (
        <div className="fixed inset-0 z-50 bg-[#170612]/80 flex items-center justify-center p-4" onClick={() => setVerCapture(null)}>
          <div className="bg-white rounded-3xl p-4 max-w-md w-full space-y-3" onClick={(e) => e.stopPropagation()}>
            <img src={verCapture} alt="Comprobante" className="w-full rounded-2xl max-h-[70vh] object-contain" />
            <button type="button" onClick={() => setVerCapture(null)} className="btn-plum w-full py-2.5 rounded-xl text-xs cursor-pointer">Cerrar</button>
          </div>
        </div>
      )}
    </div>
  );
}

function ModalCategoria({ inicial, onClose, onSave }) {
  const [f, setF] = useState({
    id: inicial.id || '',
    nombre: inicial.nombre || '',
    icono: inicial.icono || '💅',
    descripcion: inicial.descripcion || '',
    subTexto: (inicial.subcategorias || []).join(', '),
    imagen: inicial.imagen || '/img/cat-unas.jpg',
    orden: inicial.orden || 1,
    activa: inicial.activa !== false
  });
  return (
    <div className="fixed inset-0 z-50 bg-[#170612]/70 backdrop-blur-sm flex items-center justify-center p-4">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSave({ ...f, subcategorias: f.subTexto.split(',').map((s) => s.trim()).filter(Boolean) });
        }}
        className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <h3 className="font-editorial text-2xl font-bold text-[#2A0E22]">{inicial.id ? 'Editar categoría' : 'Nueva categoría'}</h3>
          <button type="button" onClick={onClose} className="p-1.5 rounded-full hover:bg-[#F7EFEA] cursor-pointer"><X className="w-5 h-5" /></button>
        </div>
        <div className="grid grid-cols-4 gap-3">
          <div><label className="block text-xs font-bold mb-1">Ícono</label><input className="input-yari text-center" value={f.icono} onChange={(e) => setF({ ...f, icono: e.target.value })} /></div>
          <div className="col-span-3"><label className="block text-xs font-bold mb-1">Nombre *</label><input className="input-yari" value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} required /></div>
        </div>
        <div><label className="block text-xs font-bold mb-1">Descripción</label><input className="input-yari" value={f.descripcion} onChange={(e) => setF({ ...f, descripcion: e.target.value })} /></div>
        <div><label className="block text-xs font-bold mb-1">Subcategorías (separadas por coma)</label><input className="input-yari" value={f.subTexto} onChange={(e) => setF({ ...f, subTexto: e.target.value })} placeholder="Manicure Ruso, Acrílico, Pedicure Spa" /></div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold mb-1">Imagen</label>
            <select className="input-yari" value={f.imagen} onChange={(e) => setF({ ...f, imagen: e.target.value })}>
              <option value="/img/cat-unas.jpg">Uñas</option>
              <option value="/img/cat-pestanas.jpg">Pestañas</option>
              <option value="/img/cat-cabello.jpg">Cabello</option>
              <option value="/img/cat-maquillaje.jpg">Maquillaje</option>
              <option value="/img/hero-salon.jpg">Estudio / Spa</option>
            </select>
          </div>
          <div><label className="block text-xs font-bold mb-1">Orden</label><input className="input-yari" type="number" min="1" value={f.orden} onChange={(e) => setF({ ...f, orden: Number(e.target.value) })} /></div>
        </div>
        <label className="inline-flex items-center gap-2 text-xs font-bold"><input type="checkbox" checked={f.activa} onChange={(e) => setF({ ...f, activa: e.target.checked })} /> Categoría activa y visible</label>
        <button type="submit" className="btn-gold w-full py-3 rounded-xl text-sm cursor-pointer">Guardar categoría</button>
      </form>
    </div>
  );
}

function ModalUsuario({ inicial, onClose, onSave }) {
  const [f, setF] = useState({
    id: inicial.id || '',
    nombre: inicial.nombre || '',
    email: inicial.email || '',
    rol: inicial.rol || 'estilista',
    telefono: inicial.telefono || '',
    ciudad: inicial.ciudad || '',
    estado: inicial.estado || 'Ciudad de México',
    estudio: inicial.estudio || '',
    especialidad: inicial.especialidad || '',
    espTexto: (inicial.especialidades || []).join(', '),
    instagram: inicial.instagram || '',
    bio: inicial.bio || '',
    foto: inicial.foto || '/img/cat-unas.jpg',
    verificado: Boolean(inicial.verificado)
  });
  return (
    <div className="fixed inset-0 z-50 bg-[#170612]/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSave({ ...f, especialidades: f.espTexto.split(',').map((s) => s.trim()).filter(Boolean) });
        }}
        className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-3 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <h3 className="font-editorial text-2xl font-bold text-[#2A0E22]">{inicial.id ? 'Editar usuario' : 'Crear usuario / estilista'}</h3>
          <button type="button" onClick={onClose} className="p-1.5 rounded-full hover:bg-[#F7EFEA] cursor-pointer"><X className="w-5 h-5" /></button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div><label className="block text-xs font-bold mb-1">Nombre *</label><input className="input-yari" value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} required /></div>
          <div><label className="block text-xs font-bold mb-1">Correo *</label><input className="input-yari" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required /></div>
          <div>
            <label className="block text-xs font-bold mb-1">Rol</label>
            <select className="input-yari" value={f.rol} onChange={(e) => setF({ ...f, rol: e.target.value })}>
              <option value="usuario">Alumna / Usuario</option>
              <option value="estilista">Estilista / Instructora</option>
              <option value="admin">Administrador</option>
            </select>
          </div>
          <div><label className="block text-xs font-bold mb-1">Teléfono</label><input className="input-yari" value={f.telefono} onChange={(e) => setF({ ...f, telefono: e.target.value })} /></div>
          <div><label className="block text-xs font-bold mb-1">Ciudad</label><input className="input-yari" value={f.ciudad} onChange={(e) => setF({ ...f, ciudad: e.target.value })} /></div>
          <div>
            <label className="block text-xs font-bold mb-1">Estado</label>
            <select className="input-yari" value={f.estado} onChange={(e) => setF({ ...f, estado: e.target.value })}>
              {ESTADOS_MX.map((e) => <option key={e}>{e}</option>)}
            </select>
          </div>
        </div>
        {f.rol === 'estilista' && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div><label className="block text-xs font-bold mb-1">Estudio</label><input className="input-yari" value={f.estudio} onChange={(e) => setF({ ...f, estudio: e.target.value })} /></div>
              <div><label className="block text-xs font-bold mb-1">Especialidad</label><input className="input-yari" value={f.especialidad} onChange={(e) => setF({ ...f, especialidad: e.target.value })} /></div>
            </div>
            <div><label className="block text-xs font-bold mb-1">Instagram</label><input className="input-yari" value={f.instagram} onChange={(e) => setF({ ...f, instagram: e.target.value })} /></div>
            <div><label className="block text-xs font-bold mb-1">Biografía</label><textarea className="input-yari min-h-[70px]" value={f.bio} onChange={(e) => setF({ ...f, bio: e.target.value })} /></div>
            <label className="inline-flex items-center gap-2 text-xs font-bold"><input type="checkbox" checked={f.verificado} onChange={(e) => setF({ ...f, verificado: e.target.checked })} /> Estilista verificada (insignia oficial)</label>
          </>
        )}
        <button type="submit" className="btn-gold w-full py-3 rounded-xl text-sm cursor-pointer">Guardar usuario</button>
      </form>
    </div>
  );
}
