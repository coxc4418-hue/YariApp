import { useEffect, useMemo, useState } from 'react';
import { Navigate, Link, useSearchParams } from 'react-router-dom';
import {
  LayoutDashboard, Clock, BookOpen, CreditCard, Users, FolderKanban,
  Wallet, Settings, Plus, Edit3, Trash2, CheckCircle2, XCircle,
  Star, BadgeCheck, Database, Eye, X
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

  const [params] = useSearchParams();
  const [tab, setTab] = useState(() => params.get('tab') || 'resumen');
  useEffect(() => {
    const t = params.get('tab');
    if (t) { setTab(t); if (t === 'ajustes') setCfg(structuredClone(config)); }
    else setTab('resumen');
  }, [params]);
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

  const [cfg, setCfg] = useState(() => structuredClone(config));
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

  const secciones = [
    ['resumen', LayoutDashboard, 'Resumen', 0],
    ['revision', Clock, 'Revisión cursos', enRevision.length],
    ['cursos', BookOpen, 'Todos los cursos', 0],
    ['pagos', CreditCard, 'Pagos y ventas', pagosPend.length],
    ['usuarios', Users, 'Usuarios y estilistas', 0],
    ['categorias', FolderKanban, 'Categorías', 0],
    ['retiros', Wallet, 'Retiros y reseñas', retirosPend.length],
    ['ajustes', Settings, 'Ajustes globales', 0]
  ];

  function cambiarTab(id) {
    setTab(id);
    if (id === 'ajustes') setCfg(structuredClone(config));
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 md:py-10">
      {/* Cabecera limpia y uniforme */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-6 border-b border-[#EAE2DC]">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B87B68]">Administración</div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-medium text-[#1A1416] mt-0.5">Panel Maestro YariApp</h1>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setModalCurso('nuevo')} className="btn-primary px-4 py-2.5 rounded-xl text-xs inline-flex items-center gap-1.5 cursor-pointer">
            <Plus className="w-4 h-4" /> Nuevo curso
          </button>
          {!enDemo && (
            <button type="button" onClick={sembrar} disabled={sembrando} className="btn-outline px-3.5 py-2.5 rounded-xl text-xs inline-flex items-center gap-1.5 cursor-pointer">
              <Database className="w-3.5 h-3.5" /> {sembrando ? 'Cargando…' : 'Cargar demo'}
            </button>
          )}
        </div>
      </div>

      {/* Selector de sección limpio y uniforme para móvil / APK (CERO desborde lateral) */}
      <div className="lg:hidden mb-6">
        <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#877B7F] mb-1.5">Sección</label>
        <select
          className="input-yari font-semibold"
          value={tab}
          onChange={(e) => cambiarTab(e.target.value)}
        >
          {secciones.map(([id, , label, badge]) => (
            <option key={id} value={id}>{label}{badge > 0 ? ` (${badge} pendientes)` : ''}</option>
          ))}
        </select>
      </div>

      {/* Layout Dashboard: Sidebar izquierdo fijo en escritorio + área de contenido */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="hidden lg:block lg:col-span-3 surface p-2.5 sticky top-20 space-y-1">
          {secciones.map(([id, Icon, label, badge]) => (
            <button
              key={id}
              type="button"
              onClick={() => cambiarTab(id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                tab === id ? 'bg-[#1A1416] text-white' : 'text-[#594F53] hover:bg-[#F5EFEA] hover:text-[#1A1416]'
              }`}
            >
              <span className="inline-flex items-center gap-2.5">
                <Icon className="w-4 h-4" strokeWidth={1.7} />
                <span>{label}</span>
              </span>
              {badge > 0 && (
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${tab === id ? 'bg-[#B87B68] text-white' : 'bg-[#F3E4DE] text-[#8E4F3D]'}`}>
                  {badge}
                </span>
              )}
            </button>
          ))}
        </aside>

        <div className="lg:col-span-9 min-w-0 space-y-6">
          {/* ================= RESUMEN ================= */}
          {tab === 'resumen' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                {[
                  ['Ventas aprobadas', mxn(ingresosTotales), `${ventasAprob.length} inscripciones`],
                  ['Comisión neta', mxn(comisionesTotales), `${config.comisionPct ?? 15}% plataforma`],
                  ['Cursos en revisión', enRevision.length, 'Por aprobar'],
                  ['Pagos por validar', pagosPend.length, 'Pendientes']
                ].map(([titulo, val, sub]) => (
                  <div key={titulo} className="surface p-4">
                    <div className="text-[11px] font-medium text-[#7D7175]">{titulo}</div>
                    <div className="font-editorial text-2xl sm:text-3xl font-semibold text-[#1A1416] mt-1">{val}</div>
                    <div className="text-[11px] text-[#9A8E92] mt-0.5">{sub}</div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="surface p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="font-editorial text-2xl font-medium text-[#1A1416]">Cola de revisión de cursos</h2>
                    <button type="button" onClick={() => cambiarTab('revision')} className="text-xs font-semibold text-[#B87B68] hover:underline cursor-pointer">Ver todos</button>
                  </div>
                  {enRevision.length === 0 ? (
                    <p className="text-sm text-[#7D7175]">Sin cursos pendientes por revisar.</p>
                  ) : (
                    enRevision.map((c) => (
                      <div key={c.id} className="p-3.5 rounded-xl bg-[#FAF8F6] border border-[#EAE2DC] space-y-2.5">
                        <div>
                          <div className="font-semibold text-sm text-[#1A1416]">{c.titulo}</div>
                          <div className="text-xs text-[#7D7175]">{c.estilistaNombre} · <b className="text-[#1A1416]">{mxn(c.precioMxn)}</b></div>
                        </div>
                        <div className="flex gap-2">
                          <button type="button" onClick={() => revisarCurso(c.id, 'aprobado')} className="btn-primary px-3 py-1.5 rounded-lg text-xs cursor-pointer">Aprobar</button>
                          <button type="button" onClick={() => rechazarCursoPrompt(c)} className="btn-outline px-3 py-1.5 rounded-lg text-xs cursor-pointer">Rechazar</button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="surface p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="font-editorial text-2xl font-medium text-[#1A1416]">Pagos por validar</h2>
                    <button type="button" onClick={() => cambiarTab('pagos')} className="text-xs font-semibold text-[#B87B68] hover:underline cursor-pointer">Ver todos</button>
                  </div>
                  {pagosPend.length === 0 ? (
                    <p className="text-sm text-[#7D7175]">Sin comprobantes pendientes.</p>
                  ) : (
                    pagosPend.map((p) => (
                      <div key={p.id} className="p-3.5 rounded-xl bg-[#FAF8F6] border border-[#EAE2DC] space-y-2.5">
                        <div>
                          <div className="font-semibold text-sm text-[#1A1416]">{p.usuarioNombre} · {mxn(p.montoMxn)}</div>
                          <div className="text-xs text-[#7D7175] truncate">{p.cursoTitulo} · Ref. <b className="text-[#1A1416]">{p.referencia}</b></div>
                        </div>
                        <div className="flex gap-2">
                          <button type="button" onClick={() => revisarCompra(p, 'aprobado')} className="btn-primary px-3 py-1.5 rounded-lg text-xs cursor-pointer">Aprobar</button>
                          <button type="button" onClick={() => rechazarPagoPrompt(p)} className="btn-outline px-3 py-1.5 rounded-lg text-xs cursor-pointer">Rechazar</button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ================= REVISIÓN CURSOS ================= */}
          {tab === 'revision' && (
            <div className="space-y-4">
              <h2 className="font-editorial text-3xl font-medium text-[#1A1416]">Revisión de cursos ({enRevision.length})</h2>
              {enRevision.length === 0 ? (
                <div className="surface p-10 text-center text-sm text-[#7D7175]">No hay cursos esperando revisión en este momento.</div>
              ) : (
                enRevision.map((c) => (
                  <div key={c.id} className="surface p-5 space-y-4">
                    <div className="flex flex-col sm:flex-row gap-4">
                      <img src={c.portada || '/img/cat-unas.jpg'} alt={c.titulo} className="w-full sm:w-44 h-32 object-cover rounded-xl shrink-0" />
                      <div className="flex-1 min-w-0 space-y-1.5">
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#B87B68]">
                          En revisión · {c.subcategoria || c.categoriaId} · {c.nivel}
                        </div>
                        <h3 className="font-editorial text-2xl font-semibold text-[#1A1416]">{c.titulo}</h3>
                        <div className="text-xs text-[#6F6568]">
                          {c.estilistaNombre} · <b className="text-[#1A1416]">{mxn(c.precioMxn)}</b> · {c.duracionHoras}h ({contarLecciones(c)} clases)
                        </div>
                        <p className="text-xs sm:text-sm text-[#5A5054] leading-relaxed">{c.descripcion}</p>
                      </div>
                    </div>
                    <div className="pt-3 border-t border-[#F1E9E3] flex flex-wrap gap-2 justify-end">
                      <button type="button" onClick={() => setModalCurso(c)} className="btn-outline px-3.5 py-2 rounded-xl text-xs inline-flex items-center gap-1.5 cursor-pointer">
                        <Edit3 className="w-3.5 h-3.5" /> Editar
                      </button>
                      <button type="button" onClick={() => rechazarCursoPrompt(c)} className="btn-outline px-3.5 py-2 rounded-xl text-xs text-rose-700 inline-flex items-center gap-1.5 cursor-pointer">
                        <XCircle className="w-3.5 h-3.5" /> Rechazar
                      </button>
                      <button type="button" onClick={() => revisarCurso(c.id, 'aprobado')} className="btn-primary px-4 py-2 rounded-xl text-xs inline-flex items-center gap-1.5 cursor-pointer">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Aprobar y publicar
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* ================= TODOS LOS CURSOS ================= */}
          {tab === 'cursos' && (
            <div className="surface p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-editorial text-2xl font-medium text-[#1A1416]">Cursos ({cursosFiltrados.length})</h2>
                <button type="button" onClick={() => setModalCurso('nuevo')} className="btn-primary px-4 py-2 rounded-xl text-xs inline-flex items-center gap-1.5 cursor-pointer">
                  <Plus className="w-3.5 h-3.5" /> Crear curso
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <input className="input-yari sm:col-span-2" value={qCursos} onChange={(e) => setQCursos(e.target.value)} placeholder="Buscar curso o estilista…" />
                <select className="input-yari" value={fEstadoCurso} onChange={(e) => setFEstadoCurso(e.target.value)}>
                  <option value="todos">Todos los estados</option>
                  <option value="aprobado">Publicados</option>
                  <option value="en_revision">En revisión</option>
                  <option value="rechazado">Rechazados</option>
                  <option value="borrador">Borradores</option>
                </select>
              </div>

              <div className="divide-y divide-[#F1E9E3]">
                {cursosFiltrados.map((c) => (
                  <div key={c.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <img src={c.portada || '/img/cat-unas.jpg'} alt={c.titulo} className="w-14 h-11 rounded-lg object-cover shrink-0" />
                      <div className="min-w-0">
                        <Link to={`/curso/${c.id}`} className="font-semibold text-sm text-[#1A1416] hover:text-[#B87B68] block truncate">{c.titulo}</Link>
                        <div className="text-xs text-[#7D7175]">{c.estilistaNombre} · <b className="text-[#1A1416]">{mxn(c.precioMxn)}</b> · {c.estado}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button type="button" onClick={() => destacarCurso(c.id, !c.destacado)} title="Destacar" className={`p-2 rounded-lg border cursor-pointer ${c.destacado ? 'bg-[#FAF0E6] border-[#D4B19C] text-[#B87B68]' : 'border-[#EAE2DC] text-[#8A7D81]'}`}>
                        <Star className={`w-3.5 h-3.5 ${c.destacado ? 'fill-[#B87B68]' : ''}`} />
                      </button>
                      {c.estado !== 'aprobado' && (
                        <button type="button" onClick={() => revisarCurso(c.id, 'aprobado')} className="btn-primary px-2.5 py-1.5 rounded-lg text-xs cursor-pointer">Aprobar</button>
                      )}
                      <button type="button" onClick={() => setModalCurso(c)} className="btn-outline px-2.5 py-1.5 rounded-lg text-xs cursor-pointer">Editar</button>
                      <button type="button" onClick={() => { if (confirm(`¿Eliminar "${c.titulo}"?`)) eliminarCurso(c.id); }} className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================= PAGOS ================= */}
          {tab === 'pagos' && (
            <div className="surface p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-editorial text-2xl font-medium text-[#1A1416]">Pagos e inscripciones</h2>
                <button type="button" onClick={() => { setInscUsrId(usuarios[0]?.id || ''); setInscCursoId(cursos[0]?.id || ''); setModalInsc(true); }} className="btn-primary px-4 py-2 rounded-xl text-xs inline-flex items-center gap-1.5 cursor-pointer">
                  <Plus className="w-3.5 h-3.5" /> Inscripción manual
                </button>
              </div>
              <div className="grid grid-cols-4 gap-1.5 p-1 rounded-xl bg-[#F4ECE7]">
                {['pendiente', 'aprobado', 'rechazado', 'todos'].map((est) => (
                  <button
                    key={est}
                    type="button"
                    onClick={() => setFEstadoPago(est)}
                    className={`py-2 rounded-lg text-xs font-semibold capitalize cursor-pointer transition ${
                      fEstadoPago === est ? 'bg-white text-[#1A1416] shadow-sm' : 'text-[#756A6E]'
                    }`}
                  >
                    {est}
                  </button>
                ))}
              </div>

              {pagosFiltrados.length === 0 ? (
                <p className="text-sm text-[#7D7175] py-6 text-center">No hay registros en esta vista.</p>
              ) : (
                <div className="divide-y divide-[#F1E9E3]">
                  {pagosFiltrados.map((p) => (
                    <div key={p.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="font-semibold text-sm text-[#1A1416]">{p.usuarioNombre} <span className="text-xs font-normal text-[#7D7175]">({p.usuarioEmail})</span></div>
                        <div className="text-xs text-[#594F53] truncate">{p.cursoTitulo}</div>
                        <div className="text-xs text-[#7D7175]">
                          <b className="text-[#1A1416]">{mxn(p.montoMxn)}</b> · {p.metodo} · Ref. <b className="text-[#1A1416]">{p.referencia}</b> · {fecha(p.creadoEn)}
                        </div>
                        {p.comprobante && (
                          <button type="button" onClick={() => setVerCapture(p.comprobante)} className="text-xs font-semibold text-[#B87B68] hover:underline inline-flex items-center gap-1 mt-1 cursor-pointer">
                            <Eye className="w-3.5 h-3.5" /> Ver comprobante
                          </button>
                        )}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {p.estado === 'pendiente' ? (
                          <>
                            <button type="button" onClick={() => revisarCompra(p, 'aprobado')} className="btn-primary px-3 py-1.5 rounded-lg text-xs cursor-pointer">Aprobar</button>
                            <button type="button" onClick={() => rechazarPagoPrompt(p)} className="btn-outline px-3 py-1.5 rounded-lg text-xs cursor-pointer">Rechazar</button>
                          </>
                        ) : (
                          <span className="px-2.5 py-1 rounded-md bg-[#F4ECE7] text-xs font-semibold text-[#1A1416] capitalize">{p.estado}</span>
                        )}
                        <button type="button" onClick={() => { if (confirm('¿Eliminar registro?')) eliminarCompra(p.id); }} className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ================= USUARIOS ================= */}
          {tab === 'usuarios' && (
            <div className="surface p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-editorial text-2xl font-medium text-[#1A1416]">Usuarios y estilistas ({usuariosFiltrados.length})</h2>
                <button type="button" onClick={() => setModalUsr({ rol: 'estilista', verificado: true })} className="btn-primary px-4 py-2 rounded-xl text-xs inline-flex items-center gap-1.5 cursor-pointer">
                  <Plus className="w-3.5 h-3.5" /> Crear usuario
                </button>
              </div>
              <input className="input-yari" value={qUsr} onChange={(e) => setQUsr(e.target.value)} placeholder="Buscar por nombre, correo, rol o ciudad…" />
              <div className="divide-y divide-[#F1E9E3]">
                {usuariosFiltrados.map((u) => (
                  <div key={u.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <img src={u.foto || '/img/cat-unas.jpg'} alt={u.nombre} className="w-10 h-10 rounded-full object-cover shrink-0" />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-semibold text-sm text-[#1A1416]">{u.nombre}</span>
                          <span className="px-2 py-0.5 rounded-md bg-[#F4ECE7] text-[10px] font-semibold uppercase text-[#594F53]">{u.rol}</span>
                          {u.rol === 'estilista' && u.verificado && <BadgeCheck className="w-4 h-4 text-[#B87B68]" />}
                        </div>
                        <div className="text-xs text-[#7D7175] truncate">{u.email}{u.ciudad ? ` · ${u.ciudad}` : ''}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {u.rol === 'estilista' && (
                        <button type="button" onClick={() => guardarUsuarioAdmin({ ...u, verificado: !u.verificado })} className="btn-outline px-2.5 py-1.5 rounded-lg text-xs cursor-pointer">
                          {u.verificado ? 'Verificada' : 'Verificar'}
                        </button>
                      )}
                      <button type="button" onClick={() => setModalUsr(u)} className="btn-outline px-2.5 py-1.5 rounded-lg text-xs cursor-pointer">Editar</button>
                      {u.id !== perfil.id && (
                        <button type="button" onClick={() => { if (confirm(`¿Eliminar a ${u.nombre}?`)) eliminarUsuarioAdmin(u.id); }} className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================= CATEGORÍAS ================= */}
          {tab === 'categorias' && (
            <div className="surface p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-editorial text-2xl font-medium text-[#1A1416]">Categorías ({categorias.length})</h2>
                <button type="button" onClick={() => setModalCat({ icono: '•', orden: categorias.length + 1, activa: true, imagen: '/img/cat-unas.jpg', subcategorias: [] })} className="btn-primary px-4 py-2 rounded-xl text-xs inline-flex items-center gap-1.5 cursor-pointer">
                  <Plus className="w-3.5 h-3.5" /> Nueva categoría
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {categorias.map((c) => (
                  <div key={c.id} className="p-4 rounded-xl border border-[#EAE2DC] bg-[#FAF8F6] flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-[#1A1416]">{c.nombre} <span className="text-xs text-[#8A7D81]">(#{c.orden})</span></div>
                      <p className="text-xs text-[#7D7175] mt-0.5">{c.descripcion}</p>
                    </div>
                    <div className="flex gap-1 shrink-0">
                      <button type="button" onClick={() => setModalCat(c)} className="p-2 rounded-lg bg-white border border-[#EAE2DC] text-[#1A1416] cursor-pointer"><Edit3 className="w-3.5 h-3.5" /></button>
                      <button type="button" onClick={() => { if (confirm(`¿Eliminar "${c.nombre}"?`)) eliminarCategoria(c.id); }} className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================= RETIROS Y RESEÑAS ================= */}
          {tab === 'retiros' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="surface p-5 space-y-3">
                <h2 className="font-editorial text-2xl font-medium text-[#1A1416]">Retiros de estilistas ({retiros.length})</h2>
                {retiros.length === 0 ? <p className="text-sm text-[#7D7175]">Sin solicitudes.</p> : (
                  <div className="divide-y divide-[#F1E9E3]">
                    {retiros.map((r) => (
                      <div key={r.id} className="py-3 space-y-2">
                        <div>
                          <div className="font-semibold text-sm text-[#1A1416]">{r.estilistaNombre} · {mxn(r.montoMxn)}</div>
                          <div className="text-xs text-[#7D7175]">{r.metodo} · {r.datosPago}</div>
                        </div>
                        {r.estado === 'pendiente' ? (
                          <div className="flex gap-2">
                            <button type="button" onClick={() => procesarRetiro(r.id, 'pagado')} className="btn-primary px-3 py-1.5 rounded-lg text-xs cursor-pointer">Marcar pagado</button>
                            <button type="button" onClick={() => procesarRetiro(r.id, 'rechazado')} className="btn-outline px-3 py-1.5 rounded-lg text-xs cursor-pointer">Rechazar</button>
                          </div>
                        ) : <span className="px-2.5 py-0.5 rounded-md bg-[#F4ECE7] text-xs font-semibold capitalize">{r.estado}</span>}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="surface p-5 space-y-3">
                <h2 className="font-editorial text-2xl font-medium text-[#1A1416]">Reseñas ({resenas.length})</h2>
                {resenas.length === 0 ? <p className="text-sm text-[#7D7175]">Sin reseñas.</p> : (
                  <div className="divide-y divide-[#F1E9E3]">
                    {resenas.map((r) => (
                      <div key={r.id} className="py-3 flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#1A1416]">{r.usuarioNombre} · {r.rating}/5</div>
                          <p className="text-xs text-[#6F6568] mt-0.5">{r.comentario}</p>
                        </div>
                        <button type="button" onClick={() => eliminarResena(r.id)} className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ================= AJUSTES ================= */}
          {tab === 'ajustes' && (
            <form onSubmit={guardarAjustes} className="surface p-6 space-y-5">
              <h2 className="font-editorial text-2xl font-medium text-[#1A1416]">Ajustes globales · México</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div><label className="block text-xs font-semibold text-[#4A3F43] mb-1">Nombre de la plataforma</label><input className="input-yari" value={cfg.nombreApp || ''} onChange={(e) => setCfg({ ...cfg, nombreApp: e.target.value })} /></div>
                <div><label className="block text-xs font-semibold text-[#4A3F43] mb-1">Comisión plataforma (%)</label><input className="input-yari" type="number" min="0" max="60" value={cfg.comisionPct ?? 15} onChange={(e) => setCfg({ ...cfg, comisionPct: e.target.value })} /></div>
                <div><label className="block text-xs font-semibold text-[#4A3F43] mb-1">WhatsApp soporte (+52)</label><input className="input-yari" value={cfg.whatsapp || ''} onChange={(e) => setCfg({ ...cfg, whatsapp: e.target.value })} /></div>
                <div><label className="block text-xs font-semibold text-[#4A3F43] mb-1">Correo de soporte</label><input className="input-yari" value={cfg.correo || ''} onChange={(e) => setCfg({ ...cfg, correo: e.target.value })} /></div>
              </div>

              <div className="pt-4 border-t border-[#F1E9E3] space-y-3">
                <h3 className="font-editorial text-xl font-medium text-[#1A1416]">Cuentas de cobro en MXN</h3>
                <div className="p-4 rounded-xl bg-[#FAF8F6] border border-[#EAE2DC] space-y-2.5">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#1A1416]">
                    <input type="checkbox" checked={cfg.pago?.spei?.activo !== false} onChange={(e) => setCfg({ ...cfg, pago: { ...cfg.pago, spei: { ...cfg.pago?.spei, activo: e.target.checked } } })} />
                    Transferencia SPEI activa
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input className="input-yari text-xs" placeholder="Banco (BBVA México)" value={cfg.pago?.spei?.banco || ''} onChange={(e) => setCfg({ ...cfg, pago: { ...cfg.pago, spei: { ...cfg.pago?.spei, banco: e.target.value } } })} />
                    <input className="input-yari text-xs" placeholder="CLABE 18 dígitos" value={cfg.pago?.spei?.clabe || ''} onChange={(e) => setCfg({ ...cfg, pago: { ...cfg.pago, spei: { ...cfg.pago?.spei, clabe: e.target.value } } })} />
                    <input className="input-yari text-xs" placeholder="Beneficiario" value={cfg.pago?.spei?.beneficiario || ''} onChange={(e) => setCfg({ ...cfg, pago: { ...cfg.pago, spei: { ...cfg.pago?.spei, beneficiario: e.target.value } } })} />
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-[#FAF8F6] border border-[#EAE2DC] space-y-2.5">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#1A1416]">
                    <input type="checkbox" checked={Boolean(cfg.pago?.oxxo?.activo)} onChange={(e) => setCfg({ ...cfg, pago: { ...cfg.pago, oxxo: { ...cfg.pago?.oxxo, activo: e.target.checked } } })} />
                    Depósito OXXO activo
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input className="input-yari text-xs" placeholder="Tarjeta 16 dígitos" value={cfg.pago?.oxxo?.tarjeta || ''} onChange={(e) => setCfg({ ...cfg, pago: { ...cfg.pago, oxxo: { ...cfg.pago?.oxxo, tarjeta: e.target.value } } })} />
                    <input className="input-yari text-xs" placeholder="Banco / Spin" value={cfg.pago?.oxxo?.banco || ''} onChange={(e) => setCfg({ ...cfg, pago: { ...cfg.pago, oxxo: { ...cfg.pago?.oxxo, banco: e.target.value } } })} />
                    <input className="input-yari text-xs" placeholder="Titular" value={cfg.pago?.oxxo?.titular || ''} onChange={(e) => setCfg({ ...cfg, pago: { ...cfg.pago, oxxo: { ...cfg.pago?.oxxo, titular: e.target.value } } })} />
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-[#FAF8F6] border border-[#EAE2DC] space-y-2.5">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#1A1416]">
                    <input type="checkbox" checked={Boolean(cfg.pago?.mercadoPago?.activo)} onChange={(e) => setCfg({ ...cfg, pago: { ...cfg.pago, mercadoPago: { ...cfg.pago?.mercadoPago, activo: e.target.checked } } })} />
                    Mercado Pago activo
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input className="input-yari text-xs" placeholder="Alias" value={cfg.pago?.mercadoPago?.alias || ''} onChange={(e) => setCfg({ ...cfg, pago: { ...cfg.pago, mercadoPago: { ...cfg.pago?.mercadoPago, alias: e.target.value } } })} />
                    <input className="input-yari text-xs" placeholder="CLABE STP" value={cfg.pago?.mercadoPago?.clabe || ''} onChange={(e) => setCfg({ ...cfg, pago: { ...cfg.pago, mercadoPago: { ...cfg.pago?.mercadoPago, clabe: e.target.value } } })} />
                    <input className="input-yari text-xs" placeholder="Titular" value={cfg.pago?.mercadoPago?.titular || ''} onChange={(e) => setCfg({ ...cfg, pago: { ...cfg.pago, mercadoPago: { ...cfg.pago?.mercadoPago, titular: e.target.value } } })} />
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-[#FAF8F6] border border-[#EAE2DC] space-y-2.5">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#1A1416]">
                    <input type="checkbox" checked={Boolean(cfg.pago?.paypal?.activo)} onChange={(e) => setCfg({ ...cfg, pago: { ...cfg.pago, paypal: { ...cfg.pago?.paypal, activo: e.target.checked } } })} />
                    PayPal / Tarjeta activo
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input className="input-yari text-xs" placeholder="Correo PayPal" value={cfg.pago?.paypal?.correo || ''} onChange={(e) => setCfg({ ...cfg, pago: { ...cfg.pago, paypal: { ...cfg.pago?.paypal, correo: e.target.value } } })} />
                    <input className="input-yari text-xs" placeholder="Nota" value={cfg.pago?.paypal?.nota || ''} onChange={(e) => setCfg({ ...cfg, pago: { ...cfg.pago, paypal: { ...cfg.pago?.paypal, nota: e.target.value } } })} />
                  </div>
                </div>
              </div>

              <button type="submit" className="btn-primary px-6 py-3 rounded-xl text-sm cursor-pointer">Guardar ajustes</button>
            </form>
          )}
        </div>
      </div>

      {/* MODALES CRUD */}
      {modalCurso && <CursoFormModal cursoInicial={modalCurso === 'nuevo' ? null : modalCurso} onClose={() => setModalCurso(null)} />}
      {modalCat && <ModalCategoria inicial={modalCat} onClose={() => setModalCat(null)} onSave={async (d) => { await guardarCategoria(d); setModalCat(null); }} />}
      {modalUsr && <ModalUsuario inicial={modalUsr} onClose={() => setModalUsr(null)} onSave={async (d) => { await guardarUsuarioAdmin(d); setModalUsr(null); }} />}

      {modalInsc && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={crearInscripcionManual} className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-2xl font-medium text-[#1A1416]">Inscripción manual</h3>
              <button type="button" onClick={() => setModalInsc(false)} className="p-1.5 rounded-full hover:bg-[#F5EFEA] cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Usuaria</label>
              <select className="input-yari" value={inscUsrId} onChange={(e) => setInscUsrId(e.target.value)}>
                {usuarios.map((u) => <option key={u.id} value={u.id}>{u.nombre} ({u.email})</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Curso</label>
              <select className="input-yari" value={inscCursoId} onChange={(e) => setInscCursoId(e.target.value)}>
                {cursos.map((c) => <option key={c.id} value={c.id}>{c.titulo} ({mxn(c.precioMxn)})</option>)}
              </select>
            </div>
            <button type="submit" className="btn-primary w-full py-3 rounded-xl text-sm cursor-pointer">Activar acceso</button>
          </form>
        </div>
      )}

      {verCapture && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4" onClick={() => setVerCapture(null)}>
          <div className="bg-white rounded-2xl p-4 max-w-md w-full space-y-3" onClick={(e) => e.stopPropagation()}>
            <img src={verCapture} alt="Comprobante" className="w-full rounded-xl max-h-[70vh] object-contain" />
            <button type="button" onClick={() => setVerCapture(null)} className="btn-primary w-full py-2.5 rounded-xl text-xs cursor-pointer">Cerrar</button>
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
    icono: inicial.icono || '•',
    descripcion: inicial.descripcion || '',
    subTexto: (inicial.subcategorias || []).join(', '),
    imagen: inicial.imagen || '/img/cat-unas.jpg',
    orden: inicial.orden || 1,
    activa: inicial.activa !== false
  });
  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSave({ ...f, subcategorias: f.subTexto.split(',').map((s) => s.trim()).filter(Boolean) });
        }}
        className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <h3 className="font-editorial text-2xl font-medium text-[#1A1416]">{inicial.id ? 'Editar categoría' : 'Nueva categoría'}</h3>
          <button type="button" onClick={onClose} className="p-1.5 rounded-full hover:bg-[#F5EFEA] cursor-pointer"><X className="w-5 h-5" /></button>
        </div>
        <div><label className="block text-xs font-semibold mb-1">Nombre *</label><input className="input-yari" value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} required /></div>
        <div><label className="block text-xs font-semibold mb-1">Descripción</label><input className="input-yari" value={f.descripcion} onChange={(e) => setF({ ...f, descripcion: e.target.value })} /></div>
        <div><label className="block text-xs font-semibold mb-1">Subcategorías (separadas por coma)</label><input className="input-yari" value={f.subTexto} onChange={(e) => setF({ ...f, subTexto: e.target.value })} placeholder="Manicure Ruso, Acrílico, Pedicure Spa" /></div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1">Imagen</label>
            <select className="input-yari" value={f.imagen} onChange={(e) => setF({ ...f, imagen: e.target.value })}>
              <option value="/img/cat-unas.jpg">Uñas</option>
              <option value="/img/cat-pestanas.jpg">Pestañas</option>
              <option value="/img/cat-cabello.jpg">Cabello</option>
              <option value="/img/cat-maquillaje.jpg">Maquillaje</option>
              <option value="/img/hero-salon.jpg">Estudio / Spa</option>
            </select>
          </div>
          <div><label className="block text-xs font-semibold mb-1">Orden</label><input className="input-yari" type="number" min="1" value={f.orden} onChange={(e) => setF({ ...f, orden: Number(e.target.value) })} /></div>
        </div>
        <label className="inline-flex items-center gap-2 text-xs font-semibold"><input type="checkbox" checked={f.activa} onChange={(e) => setF({ ...f, activa: e.target.checked })} /> Categoría activa</label>
        <button type="submit" className="btn-primary w-full py-3 rounded-xl text-sm cursor-pointer">Guardar categoría</button>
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
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSave({ ...f, especialidades: f.espTexto.split(',').map((s) => s.trim()).filter(Boolean) });
        }}
        className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-3 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <h3 className="font-editorial text-2xl font-medium text-[#1A1416]">{inicial.id ? 'Editar usuario' : 'Nuevo usuario'}</h3>
          <button type="button" onClick={onClose} className="p-1.5 rounded-full hover:bg-[#F5EFEA] cursor-pointer"><X className="w-5 h-5" /></button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div><label className="block text-xs font-semibold mb-1">Nombre *</label><input className="input-yari" value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} required /></div>
          <div><label className="block text-xs font-semibold mb-1">Correo *</label><input className="input-yari" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required /></div>
          <div>
            <label className="block text-xs font-semibold mb-1">Rol</label>
            <select className="input-yari" value={f.rol} onChange={(e) => setF({ ...f, rol: e.target.value })}>
              <option value="usuario">Alumna / Usuario</option>
              <option value="estilista">Estilista / Instructora</option>
              <option value="admin">Administrador</option>
            </select>
          </div>
          <div><label className="block text-xs font-semibold mb-1">Teléfono</label><input className="input-yari" value={f.telefono} onChange={(e) => setF({ ...f, telefono: e.target.value })} /></div>
          <div><label className="block text-xs font-semibold mb-1">Ciudad</label><input className="input-yari" value={f.ciudad} onChange={(e) => setF({ ...f, ciudad: e.target.value })} /></div>
          <div>
            <label className="block text-xs font-semibold mb-1">Estado</label>
            <select className="input-yari" value={f.estado} onChange={(e) => setF({ ...f, estado: e.target.value })}>
              {ESTADOS_MX.map((e) => <option key={e}>{e}</option>)}
            </select>
          </div>
        </div>
        {f.rol === 'estilista' && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div><label className="block text-xs font-semibold mb-1">Estudio</label><input className="input-yari" value={f.estudio} onChange={(e) => setF({ ...f, estudio: e.target.value })} /></div>
              <div><label className="block text-xs font-semibold mb-1">Especialidad</label><input className="input-yari" value={f.especialidad} onChange={(e) => setF({ ...f, especialidad: e.target.value })} /></div>
            </div>
            <div><label className="block text-xs font-semibold mb-1">Instagram</label><input className="input-yari" value={f.instagram} onChange={(e) => setF({ ...f, instagram: e.target.value })} /></div>
            <div><label className="block text-xs font-semibold mb-1">Biografía</label><textarea className="input-yari min-h-[70px]" value={f.bio} onChange={(e) => setF({ ...f, bio: e.target.value })} /></div>
            <label className="inline-flex items-center gap-2 text-xs font-semibold"><input type="checkbox" checked={f.verificado} onChange={(e) => setF({ ...f, verificado: e.target.checked })} /> Estilista verificada</label>
          </>
        )}
        <button type="submit" className="btn-primary w-full py-3 rounded-xl text-sm cursor-pointer">Guardar usuario</button>
      </form>
    </div>
  );
}
