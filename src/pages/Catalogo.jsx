import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 md:py-12">
      <div className="mb-8">
        <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B87B68]">Catálogo México</div>
        <h1 className="font-editorial text-3xl sm:text-5xl font-medium text-[#1A1416] mt-1">Cursos profesionales</h1>
      </div>

      {/* Filtros limpios en grid uniforme (sin desborde lateral en móvil) */}
      <div className="surface p-4 mb-6 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-4 relative">
            <Search className="w-4 h-4 text-[#8A7D81] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              className="input-yari pl-10"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Buscar uñas, pestañas, balayage…"
            />
          </div>
          <div className="md:col-span-3">
            <select className="input-yari" value={cat} onChange={(e) => setCat(e.target.value)}>
              <option value="todas">Todas las categorías ({aprobados.length})</option>
              {categorias.filter((c) => c.activa !== false).map((c) => (
                <option key={c.id} value={c.id}>{c.nombre}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 md:col-span-3 gap-2">
            <select className="input-yari" value={nivel} onChange={(e) => setNivel(e.target.value)}>
              <option value="todos">Nivel</option>
              {NIVELES.map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
            <select className="input-yari" value={modalidad} onChange={(e) => setModalidad(e.target.value)}>
              <option value="todas">Modalidad</option>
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

        {(q || cat !== 'todas' || nivel !== 'todos' || modalidad !== 'todas') && (
          <div className="flex items-center justify-between pt-2 border-t border-[#F1E9E3] text-xs">
            <span className="text-[#7D7175]">{lista.length} resultados encontrados</span>
            <button type="button" onClick={limpiar} className="inline-flex items-center gap-1 font-semibold text-[#B87B68] hover:underline cursor-pointer">
              <X className="w-3.5 h-3.5" /> Limpiar filtros
            </button>
          </div>
        )}
      </div>

      {lista.length === 0 ? (
        <div className="surface p-12 text-center space-y-3">
          <h3 className="font-editorial text-2xl font-medium text-[#1A1416]">Sin resultados</h3>
          <p className="text-sm text-[#7D7175]">Prueba con otra búsqueda o explora todas las especialidades.</p>
          <button type="button" onClick={limpiar} className="btn-primary px-6 py-2.5 rounded-full text-xs cursor-pointer">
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
