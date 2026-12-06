import { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { BadgeCheck, MapPin, Instagram, Search, MessageCircle, ArrowLeft } from 'lucide-react';
import { useApp } from '../lib/store.jsx';
import CursoCard from '../components/CursoCard.jsx';
import { enlaceWhatsApp } from '../lib/utils.js';

export default function Estilistas() {
  const { estilistas, cursos } = useApp();
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState('');
  const selId = params.get('id');

  const aprobados = cursos.filter((c) => c.estado === 'aprobado');
  const seleccionada = selId ? estilistas.find((e) => e.id === selId) : null;

  if (seleccionada) {
    const susCursos = aprobados.filter((c) => c.estilistaId === seleccionada.id);
    return (
      <div className="max-w-7xl mx-auto px-4 py-10 space-y-8">
        <button type="button" onClick={() => setParams({})} className="inline-flex items-center gap-1.5 text-sm font-bold text-[#5B3B4D] hover:text-[#2A0E22] cursor-pointer">
          <ArrowLeft className="w-4 h-4" /> Volver al directorio de estilistas
        </button>

        <div className="bg-luxury rounded-3xl p-6 md:p-10 text-white flex flex-col md:flex-row gap-6 items-center md:items-start border border-[#E5B982]/30">
          <img
            src={seleccionada.foto || '/img/cat-unas.jpg'}
            alt={seleccionada.nombre}
            className="w-28 h-28 md:w-32 md:h-32 rounded-3xl object-cover border-2 border-[#E5B982] shadow-xl shrink-0"
          />
          <div className="flex-1 text-center md:text-left space-y-2">
            <div className="inline-flex items-center gap-2">
              <h1 className="font-editorial text-3xl sm:text-4xl font-bold">{seleccionada.nombre}</h1>
              {seleccionada.verificado && <BadgeCheck className="w-6 h-6 text-[#E8BE87]" />}
            </div>
            <div className="text-sm font-bold text-[#F4D9B2]">
              {seleccionada.especialidad || 'Estilista Instructora'} {seleccionada.estudio ? `· ${seleccionada.estudio}` : ''}
            </div>
            <p className="text-sm text-[#E0CAD4] max-w-2xl leading-relaxed">{seleccionada.bio}</p>
            <div className="flex flex-wrap justify-center md:justify-start gap-2 pt-2">
              {(seleccionada.especialidades || []).map((esp) => (
                <span key={esp} className="px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-[#F8E7D2]">
                  {esp}
                </span>
              ))}
            </div>
            <div className="flex flex-wrap justify-center md:justify-start items-center gap-4 pt-3 text-xs text-[#DFC8D2]">
              {seleccionada.ciudad && (
                <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-[#E5B982]" /> {seleccionada.ciudad}{seleccionada.estado ? `, ${seleccionada.estado}` : ''}</span>
              )}
              {seleccionada.instagram && (
                <span className="inline-flex items-center gap-1"><Instagram className="w-3.5 h-3.5 text-[#E5B982]" /> {seleccionada.instagram}</span>
              )}
              {seleccionada.telefono && (
                <a
                  href={enlaceWhatsApp(seleccionada.telefono, `Hola ${seleccionada.nombre}, vi tu perfil en YariApp y quiero información sobre tus cursos.`)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
                >
                  <MessageCircle className="w-3.5 h-3.5" /> Contactar por WhatsApp
                </a>
              )}
            </div>
          </div>
        </div>

        <div>
          <h2 className="font-editorial text-3xl font-bold text-[#2A0E22] mb-5">
            Cursos impartidos por {seleccionada.nombre} ({susCursos.length})
          </h2>
          {susCursos.length ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {susCursos.map((c) => <CursoCard key={c.id} curso={c} />)}
            </div>
          ) : (
            <div className="card-editorial p-10 text-center text-sm text-[#7D5C6E]">
              Esta estilista aún no tiene cursos publicados.
            </div>
          )}
        </div>
      </div>
    );
  }

  const filtradas = estilistas.filter((e) => {
    if (!q.trim()) return true;
    return [e.nombre, e.especialidad, e.estudio, e.ciudad, ...(e.especialidades || [])].join(' ').toLowerCase().includes(q.toLowerCase());
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#B84A6A]">Comunidad de maestras</span>
          <h1 className="font-editorial text-4xl font-bold text-[#2A0E22] mt-1">Directorio de Estilistas</h1>
          <p className="text-sm text-[#6B4E5E] mt-1">Especialistas en uñas, pestañas, cejas, cabello, maquillaje y estética compartiendo sus técnicas reales.</p>
        </div>
        <Link to="/registro?rol=estilista" className="btn-gold px-5 py-2.5 rounded-full text-sm shrink-0 self-start md:self-auto">
          ✨ Registrarme como estilista
        </Link>
      </div>

      <div className="relative max-w-md mb-6">
        <Search className="w-4 h-4 text-[#8C6A7B] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          className="input-yari pl-10"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Buscar por nombre, ciudad o especialidad…"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtradas.map((est) => {
          const nCursos = aprobados.filter((c) => c.estilistaId === est.id).length;
          return (
            <div key={est.id} className="card-editorial p-6 flex flex-col hover:shadow-lg transition">
              <div className="flex items-center gap-4 mb-4">
                <img src={est.foto || '/img/cat-unas.jpg'} alt={est.nombre} className="w-16 h-16 rounded-2xl object-cover border-2 border-[#DDA96E]" />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-editorial text-2xl font-bold text-[#2A0E22] truncate">{est.nombre}</h3>
                    {est.verificado && <BadgeCheck className="w-4 h-4 text-[#B84A6A] shrink-0" />}
                  </div>
                  <div className="text-xs font-bold text-[#B84A6A] truncate">{est.especialidad || est.estudio || 'Estilista'}</div>
                  <div className="text-xs text-[#8B6A7C]">{est.ciudad}{est.estado ? `, ${est.estado}` : ''}</div>
                </div>
              </div>

              <p className="text-xs text-[#6B4E5E] leading-relaxed line-clamp-3 flex-1">{est.bio || 'Especialista en belleza profesional formando nuevas técnicas en YariApp.'}</p>

              <div className="flex flex-wrap gap-1.5 my-4">
                {(est.especialidades || []).slice(0, 3).map((s) => (
                  <span key={s} className="px-2.5 py-0.5 rounded-full bg-[#FAF0E2] text-[#4A1C37] text-[11px] font-semibold">
                    {s}
                  </span>
                ))}
              </div>

              <div className="pt-3 border-t border-[#F3E8E1] flex items-center justify-between">
                <span className="text-xs font-bold text-[#2A0E22]">{nCursos} {nCursos === 1 ? 'curso' : 'cursos'}</span>
                <button
                  type="button"
                  onClick={() => setParams({ id: est.id })}
                  className="text-xs font-bold text-[#B84A6A] hover:underline cursor-pointer"
                >
                  Ver perfil y cursos →
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
