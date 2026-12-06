import { useEffect, useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { BookOpen, Heart, Receipt, User, Award } from 'lucide-react';
import { useApp } from '../lib/store.jsx';
import CursoCard from '../components/CursoCard.jsx';
import { mxn, fecha, contarLecciones, ESTADOS_MX } from '../lib/utils.js';

export default function PanelUsuario() {
  const { perfil, cursos, compras, actualizarPerfil } = useApp();
  const [params] = useSearchParams();
  const [tab, setTab] = useState(() => params.get('tab') || 'cursos');
  const [f, setF] = useState(() => ({
    nombre: perfil?.nombre || '',
    telefono: perfil?.telefono || '',
    ciudad: perfil?.ciudad || '',
    estado: perfil?.estado || ''
  }));

  useEffect(() => {
    const t = params.get('tab');
    if (t && ['cursos', 'compras', 'favoritos', 'perfil'].includes(t)) setTab(t);
  }, [params]);

  if (!perfil) return <Navigate to="/entrar" replace />;

  const misCompras = compras.filter((c) => c.usuarioId === perfil.id);
  const inscritos = misCompras.filter((c) => c.estado === 'aprobado');
  const favoritos = cursos.filter((c) => (perfil.favoritos || []).includes(c.id) && c.estado === 'aprobado');

  async function guardarPerfil(e) {
    e.preventDefault();
    await actualizarPerfil(perfil.id, f);
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 md:py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#EAE2DC]">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B87B68]">Mi Academia</div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-medium text-[#1A1416] mt-0.5">{perfil.nombre}</h1>
        </div>
        <Link to="/catalogo" className="btn-primary px-5 py-2.5 rounded-xl text-xs self-start sm:self-auto">
          Explorar cursos
        </Link>
      </div>

      {/* Tabs uniformes en 4 columnas iguales */}
      <div className="grid grid-cols-4 gap-1.5 p-1 rounded-xl bg-[#F4ECE7] max-w-xl">
        {[
          ['cursos', BookOpen, 'Cursos'],
          ['compras', Receipt, 'Pagos'],
          ['favoritos', Heart, 'Guardados'],
          ['perfil', User, 'Perfil']
        ].map(([id, Icon, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`py-2.5 px-2 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition ${
              tab === id ? 'bg-white text-[#1A1416] shadow-sm' : 'text-[#6F6568]'
            }`}
          >
            <Icon className="w-3.5 h-3.5 hidden sm:inline" strokeWidth={1.7} />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {tab === 'cursos' && (
        inscritos.length === 0 ? (
          <div className="surface p-10 text-center space-y-3">
            <h3 className="font-editorial text-2xl font-medium text-[#1A1416]">Aún no tienes cursos activos</h3>
            <p className="text-sm text-[#7D7175]">Explora el catálogo para iniciar tu formación profesional.</p>
            <Link to="/catalogo" className="btn-primary px-5 py-2.5 rounded-xl text-xs inline-block">Ver catálogo</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {inscritos.map((comp) => {
              const curso = cursos.find((c) => c.id === comp.cursoId);
              const total = contarLecciones(curso);
              const hechas = Object.keys(comp.progreso || {}).length;
              const pct = total > 0 ? Math.min(100, Math.round((hechas / total) * 100)) : 0;
              return (
                <div key={comp.id} className="surface overflow-hidden flex flex-col">
                  <img src={comp.cursoPortada || curso?.portada || '/img/cat-unas.jpg'} alt={comp.cursoTitulo} className="aspect-[16/10] w-full object-cover" />
                  <div className="p-5 flex flex-col flex-1 space-y-3">
                    <div className="text-xs font-medium text-[#B87B68]">{comp.estilistaNombre}</div>
                    <h3 className="font-editorial text-xl font-semibold text-[#1A1416] leading-snug">{comp.cursoTitulo}</h3>
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs text-[#6F6568]">
                        <span>Progreso</span>
                        <span className="font-semibold text-[#1A1416]">{pct}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-[#EFE7E1] overflow-hidden">
                        <div className="h-full bg-[#1A1416]" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                    <div className="mt-auto pt-2 flex items-center gap-2">
                      <Link to={`/aula/${comp.cursoId}`} className="btn-primary flex-1 py-2.5 rounded-xl text-xs text-center">
                        {pct > 0 ? 'Continuar' : 'Iniciar curso'}
                      </Link>
                      {comp.completado && (
                        <Link to={`/aula/${comp.cursoId}`} className="btn-outline px-3 py-2.5 rounded-xl text-xs inline-flex items-center gap-1">
                          <Award className="w-3.5 h-3.5 text-[#B87B68]" /> Diploma
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )
      )}

      {tab === 'compras' && (
        <div className="surface p-5">
          <h2 className="font-editorial text-2xl font-medium text-[#1A1416] mb-4">Historial de pagos</h2>
          {misCompras.length === 0 ? <p className="text-sm text-[#7D7175]">Sin pagos registrados.</p> : (
            <div className="divide-y divide-[#F1E9E3]">
              {misCompras.map((p) => (
                <div key={p.id} className="py-3.5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold text-sm text-[#1A1416]">{p.cursoTitulo}</div>
                    <div className="text-xs text-[#7D7175]">{mxn(p.montoMxn)} · Ref. <b className="text-[#1A1416]">{p.referencia}</b> · {fecha(p.creadoEn)}</div>
                    {p.notaAdmin && <div className="text-xs text-rose-700 mt-0.5">Nota: {p.notaAdmin}</div>}
                  </div>
                  <span className="px-2.5 py-1 rounded-md bg-[#F4ECE7] text-xs font-semibold capitalize text-[#1A1416]">
                    {p.estado === 'aprobado' ? 'Aprobado' : p.estado === 'rechazado' ? 'Rechazado' : 'En revisión'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'favoritos' && (
        favoritos.length === 0 ? (
          <div className="surface p-10 text-center text-sm text-[#7D7175]">Aún no tienes cursos guardados.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {favoritos.map((c) => <CursoCard key={c.id} curso={c} />)}
          </div>
        )
      )}

      {tab === 'perfil' && (
        <form onSubmit={guardarPerfil} className="surface p-6 max-w-xl space-y-4">
          <h2 className="font-editorial text-2xl font-medium text-[#1A1416]">Datos personales</h2>
          <div><label className="block text-xs font-semibold mb-1">Correo electrónico</label><input className="input-yari opacity-65" value={perfil.email} disabled /></div>
          <div><label className="block text-xs font-semibold mb-1">Nombre completo</label><input className="input-yari" value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} /></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div><label className="block text-xs font-semibold mb-1">Teléfono / WhatsApp</label><input className="input-yari" value={f.telefono} onChange={(e) => setF({ ...f, telefono: e.target.value })} /></div>
            <div>
              <label className="block text-xs font-semibold mb-1">Estado</label>
              <select className="input-yari" value={f.estado} onChange={(e) => setF({ ...f, estado: e.target.value })}>
                <option value="">Selecciona…</option>
                {ESTADOS_MX.map((e) => <option key={e}>{e}</option>)}
              </select>
            </div>
          </div>
          <div><label className="block text-xs font-semibold mb-1">Ciudad</label><input className="input-yari" value={f.ciudad} onChange={(e) => setF({ ...f, ciudad: e.target.value })} /></div>
          <button type="submit" className="btn-primary px-6 py-2.5 rounded-xl text-xs cursor-pointer">Guardar cambios</button>
        </form>
      )}
    </div>
  );
}
