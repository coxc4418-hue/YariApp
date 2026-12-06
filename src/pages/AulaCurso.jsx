import { useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle2, Circle, PlayCircle, Award, ArrowLeft, Printer, Sparkles, X } from 'lucide-react';
import { useApp } from '../lib/store.jsx';
import { embedVideoUrl, contarLecciones, fecha } from '../lib/utils.js';

export default function AulaCurso() {
  const { id } = useParams();
  const { cursos, compras, perfil, marcarLeccion } = useApp();

  const curso = cursos.find((c) => c.id === id);
  const compra = perfil ? compras.find((c) => c.cursoId === id && c.usuarioId === perfil.id && c.estado === 'aprobado') : null;
  const accesoLibre = Boolean(compra || perfil?.rol === 'admin' || perfil?.id === curso?.estilistaId);

  const todasLecciones = useMemo(
    () => (curso?.modulos || []).flatMap((m) => (m.lecciones || []).map((l) => ({ ...l, moduloTitulo: m.titulo }))),
    [curso]
  );

  const [leccionId, setLeccionId] = useState(() => todasLecciones[0]?.id || '');
  const [verCert, setVerCert] = useState(false);

  if (!curso) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-3">
        <h1 className="font-editorial text-3xl font-bold text-[#2A0E22]">Curso no encontrado</h1>
        <Link to="/catalogo" className="btn-plum px-5 py-2.5 rounded-full text-sm inline-block">Volver al catálogo</Link>
      </div>
    );
  }

  if (!accesoLibre) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center card-editorial my-10 p-8 space-y-4">
        <div className="text-4xl">🔒</div>
        <h1 className="font-editorial text-3xl font-bold text-[#2A0E22]">Acceso exclusivo para alumnas inscritas</h1>
        <p className="text-sm text-[#6B4E5E]">Inscríbete en este curso para acceder a todas las clases grabadas, guías y tu certificado digital.</p>
        <Link to={`/curso/${curso.id}`} className="btn-gold px-6 py-3 rounded-2xl text-sm inline-block">
          Ver información e inscribirme
        </Link>
      </div>
    );
  }

  const actual = todasLecciones.find((l) => l.id === leccionId) || todasLecciones[0];
  const total = contarLecciones(curso);
  const hechas = Object.keys(compra?.progreso || {}).length;
  const pct = total > 0 ? Math.min(100, Math.round((hechas / total) * 100)) : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="no-print flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <Link to={`/curso/${curso.id}`} className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B84A6A] hover:underline">
            <ArrowLeft className="w-3.5 h-3.5" /> Volver a la ficha del curso
          </Link>
          <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-[#2A0E22] mt-1">{curso.titulo}</h1>
          <div className="text-xs text-[#7D5C6E]">Instructora: <b>{curso.estilistaNombre}</b></div>
        </div>

        <div className="flex items-center gap-3">
          {compra && (
            <div className="bg-white border border-[#EFE2DA] rounded-2xl px-4 py-2 text-xs">
              <div className="font-bold text-[#2A0E22]">Progreso: {pct}% ({hechas}/{total})</div>
              <div className="w-36 h-2 rounded-full bg-[#F3E7E0] mt-1 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-[#B84A6A] to-[#DDA96E] transition-all" style={{ width: `${pct}%` }} />
              </div>
            </div>
          )}
          {(compra?.completado || pct === 100 || perfil?.rol === 'admin') && (
            <button
              type="button"
              onClick={() => setVerCert(true)}
              className="btn-gold px-4 py-2.5 rounded-2xl text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Award className="w-4 h-4" /> Ver Certificado
            </button>
          )}
        </div>
      </div>

      <div className="no-print grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Reproductor */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-black rounded-3xl overflow-hidden shadow-xl aspect-video border border-[#EFE2DA]">
            {actual?.videoUrl ? (
              <iframe
                src={embedVideoUrl(actual.videoUrl)}
                title={actual.titulo}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-[#DFC8D2] p-6 text-center">
                <PlayCircle className="w-12 h-12 text-[#E5B982] mb-2" />
                <div className="font-bold">Clase práctica con guía escrita</div>
              </div>
            )}
          </div>

          {actual && (
            <div className="card-editorial p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="text-xs font-bold text-[#B84A6A] uppercase tracking-wider">{actual.moduloTitulo}</div>
                  <h2 className="font-editorial text-2xl font-bold text-[#2A0E22] mt-0.5">{actual.titulo}</h2>
                </div>
                {compra && (
                  <button
                    type="button"
                    onClick={() => marcarLeccion(compra, actual.id, total)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition ${
                      compra.progreso?.[actual.id]
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'btn-plum'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {compra.progreso?.[actual.id] ? 'Clase completada' : 'Marcar como completada'}
                  </button>
                )}
              </div>
              <p className="text-sm text-[#553848] leading-relaxed whitespace-pre-line">
                {actual.contenido || 'Sigue paso a paso la demostración en video y practica cada movimiento antes de pasar a la siguiente clase.'}
              </p>
            </div>
          )}
        </div>

        {/* Lista de clases */}
        <aside className="lg:col-span-4 card-editorial overflow-hidden">
          <div className="px-4 py-3.5 bg-[#2A0E22] text-white font-bold text-sm flex items-center justify-between">
            <span>Contenido del curso</span>
            <span className="text-xs text-[#E8BE87]">{total} clases</span>
          </div>
          <div className="divide-y divide-[#F3E8E1] max-h-[70vh] overflow-y-auto">
            {(curso.modulos || []).map((mod) => (
              <div key={mod.id}>
                <div className="px-4 py-2.5 bg-[#FAF5F2] text-xs font-bold text-[#5A394C]">{mod.titulo}</div>
                {(mod.lecciones || []).map((lec) => {
                  const activa = actual?.id === lec.id;
                  const lista = Boolean(compra?.progreso?.[lec.id]);
                  return (
                    <button
                      key={lec.id}
                      type="button"
                      onClick={() => setLeccionId(lec.id)}
                      className={`w-full text-left px-4 py-3 flex items-start gap-2.5 text-xs transition cursor-pointer border-l-4 ${
                        activa ? 'bg-[#FAF0E2]/70 border-[#B84A6A]' : 'bg-white border-transparent hover:bg-[#FDF9F7]'
                      }`}
                    >
                      {lista
                        ? <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        : <Circle className="w-4 h-4 text-[#C6AEBB] shrink-0 mt-0.5" />}
                      <div className="flex-1 min-w-0">
                        <div className={`font-semibold ${activa ? 'text-[#2A0E22]' : 'text-[#4E3142]'}`}>{lec.titulo}</div>
                        <div className="text-[11px] text-[#8C6A7B] mt-0.5">{lec.duracionMin} min</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </aside>
      </div>

      {/* MODAL CERTIFICADO DE FINALIZACIÓN */}
      {verCert && (
        <div className="fixed inset-0 z-50 bg-[#170612]/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-3xl w-full p-5 sm:p-8 space-y-5 shadow-2xl">
            <div className="no-print flex items-center justify-between">
              <div className="inline-flex items-center gap-2 text-sm font-bold text-[#2A0E22]">
                <Sparkles className="w-4 h-4 text-[#C88E52]" /> Certificado Oficial YariApp
              </div>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => window.print()} className="btn-gold px-4 py-2 rounded-xl text-xs inline-flex items-center gap-1.5 cursor-pointer">
                  <Printer className="w-4 h-4" /> Imprimir / Guardar PDF
                </button>
                <button type="button" onClick={() => setVerCert(false)} className="p-2 rounded-full hover:bg-[#F7EFEA] cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="certificado-print rounded-2xl border-4 border-double border-[#C88E52] bg-gradient-to-br from-[#FFFDF9] via-[#FCF6EE] to-[#FAF0E6] p-8 sm:p-12 text-center space-y-5 relative overflow-hidden">
              <div className="flex justify-center">
                <img src="/logo.svg" alt="YariApp" className="w-16 h-16 rounded-2xl shadow" />
              </div>
              <div className="text-xs font-bold uppercase tracking-[0.25em] text-[#B84A6A]">
                YariApp · Academia de Belleza Profesional
              </div>
              <h2 className="font-editorial text-4xl sm:text-5xl font-bold text-[#2A0E22]">
                Certificado de Finalización
              </h2>
              <p className="text-sm text-[#6B4E5E]">Se otorga con distinción a:</p>
              <div className="font-editorial text-3xl sm:text-4xl font-bold italic text-[#2A0E22] border-b border-[#DDA96E] inline-block px-8 pb-1">
                {perfil?.nombre || 'Estudiante YariApp'}
              </div>
              <p className="text-sm text-[#5B3B4D] max-w-xl mx-auto leading-relaxed">
                Por haber completado satisfactoriamente el programa de formación profesional:
                <br />
                <b className="text-[#2A0E22] text-base">{curso.titulo}</b> ({curso.duracionHoras} horas académicas).
              </p>

              <div className="grid grid-cols-2 gap-6 pt-6 max-w-lg mx-auto text-xs">
                <div className="border-t border-[#C88E52]/60 pt-2">
                  <div className="font-editorial text-lg font-bold text-[#2A0E22]">{curso.estilistaNombre}</div>
                  <div className="text-[#7D5C6E]">Estilista Instructora</div>
                </div>
                <div className="border-t border-[#C88E52]/60 pt-2">
                  <div className="font-editorial text-lg font-bold text-[#2A0E22]">Dirección YariApp</div>
                  <div className="text-[#7D5C6E]">Certificación Académica</div>
                </div>
              </div>

              <div className="pt-4 flex flex-wrap justify-between items-center text-[11px] text-[#8B6A7C] border-t border-[#EFE2DA]">
                <span>Emitido: {fecha(new Date().toISOString())}</span>
                <span>Código verificable: <b className="text-[#2A0E22]">{compra?.codigoCertificado || `YARI-${curso.id.slice(-4).toUpperCase()}-2026`}</b></span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
