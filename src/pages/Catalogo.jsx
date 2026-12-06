import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useApp } from '../lib/store.jsx';
import CursoCard from '../components/CursoCard.jsx';
import { NIVELES, MODALIDADES } from '../lib/utils.js';

export default function Catalogo() {
  const { cursos, categorias } = useApp();
  const [params, setParams] = useSearchParams();

  const [q, setQ] = useState(params.get('q') || '');
  const [cat, setCat] = useState(params.get('cat') || 'todas');
  const [nivel, setNivel] = useState('todos');
  const [modalidad, setModalidad] = useState('todas');
  const [orden, setOrden] = useState('populares');

  const aprobados = useMemo(() => cursos.filter((c) => c.estado === 'aprobado'), [cursos]);

  const lista = useMemo(() => {
    const query = q.trim().toLowerCase();
    let res = aprobados.filter((c) => {
      if (cat !== 'todas' && c.categoriaId !== cat) return false;
      if (nivel !== 'todos' && c.nivel !== nivel) return false;
      if (modalidad !== 'todas' && c.modalidad !== modalidad) return false;
      if (query) {
        const hay = [c.titulo, c.subtitulo, c.subcategoria, c.estilistaNombre, c.descripcion].join(' ').toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
    if (orden === 'populares') res = [...res].sort((a, b) => (b.ventasCount || 0) - (a.ventasCount || 0));
    else if (orden === 'menor_precio') res = [...res].sort((a, b) => (a.precioMxn || 0) - (b.precioMxn || 0));
    else if (orden === 'mayor_precio') res = [...res].sort((a, b) => (b.precioMxn || 0) - (a.precioMxn || 0));
    else if (orden === 'rating') res = [...res].sort((a, b) => (b.ratingPromedio || 0) - (a.ratingPromedio || 0));
    return res;
  }, [aprobados, q, cat, nivel, modalidad, orden]);

  function limpiar() {
    setQ('');
    setCat('todas');
    setNivel('todos');
    setModalidad('todas');
    setOrden('populares');
    setParams({});
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#B84A6A]">Marketplace YariApp</span>
        <h1 className="font-editorial text-4xl font-bold text-[#2A0E22] mt-1">Catálogo de cursos profesionales</h1>
        <p className="text-sm text-[#6B4E5E] mt-1">Filtra por especialidad, nivel o modalidad. Todos los cursos han sido revisados y aprobados.</p>
      </div>

      {/* Barra de filtros */}
      <div className="card-editorial p-4 mb-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-[#8C6A7B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              className="input-yari pl-10"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Buscar uñas, pedicure, cejas, balayage, estilista…"
            />
          </div>
          <div className="md:col-span-2">
            <select className="input-yari" value={nivel} onChange={(e) => setNivel(e.target.value)}>
              <option value="todos">Todos los niveles</option>
              {NIVELES.map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
          <div className="md:col-span-3">
            <select className="input-yari" value={modalidad} onChange={(e) => setModalidad(e.target.value)}>
              <option value="todas">Todas las modalidades</option>
              {MODALIDADES.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          <div className="md:col-span-2">
            <select className="input-yari" value={orden} onChange={(e) => setOrden(e.target.value)}>
              <option value="populares">Más vendidos</option>
              <option value="rating">Mejor valorados</option>
              <option value="menor_precio">Menor precio</option>
              <option value="mayor_precio">Mayor precio</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#7D5C6E] mr-1">
            <SlidersHorizontal className="w-3.5 h-3.5" /> Categoría:
          </span>
          <button
            type="button"
            onClick={() => setCat('todas')}
            className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
              cat === 'todas' ? 'bg-[#2A0E22] text-[#F6DFBA]' : 'bg-[#FAF5F2] text-[#5B3B4D] hover:bg-[#F1E4DC]'
            }`}
          >
            Todas ({aprobados.length})
          </button>
          {categorias.filter((c) => c.activa !== false).map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCat(c.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                cat === c.id ? 'bg-[#2A0E22] text-[#F6DFBA]' : 'bg-[#FAF5F2] text-[#5B3B4D] hover:bg-[#F1E4DC]'
              }`}
            >
              {c.icono} {c.nombre}
            </button>
          ))}
          {(q || cat !== 'todas' || nivel !== 'todos' || modalidad !== 'todas') && (
            <button type="button" onClick={limpiar} className="inline-flex items-center gap-1 text-xs font-bold text-[#B84A6A] hover:underline ml-auto cursor-pointer">
              <X className="w-3.5 h-3.5" /> Limpiar filtros
            </button>
          )}
        </div>
      </div>

      <div className="text-xs font-semibold text-[#7D5C6E] mb-4">
        Mostrando {lista.length} {lista.length === 1 ? 'curso' : 'cursos'}
      </div>

      {lista.length === 0 ? (
        <div className="card-editorial p-12 text-center space-y-3">
          <div className="text-4xl">✨</div>
          <h3 className="font-editorial text-2xl font-bold text-[#2A0E22]">No encontramos cursos con esos filtros</h3>
          <p className="text-sm text-[#7D5C6E]">Prueba con otra palabra clave o explora todas las especialidades disponibles.</p>
          <button type="button" onClick={limpiar} className="btn-gold px-5 py-2.5 rounded-xl text-sm cursor-pointer">
            Ver todos los cursos
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {lista.map((c) => <CursoCard key={c.id} curso={c} />)}
        </div>
      )}
    </div>
  );
}
