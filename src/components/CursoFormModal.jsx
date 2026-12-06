import { useState } from 'react';
import { X, Plus, Trash2, Upload, Sparkles } from 'lucide-react';
import { useApp } from '../lib/store.jsx';
import { NIVELES, MODALIDADES, comprimirImagen, genId } from '../lib/utils.js';

const PORTADAS_PRESET = [
  { label: 'Uñas & Manicure', url: '/img/cat-unas.jpg' },
  { label: 'Pestañas & Cejas', url: '/img/cat-pestanas.jpg' },
  { label: 'Cabello & Color', url: '/img/cat-cabello.jpg' },
  { label: 'Maquillaje Glam', url: '/img/cat-maquillaje.jpg' },
  { label: 'Estudio & Spa', url: '/img/hero-salon.jpg' }
];

export default function CursoFormModal({ cursoInicial = null, onClose }) {
  const { categorias, estilistas, perfil, guardarCurso, toast } = useApp();
  const esAdmin = perfil?.rol === 'admin';

  const [f, setF] = useState(() => ({
    id: cursoInicial?.id || '',
    titulo: cursoInicial?.titulo || '',
    subtitulo: cursoInicial?.subtitulo || '',
    categoriaId: cursoInicial?.categoriaId || categorias[0]?.id || 'unas',
    subcategoria: cursoInicial?.subcategoria || '',
    estilistaId: cursoInicial?.estilistaId || (esAdmin ? (estilistas[0]?.id || perfil.id) : perfil.id),
    precioUsd: cursoInicial?.precioUsd ?? 25,
    precioAntesUsd: cursoInicial?.precioAntesUsd ?? '',
    nivel: cursoInicial?.nivel || 'Principiante',
    modalidad: cursoInicial?.modalidad || 'Online grabado',
    duracionHoras: cursoInicial?.duracionHoras ?? 4,
    portada: cursoInicial?.portada || '/img/cat-unas.jpg',
    videoPreview: cursoInicial?.videoPreview || 'https://www.youtube.com/embed/jfKfPfyJRdk',
    descripcion: cursoInicial?.descripcion || '',
    queAprenderasTexto: (cursoInicial?.queAprenderas || []).join('\n'),
    requisitosTexto: (cursoInicial?.requisitos || []).join('\n'),
    incluyeTexto: (cursoInicial?.incluye || ['Acceso ilimitado 24/7', 'Certificado digital YariApp']).join('\n'),
    estado: cursoInicial?.estado || (esAdmin ? 'aprobado' : 'en_revision'),
    destacado: Boolean(cursoInicial?.destacado),
    modulos: cursoInicial?.modulos?.length
      ? structuredClone(cursoInicial.modulos)
      : [
          {
            id: genId('m'),
            titulo: 'Módulo 1 · Fundamentos y Preparación',
            lecciones: [
              { id: genId('l'), titulo: 'Bienvenida, materiales y bioseguridad', duracionMin: 15, videoUrl: 'https://www.youtube.com/embed/jfKfPfyJRdk', contenido: 'Introducción completa al curso y lista de herramientas recomendadas.', vistaPrevia: true }
            ]
          }
        ]
  }));

  const [guardando, setGuardando] = useState(false);
  const catSel = categorias.find((c) => c.id === f.categoriaId);

  const set = (k) => (e) => setF((prev) => ({ ...prev, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  async function subirPortada(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await comprimirImagen(file, 900, 0.72);
      setF((prev) => ({ ...prev, portada: dataUrl }));
    } catch {
      toast('No se pudo procesar la imagen', 'warn');
    }
  }

  function agregarModulo() {
    setF((prev) => ({
      ...prev,
      modulos: [
        ...prev.modulos,
        {
          id: genId('m'),
          titulo: `Módulo ${prev.modulos.length + 1} · Nueva sección`,
          lecciones: [{ id: genId('l'), titulo: 'Nueva clase', duracionMin: 20, videoUrl: '', contenido: '', vistaPrevia: false }]
        }
      ]
    }));
  }

  function actualizarModulo(idx, titulo) {
    setF((prev) => ({
      ...prev,
      modulos: prev.modulos.map((m, i) => (i === idx ? { ...m, titulo } : m))
    }));
  }

  function borrarModulo(idx) {
    setF((prev) => ({ ...prev, modulos: prev.modulos.filter((_, i) => i !== idx) }));
  }

  function agregarLeccion(mIdx) {
    setF((prev) => ({
      ...prev,
      modulos: prev.modulos.map((m, i) =>
        i === mIdx
          ? { ...m, lecciones: [...m.lecciones, { id: genId('l'), titulo: 'Nueva lección', duracionMin: 15, videoUrl: '', contenido: '', vistaPrevia: false }] }
          : m
      )
    }));
  }

  function actualizarLeccion(mIdx, lIdx, patch) {
    setF((prev) => ({
      ...prev,
      modulos: prev.modulos.map((m, i) =>
        i === mIdx
          ? { ...m, lecciones: m.lecciones.map((l, j) => (j === lIdx ? { ...l, ...patch } : l)) }
          : m
      )
    }));
  }

  function borrarLeccion(mIdx, lIdx) {
    setF((prev) => ({
      ...prev,
      modulos: prev.modulos.map((m, i) =>
        i === mIdx ? { ...m, lecciones: m.lecciones.filter((_, j) => j !== lIdx) } : m
      )
    }));
  }

  async function enviar(e, estadoOverride = null) {
    e.preventDefault();
    if (!f.titulo.trim() || f.titulo.trim().length < 5) return toast('Escribe un título descriptivo (mínimo 5 caracteres)', 'warn');
    if (!f.descripcion.trim()) return toast('Agrega una descripción del curso', 'warn');

    setGuardando(true);
    try {
      const estSel = estilistas.find((u) => u.id === f.estilistaId);
      await guardarCurso({
        id: f.id || undefined,
        titulo: f.titulo,
        subtitulo: f.subtitulo,
        categoriaId: f.categoriaId,
        subcategoria: f.subcategoria || catSel?.subcategorias?.[0] || '',
        estilistaId: esAdmin ? f.estilistaId : perfil.id,
        estilistaNombre: esAdmin ? (estSel?.nombre || perfil.nombre) : perfil.nombre,
        estilistaFoto: esAdmin ? (estSel?.foto || '/img/cat-unas.jpg') : (perfil.foto || '/img/cat-unas.jpg'),
        precioUsd: Number(f.precioUsd) || 0,
        precioAntesUsd: Number(f.precioAntesUsd) || null,
        nivel: f.nivel,
        modalidad: f.modalidad,
        duracionHoras: Number(f.duracionHoras) || 2,
        portada: f.portada,
        videoPreview: f.videoPreview,
        descripcion: f.descripcion,
        queAprenderas: f.queAprenderasTexto.split('\n').map((s) => s.trim()).filter(Boolean),
        requisitos: f.requisitosTexto.split('\n').map((s) => s.trim()).filter(Boolean),
        incluye: f.incluyeTexto.split('\n').map((s) => s.trim()).filter(Boolean),
        modulos: f.modulos,
        estado: estadoOverride || f.estado,
        destacado: f.destacado
      });
      onClose();
    } catch (err) {
      toast(err.message || 'Error al guardar el curso', 'warn');
    }
    setGuardando(false);
  }

  return (
    <div className="fixed inset-0 z-50 bg-[#170612]/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-[#EFE2DA]">
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-md px-5 py-4 border-b border-[#EFE2DA] flex items-center justify-between">
          <div>
            <h2 className="font-editorial text-2xl font-bold text-[#2A0E22]">
              {cursoInicial ? 'Editar curso' : 'Crear nuevo curso'}
            </h2>
            <p className="text-xs text-[#7D5C6E]">
              {esAdmin
                ? 'Como administrador puedes publicar directamente, asignar instructora o enviar a revisión.'
                : 'Al enviar tu curso pasará a revisión del equipo YariApp para su aprobación y publicación.'}
            </p>
          </div>
          <button type="button" onClick={onClose} className="p-2 rounded-full hover:bg-[#F7EFEA] cursor-pointer">
            <X className="w-5 h-5 text-[#2A0E22]" />
          </button>
        </div>

        <form onSubmit={enviar} className="p-5 space-y-5">
          {/* Información principal */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-[#4A263A] mb-1">Título del curso *</label>
              <input className="input-yari" value={f.titulo} onChange={set('titulo')} placeholder="Ej. Masterclass Manicure Ruso y Nivelación Perfecta" required />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-[#4A263A] mb-1">Subtítulo / Promesa principal</label>
              <input className="input-yari" value={f.subtitulo} onChange={set('subtitulo')} placeholder="Resumen atractivo en 1 línea de lo que logrará la alumna" />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#4A263A] mb-1">Categoría *</label>
              <select className="input-yari" value={f.categoriaId} onChange={set('categoriaId')}>
                {categorias.map((c) => <option key={c.id} value={c.id}>{c.icono} {c.nombre}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#4A263A] mb-1">Especialidad / Subcategoría</label>
              <input
                className="input-yari"
                list="subcats-list"
                value={f.subcategoria}
                onChange={set('subcategoria')}
                placeholder={catSel?.subcategorias?.[0] || 'Ej. Acrílico, Pedicure Spa, Volumen Ruso'}
              />
              <datalist id="subcats-list">
                {(catSel?.subcategorias || []).map((s) => <option key={s} value={s} />)}
              </datalist>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#4A263A] mb-1">Precio (USD) *</label>
              <input className="input-yari" type="number" min="0" step="0.5" value={f.precioUsd} onChange={set('precioUsd')} required />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#4A263A] mb-1">Precio anterior tachado (opcional USD)</label>
              <input className="input-yari" type="number" min="0" step="0.5" value={f.precioAntesUsd} onChange={set('precioAntesUsd')} placeholder="Ej. 55" />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#4A263A] mb-1">Nivel</label>
              <select className="input-yari" value={f.nivel} onChange={set('nivel')}>
                {NIVELES.map((n) => <option key={n}>{n}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#4A263A] mb-1">Modalidad</label>
              <select className="input-yari" value={f.modalidad} onChange={set('modalidad')}>
                {MODALIDADES.map((m) => <option key={m}>{m}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#4A263A] mb-1">Duración total (horas)</label>
              <input className="input-yari" type="number" min="0.5" step="0.5" value={f.duracionHoras} onChange={set('duracionHoras')} />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#4A263A] mb-1">Video trailer (YouTube / Vimeo)</label>
              <input className="input-yari" value={f.videoPreview} onChange={set('videoPreview')} placeholder="https://youtube.com/watch?v=..." />
            </div>

            {esAdmin && (
              <>
                <div>
                  <label className="block text-xs font-bold text-[#4A263A] mb-1">Estilista instructora</label>
                  <select className="input-yari" value={f.estilistaId} onChange={set('estilistaId')}>
                    {estilistas.map((e) => <option key={e.id} value={e.id}>{e.nombre} ({e.estudio || e.especialidad || 'Estilista'})</option>)}
                    <option value={perfil.id}>{perfil.nombre} (Admin)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#4A263A] mb-1">Estado de publicación</label>
                  <select className="input-yari" value={f.estado} onChange={set('estado')}>
                    <option value="aprobado">✅ Aprobado y publicado</option>
                    <option value="en_revision">⏳ En revisión</option>
                    <option value="rechazado">❌ Rechazado</option>
                    <option value="borrador">📝 Borrador</option>
                  </select>
                </div>
                <label className="md:col-span-2 inline-flex items-center gap-2 text-sm font-semibold text-[#2A0E22] cursor-pointer">
                  <input type="checkbox" checked={f.destacado} onChange={set('destacado')} className="accent-[#B84A6A] w-4 h-4" />
                  ⭐ Mostrar en la sección de Cursos Destacados de la portada
                </label>
              </>
            )}
          </div>

          {/* Portada */}
          <div className="p-4 rounded-2xl bg-[#FAF6F3] border border-[#EFE2DA] space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="text-xs font-bold text-[#4A263A]">Imagen de portada</span>
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#2A0E22] text-[#F4D9B2] text-xs font-bold cursor-pointer hover:opacity-90">
                <Upload className="w-3.5 h-3.5" /> Subir foto propia
                <input type="file" accept="image/*" hidden onChange={subirPortada} />
              </label>
            </div>
            <div className="flex flex-wrap gap-2">
              {PORTADAS_PRESET.map((p) => (
                <button
                  key={p.url}
                  type="button"
                  onClick={() => setF((prev) => ({ ...prev, portada: p.url }))}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                    f.portada === p.url ? 'bg-[#2A0E22] text-[#F4D9B2] border-[#2A0E22]' : 'bg-white text-[#5A394C] border-[#E4D3C8]'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
            {f.portada && (
              <img src={f.portada} alt="Portada" className="h-36 w-full object-cover rounded-xl border border-[#E4D3C8]" />
            )}
          </div>

          {/* Descripción y listas */}
          <div>
            <label className="block text-xs font-bold text-[#4A263A] mb-1">Descripción completa del curso *</label>
            <textarea className="input-yari min-h-[90px]" value={f.descripcion} onChange={set('descripcion')} placeholder="Explica la técnica, metodología, materiales y resultados..." required />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#4A263A] mb-1">Qué aprenderán (1 por línea)</label>
              <textarea className="input-yari min-h-[84px] text-xs" value={f.queAprenderasTexto} onChange={set('queAprenderasTexto')} placeholder="Corte limpio sin heridas&#10;Nivelación con rubber base" />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#4A263A] mb-1">Requisitos (1 por línea)</label>
              <textarea className="input-yari min-h-[84px] text-xs" value={f.requisitosTexto} onChange={set('requisitosTexto')} placeholder="Torno eléctrico&#10;Lámpara UV/LED" />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#4A263A] mb-1">Qué incluye (1 por línea)</label>
              <textarea className="input-yari min-h-[84px] text-xs" value={f.incluyeTexto} onChange={set('incluyeTexto')} />
            </div>
          </div>

          {/* Constructor de temario (Módulos y Lecciones) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-editorial text-xl font-bold text-[#2A0E22]">Temario (Módulos y Clases)</h3>
                <p className="text-xs text-[#7D5C6E]">Agrega los módulos y enlaces de video (YouTube/Vimeo/MP4) que verán las alumnas inscritas.</p>
              </div>
              <button type="button" onClick={agregarModulo} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#FAF0E2] hover:bg-[#E8BE87] text-[#2A0E22] text-xs font-bold cursor-pointer">
                <Plus className="w-3.5 h-3.5" /> Módulo
              </button>
            </div>

            {f.modulos.map((mod, mIdx) => (
              <div key={mod.id} className="p-3.5 rounded-2xl border border-[#EADAD0] bg-[#FDF9F7] space-y-2.5">
                <div className="flex items-center gap-2">
                  <input
                    className="input-yari font-bold text-sm"
                    value={mod.titulo}
                    onChange={(e) => actualizarModulo(mIdx, e.target.value)}
                    placeholder="Nombre del módulo"
                  />
                  {f.modulos.length > 1 && (
                    <button type="button" onClick={() => borrarModulo(mIdx)} className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <div className="space-y-2 pl-2 border-l-2 border-[#E5B982]">
                  {mod.lecciones.map((lec, lIdx) => (
                    <div key={lec.id} className="bg-white p-2.5 rounded-xl border border-[#EFE2DA] space-y-2">
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                        <input
                          className="input-yari sm:col-span-6 text-xs"
                          value={lec.titulo}
                          onChange={(e) => actualizarLeccion(mIdx, lIdx, { titulo: e.target.value })}
                          placeholder="Título de la clase"
                        />
                        <input
                          className="input-yari sm:col-span-4 text-xs"
                          value={lec.videoUrl}
                          onChange={(e) => actualizarLeccion(mIdx, lIdx, { videoUrl: e.target.value })}
                          placeholder="URL video (YouTube/Vimeo)"
                        />
                        <div className="sm:col-span-2 flex items-center gap-1">
                          <input
                            className="input-yari text-xs"
                            type="number"
                            min="1"
                            value={lec.duracionMin}
                            onChange={(e) => actualizarLeccion(mIdx, lIdx, { duracionMin: Number(e.target.value) })}
                            placeholder="Min"
                          />
                          {mod.lecciones.length > 1 && (
                            <button type="button" onClick={() => borrarLeccion(mIdx, lIdx)} className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <input
                          className="input-yari text-xs flex-1"
                          value={lec.contenido || ''}
                          onChange={(e) => actualizarLeccion(mIdx, lIdx, { contenido: e.target.value })}
                          placeholder="Notas o resumen escrito de esta clase (opcional)"
                        />
                        <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#5A394C] cursor-pointer shrink-0">
                          <input
                            type="checkbox"
                            checked={Boolean(lec.vistaPrevia)}
                            onChange={(e) => actualizarLeccion(mIdx, lIdx, { vistaPrevia: e.target.checked })}
                            className="accent-[#B84A6A]"
                          />
                          Clase gratis de muestra
                        </label>
                      </div>
                    </div>
                  ))}
                  <button type="button" onClick={() => agregarLeccion(mIdx)} className="text-xs font-bold text-[#B84A6A] hover:underline cursor-pointer">
                    + Agregar clase a este módulo
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Botones de acción */}
          <div className="sticky bottom-0 bg-white pt-3 pb-1 border-t border-[#EFE2DA] flex flex-wrap items-center justify-end gap-2">
            <button type="button" onClick={onClose} className="px-4 py-2.5 rounded-xl text-sm font-semibold text-[#6D4E60] hover:bg-[#F7EFEA] cursor-pointer">
              Cancelar
            </button>
            {!esAdmin && (
              <button
                type="button"
                disabled={guardando}
                onClick={(e) => enviar(e, 'borrador')}
                className="px-4 py-2.5 rounded-xl text-sm font-bold border border-[#E4D3C8] text-[#2A0E22] hover:bg-[#FAF0E2] cursor-pointer"
              >
                Guardar borrador
              </button>
            )}
            <button type="submit" disabled={guardando} className="btn-gold px-5 py-2.5 rounded-xl text-sm inline-flex items-center gap-1.5 cursor-pointer">
              <Sparkles className="w-4 h-4" />
              {guardando ? 'Guardando…' : esAdmin ? 'Guardar curso' : 'Enviar a revisión del Admin'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
