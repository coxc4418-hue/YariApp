import { Link } from 'react-router-dom';
import { Heart, Star, Clock, BadgeCheck } from 'lucide-react';
import { useApp } from '../lib/store.jsx';
import { mxnCorto, contarLecciones } from '../lib/utils.js';

export default function CursoCard({ curso }) {
  const { categorias, perfil, toggleFavorito } = useApp();
  const cat = categorias.find((c) => c.id === curso.categoriaId);
  const fav = (perfil?.favoritos || []).includes(curso.id);
  const lecciones = contarLecciones(curso);

  return (
    <article className="group flex flex-col bg-white rounded-2xl border border-[#EAE2DC] overflow-hidden hover:border-[#D5C6BC] transition-colors">
      {/* Fotografía limpia sin saturación de etiquetas */}
      <div className="relative aspect-[4/3] overflow-hidden bg-[#F3ECE7]">
        <Link to={`/curso/${curso.id}`} className="block w-full h-full">
          <img
            src={curso.portada || '/img/cat-unas.jpg'}
            alt={curso.titulo}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-[1.03] transition duration-500"
          />
        </Link>
        <button
          type="button"
          onClick={(e) => { e.preventDefault(); toggleFavorito(curso.id); }}
          aria-label="Guardar en favoritos"
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 hover:bg-white grid place-items-center transition cursor-pointer"
        >
          <Heart className={`w-4 h-4 ${fav ? 'fill-[#B87B68] text-[#B87B68]' : 'text-[#5D5256]'}`} strokeWidth={1.7} />
        </button>
      </div>

      {/* Información limpia y aireada */}
      <div className="p-5 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2 text-[11px] font-medium uppercase tracking-[0.12em] text-[#8E7E78] mb-2">
          <span className="truncate">{curso.subcategoria || cat?.nombre || 'Belleza'}</span>
          {curso.ratingCount > 0 && (
            <span className="inline-flex items-center gap-1 text-[#1A1416] normal-case tracking-normal font-semibold shrink-0">
              <Star className="w-3.5 h-3.5 fill-[#C68B77] text-[#C68B77]" />
              {Number(curso.ratingPromedio).toFixed(1)}
            </span>
          )}
        </div>

        <Link to={`/curso/${curso.id}`} className="group-hover:text-[#B87B68] transition-colors">
          <h3 className="font-editorial text-[1.45rem] font-semibold leading-[1.18] text-[#1A1416] line-clamp-2">
            {curso.titulo}
          </h3>
        </Link>

        <div className="flex items-center gap-1.5 text-xs text-[#6F6568] mt-2.5">
          <span className="truncate">{curso.estilistaNombre}</span>
          {curso.estilistaVerificada && <BadgeCheck className="w-3.5 h-3.5 text-[#B87B68] shrink-0" />}
          <span className="text-[#C8BCB5]">·</span>
          <span className="inline-flex items-center gap-1 shrink-0">
            <Clock className="w-3 h-3" /> {curso.duracionHoras || 4}h{lecciones > 0 ? ` · ${lecciones} clases` : ''}
          </span>
        </div>

        <div className="mt-auto pt-4 mt-4 border-t border-[#F1E9E3] flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-1.5">
            <span className="text-lg font-bold text-[#1A1416]">
              {curso.precioMxn > 0 ? mxnCorto(curso.precioMxn) : 'Gratis'}
            </span>
            {curso.precioMxn > 0 && <span className="text-[11px] font-medium text-[#7C7074]">MXN</span>}
            {curso.precioAntesMxn > curso.precioMxn && (
              <span className="text-xs text-[#AFA3A7] line-through">{mxnCorto(curso.precioAntesMxn)}</span>
            )}
          </div>
          <Link to={`/curso/${curso.id}`} className="text-xs font-semibold text-[#1A1416] group-hover:text-[#B87B68] transition">
            Ver programa →
          </Link>
        </div>
      </div>
    </article>
  );
}
