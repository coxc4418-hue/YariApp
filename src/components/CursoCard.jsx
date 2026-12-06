import { Link } from 'react-router-dom';
import { Heart, Star, Clock, BadgeCheck, BookOpen } from 'lucide-react';
import { useApp } from '../lib/store.jsx';
import { mxn, mxnCorto, contarLecciones } from '../lib/utils.js';

const ESTADOS = {
  aprobado: { txt: 'Publicado', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  en_revision: { txt: 'En revisión', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
  rechazado: { txt: 'Con cambios', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
  borrador: { txt: 'Borrador', cls: 'bg-slate-100 text-slate-600 border-slate-200' }
};

export default function CursoCard({ curso, mostrarEstado = false }) {
  const { categorias, perfil, toggleFavorito } = useApp();
  const cat = categorias.find((c) => c.id === curso.categoriaId);
  const fav = (perfil?.favoritos || []).includes(curso.id);
  const lecciones = contarLecciones(curso);
  const est = ESTADOS[curso.estado] || ESTADOS.aprobado;

  return (
    <article className="card-editorial overflow-hidden flex flex-col group hover:shadow-[0_14px_38px_rgba(42,14,34,0.1)] hover:-translate-y-0.5 transition duration-200">
      <div className="relative aspect-[16/10] overflow-hidden bg-[#2A0E22]">
        <Link to={`/curso/${curso.id}`} className="block w-full h-full">
          <img
            src={curso.portada || '/img/cat-unas.jpg'}
            alt={curso.titulo}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#21091A]/70 via-transparent to-transparent" />
        </Link>

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {cat && (
            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#2A0E22]/85 text-[#F6DFBA] backdrop-blur-sm border border-[#E5B982]/30">
              {cat.icono} {curso.subcategoria || cat.nombre}
            </span>
          )}
          {curso.destacado && (
            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#E5B982] text-[#240B1C]">
              ★ Top
            </span>
          )}
          {mostrarEstado && (
            <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${est.cls}`}>
              {est.txt}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={(e) => { e.preventDefault(); toggleFavorito(curso.id); }}
          aria-label="Guardar en favoritos"
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 hover:bg-white grid place-items-center shadow cursor-pointer transition"
        >
          <Heart className={`w-4 h-4 ${fav ? 'fill-[#B84A6A] text-[#B84A6A]' : 'text-[#5A394C]'}`} />
        </button>

        <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[11px] text-white/95 font-semibold">
          <span className="inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-[#E8BE87]" /> {curso.duracionHoras || 4}h
            {lecciones > 0 && <span className="opacity-80">· {lecciones} clases</span>}
          </span>
          <span className="px-2 py-0.5 rounded-full bg-black/40 backdrop-blur-sm">
            {curso.nivel}
          </span>
        </div>
      </div>

      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2 text-xs text-[#7D5C6E] mb-1.5">
          <span className="inline-flex items-center gap-1 font-semibold truncate">
            <span>{curso.estilistaNombre}</span>
            {curso.estilistaVerificada && <BadgeCheck className="w-3.5 h-3.5 text-[#B84A6A] shrink-0" />}
          </span>
          {curso.ratingCount > 0 ? (
            <span className="inline-flex items-center gap-1 font-bold text-[#2A0E22] shrink-0">
              <Star className="w-3.5 h-3.5 fill-[#DDA96E] text-[#DDA96E]" />
              {Number(curso.ratingPromedio).toFixed(1)}
              <span className="text-[#9B7B8C] font-normal">({curso.ratingCount})</span>
            </span>
          ) : (
            <span className="text-[11px] font-semibold text-[#B84A6A]">Nuevo</span>
          )}
        </div>

        <Link to={`/curso/${curso.id}`} className="group-hover:text-[#B84A6A] transition">
          <h3 className="font-editorial font-bold text-xl leading-snug text-[#24131E] line-clamp-2">
            {curso.titulo}
          </h3>
        </Link>

        <p className="text-xs text-[#6B4E5E] mt-1.5 line-clamp-2 flex-1">
          {curso.subtitulo || curso.descripcion}
        </p>

        <div className="mt-4 pt-3 border-t border-[#F3E8E1] flex items-end justify-between gap-2">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-xl font-extrabold text-[#2A0E22]">
                {curso.precioMxn > 0 ? mxnCorto(curso.precioMxn) : 'Gratis'}
              </span>
              {curso.precioMxn > 0 && <span className="text-[11px] font-bold text-[#7D5C6E]">MXN</span>}
              {curso.precioAntesMxn > curso.precioMxn && (
                <span className="text-xs text-[#A58997] line-through">{mxnCorto(curso.precioAntesMxn)}</span>
              )}
            </div>
            <div className="text-[11px] text-[#8B6A7C] font-medium">
              {curso.precioMxn > 0 ? 'Pago único · Acceso vitalicio' : 'Acceso inmediato gratuito'}
            </div>
          </div>
          <Link
            to={`/curso/${curso.id}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FAF0E2] hover:bg-[#E8BE87] text-[#2A0E22] text-xs font-bold transition"
          >
            <BookOpen className="w-3.5 h-3.5" /> Ver curso
          </Link>
        </div>
      </div>
    </article>
  );
}
