import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { BookOpen, Heart, Receipt, User, Award, Clock } from 'lucide-react';
import { useApp } from '../lib/store.jsx';
import CursoCard from '../components/CursoCard.jsx';
import { usd, bs, fecha, contarLecciones, ESTADOS_VE } from '../lib/utils.js';

export default function PanelUsuario() {
  const { perfil, cursos, compras, actualizarPerfil } = useApp();
  const [tab, setTab] = useState('cursos');
  const [f, setF] = useState(() => ({
    nombre: perfil?.nombre || '',
    telefono: perfil?.telefono || '',
    ciudad: perfil?.ciudad || '',
    estado: perfil?.estado || ''
  }));

  if (!perfil) return <Navigate to="/entrar" replace />;

  const misCompras = compras.filter((c) => c.usuarioId === perfil.id);
  const inscritos = misCompras.filter((c) => c.estado === 'aprobado');
  const favoritos = cursos.filter((c) => (perfil.favoritos || []).includes(c.id) && c.estado === 'aprobado');

  async function guardarPerfil(e) {
    e.preventDefault();
    await actualizarPerfil(perfil.id, f);
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-6">
      <div className="bg-luxury rounded-3xl p-6 sm:p-8 text-white flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#E8BE87]">Mi Academia</span>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold mt-1">Hola, {perfil.nombre} ✨</h1>
          <p className="text-sm text-[#DFC8D2]">Continúa aprendiendo a tu ritmo y descarga tus certificados digitales.</p>
        </div>
        <Link to="/catalogo" className="btn-gold px-5 py-2.5 rounded-2xl text-sm">
          Explorar nuevos cursos
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          ['cursos', BookOpen, `Mis Cursos (${inscritos.length})`],
          ['compras', Receipt, `Mis Pagos (${misCompras.length})`],
          ['favoritos', Heart, `Favoritos (${favoritos.length})`],
          ['perfil', User, 'Mi Perfil']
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

      {tab === 'cursos' && (
        inscritos.length === 0 ? (
          <div className="card-editorial p-12 text-center space-y-3">
            <div className="text-4xl">🎓</div>
            <h3 className="font-editorial text-2xl font-bold text-[#2A0E22]">Aún no tienes cursos activos</h3>
            <p className="text-sm text-[#7D5C6E]">Explora el catálogo de uñas, pestañas, cabello y maquillaje para comenzar hoy.</p>
            <Link to="/catalogo" className="btn-gold px-5 py-2.5 rounded-xl text-sm inline-block">Ver catálogo</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {inscritos.map((comp) => {
              const curso = cursos.find((c) => c.id === comp.cursoId);
              const total = contarLecciones(curso);
              const hechas = Object.keys(comp.progreso || {}).length;
              const pct = total > 0 ? Math.min(100, Math.round((hechas / total) * 100)) : 0;
              return (
                <div key={comp.id} className="card-editorial overflow-hidden flex flex-col">
                  <img src={comp.cursoPortada || curso?.portada || '/img/cat-unas.jpg'} alt={comp.cursoTitulo} className="aspect-[16/9] w-full object-cover" />
                  <div className="p-5 flex flex-col flex-1 space-y-3">
                    <div className="text-xs font-bold text-[#B84A6A]">{comp.estilistaNombre}</div>
                    <h3 className="font-editorial text-xl font-bold text-[#2A0E22] leading-snug">{comp.cursoTitulo}</h3>
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold text-[#6B4E5E]">
                        <span>Progreso</span>
                        <span>{pct}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-[#F3E7E0] overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-[#B84A6A] to-[#DDA96E]" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                    <div className="mt-auto pt-2 flex items-center gap-2">
                      <Link to={`/aula/${comp.cursoId}`} className="btn-plum flex-1 py-2.5 rounded-xl text-xs text-center">
                        {pct > 0 ? 'Continuar clases' : 'Iniciar curso'}
                      </Link>
                      {comp.completado && (
                        <Link to={`/aula/${comp.cursoId}`} className="px-3 py-2.5 rounded-xl bg-[#FAF0E2] text-[#2A0E22] text-xs font-bold inline-flex items-center gap-1">
                          <Award className="w-3.5 h-3.5 text-[#C88E52]" /> Certificado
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
        <div className="card-editorial p-5">
          <h2 className="font-editorial text-2xl font-bold text-[#2A0E22] mb-4">Historial de pagos e inscripciones</h2>
          {misCompras.length === 0 ? (
            <p className="text-sm text-[#7D5C6E]">No has registrado pagos todavía.</p>
          ) : (
            <div className="divide-y divide-[#F3E8E1]">
              {misCompras.map((p) => (
                <div key={p.id} className="py-3.5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-sm text-[#2A0E22]">{p.cursoTitulo}</div>
                    <div className="text-xs text-[#7D5C6E]">
                      {usd(p.montoUsd)} {p.montoBs ? `(${bs(p.montoBs)})` : ''} · Ref. <b>{p.referencia}</b> · {fecha(p.creadoEn)}
                    </div>
                    {p.notaAdmin && <div className="text-xs text-rose-700 mt-0.5">Nota: {p.notaAdmin}</div>}
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold border ${
                    p.estado === 'aprobado' ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : p.estado === 'rechazado' ? 'bg-rose-50 text-rose-700 border-rose-200'
                        : 'bg-amber-50 text-amber-800 border-amber-200'
                  }`}>
                    {p.estado === 'aprobado' ? '✓ Aprobado' : p.estado === 'rechazado' ? '✕ Rechazado' : '⏳ En revisión'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'favoritos' && (
        favoritos.length === 0 ? (
          <div className="card-editorial p-10 text-center text-sm text-[#7D5C6E]">
            Aún no has guardado cursos en favoritos. Toca el corazón en cualquier curso para guardarlo aquí.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {favoritos.map((c) => <CursoCard key={c.id} curso={c} />)}
          </div>
        )
      )}

      {tab === 'perfil' && (
        <form onSubmit={guardarPerfil} className="card-editorial p-6 max-w-xl space-y-4">
          <h2 className="font-editorial text-2xl font-bold text-[#2A0E22]">Mis datos personales</h2>
          <div>
            <label className="block text-xs font-bold text-[#4A263A] mb-1">Correo electrónico</label>
            <input className="input-yari opacity-70" value={perfil.email} disabled />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#4A263A] mb-1">Nombre completo</label>
            <input className="input-yari" value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#4A263A] mb-1">Teléfono / WhatsApp</label>
              <input className="input-yari" value={f.telefono} onChange={(e) => setF({ ...f, telefono: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#4A263A] mb-1">Estado</label>
              <select className="input-yari" value={f.estado} onChange={(e) => setF({ ...f, estado: e.target.value })}>
                <option value="">Selecciona…</option>
                {ESTADOS_VE.map((e) => <option key={e}>{e}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-[#4A263A] mb-1">Ciudad</label>
            <input className="input-yari" value={f.ciudad} onChange={(e) => setF({ ...f, ciudad: e.target.value })} />
          </div>
          <button type="submit" className="btn-gold px-6 py-2.5 rounded-xl text-sm cursor-pointer">Guardar cambios</button>
        </form>
      )}
    </div>
  );
}
