import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Star, Clock, Award, CheckCircle2, PlayCircle, Lock, BadgeCheck,
  Heart, Share2, Upload, Copy, X, ArrowLeft, BookOpen, ShieldCheck
} from 'lucide-react';
import { useApp } from '../lib/store.jsx';
import { mxn, mxnCorto, fecha, contarLecciones, embedVideoUrl, comprimirImagen, enlaceWhatsApp } from '../lib/utils.js';

export default function CursoDetalle() {
  const { id } = useParams();
  const nav = useNavigate();
  const {
    cursos, categorias, compras, resenas, perfil, config,
    toggleFavorito, registrarCompra, crearResena, activarDemo, toast
  } = useApp();

  const curso = cursos.find((c) => c.id === id);
  const [modalPago, setModalPago] = useState(false);
  const [videoPreview, setVideoPreview] = useState(null);
  const [metodo, setMetodo] = useState('spei');
  const [refPago, setRefPago] = useState('');
  const [titular, setTitular] = useState('');
  const [comprobante, setComprobante] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [ratingNuevo, setRatingNuevo] = useState(5);
  const [comentarioNuevo, setComentarioNuevo] = useState('');

  if (!curso) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="text-5xl">💅</div>
        <h1 className="font-editorial text-3xl font-bold text-[#2A0E22]">Curso no encontrado</h1>
        <Link to="/catalogo" className="btn-plum px-6 py-3 rounded-full text-sm inline-block">Volver al catálogo</Link>
      </div>
    );
  }

  const cat = categorias.find((c) => c.id === curso.categoriaId);
  const totalClases = contarLecciones(curso);
  const miCompra = perfil ? compras.find((c) => c.cursoId === curso.id && c.usuarioId === perfil.id) : null;
  const inscrita = miCompra?.estado === 'aprobado' || perfil?.rol === 'admin' || perfil?.id === curso.estilistaId;
  const pendiente = miCompra?.estado === 'pendiente';
  const fav = (perfil?.favoritos || []).includes(curso.id);
  const resenasCurso = resenas.filter((r) => r.cursoId === curso.id);

  const pagoCfg = config?.pago || {};
  const metodosDisponibles = [
    pagoCfg.spei?.activo !== false && { id: 'spei', label: '🏦 Transferencia SPEI' },
    pagoCfg.oxxo?.activo && { id: 'oxxo', label: '🏪 Depósito OXXO' },
    pagoCfg.mercadoPago?.activo && { id: 'mercadoPago', label: '💙 Mercado Pago' },
    pagoCfg.paypal?.activo && { id: 'paypal', label: '💳 PayPal / Tarjeta' },
    pagoCfg.efectivo?.activo && { id: 'efectivo', label: '💵 Efectivo en estudio' }
  ].filter(Boolean);

  function copiar(txt) {
    navigator.clipboard?.writeText(String(txt)).then(() => toast('Copiado: ' + txt)).catch(() => {});
  }

  async function subirCapture(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setComprobante(await comprimirImagen(file, 800, 0.68));
    } catch {
      toast('No se pudo leer la imagen', 'warn');
    }
  }

  async function enviarCompra(e) {
    e.preventDefault();
    if (curso.precioMxn > 0 && refPago.trim().length < 4) {
      return toast('Escribe el número de referencia o clave de rastreo (mínimo 4 caracteres)', 'warn');
    }
    setEnviando(true);
    try {
      await registrarCompra({
        curso,
        metodo: curso.precioMxn === 0 ? 'gratis' : metodo,
        referencia: curso.precioMxn === 0 ? 'GRATIS' : refPago,
        titular: titular || perfil.nombre,
        comprobante,
        aprobarDirecto: curso.precioMxn === 0
      });
      setModalPago(false);
      setRefPago('');
      setComprobante(null);
    } catch (err) {
      toast(err.message || 'No se pudo registrar el pago', 'warn');
    }
    setEnviando(false);
  }

  async function publicarResena(e) {
    e.preventDefault();
    if (!comentarioNuevo.trim()) return toast('Escribe tu opinión sobre el curso', 'warn');
    await crearResena({ cursoId: curso.id, rating: ratingNuevo, comentario: comentarioNuevo });
    setComentarioNuevo('');
  }

  function compartirWhatsApp() {
    const txt = `✨ Mira este curso en *YariApp México*: *${curso.titulo}* por ${curso.estilistaNombre} (${mxn(curso.precioMxn)}) 👉 ${window.location.href}`;
    window.open('https://wa.me/?text=' + encodeURIComponent(txt), '_blank');
  }

  return (
    <div>
      {/* Cabecera editorial del curso */}
      <section className="bg-[#1A1416] text-white py-10 md:py-14">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-4">
            <Link to="/catalogo" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#E8BE87] hover:underline">
              <ArrowLeft className="w-3.5 h-3.5" /> Volver a cursos
            </Link>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              {cat && <span className="px-3 py-1 rounded-full bg-white/10 border border-[#E5B982]/35 text-[#F6DFBA] font-bold">{cat.icono} {cat.nombre}</span>}
              {curso.subcategoria && <span className="px-3 py-1 rounded-full bg-[#B84A6A]/40 text-white font-semibold">{curso.subcategoria}</span>}
              <span className="px-3 py-1 rounded-full bg-white/10 text-[#E6D1DB] font-semibold">{curso.modalidad}</span>
            </div>

            <h1 className="font-editorial text-3xl sm:text-5xl font-bold leading-tight">{curso.titulo}</h1>
            <p className="text-sm sm:text-base text-[#E2CDD6] max-w-2xl leading-relaxed">{curso.subtitulo}</p>

            <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm pt-1">
              <Link to={`/estilistas?id=${curso.estilistaId}`} className="inline-flex items-center gap-2 font-bold text-white hover:text-[#F6DFBA]">
                <img src={curso.estilistaFoto || '/img/cat-unas.jpg'} alt={curso.estilistaNombre} className="w-8 h-8 rounded-full object-cover border border-[#E5B982]" />
                <span>{curso.estilistaNombre}</span>
                {curso.estilistaVerificada && <BadgeCheck className="w-4 h-4 text-[#E8BE87]" />}
              </Link>
              <span className="inline-flex items-center gap-1 text-[#F6DFBA] font-bold">
                <Star className="w-4 h-4 fill-[#E8BE87] text-[#E8BE87]" />
                {curso.ratingCount > 0 ? `${Number(curso.ratingPromedio).toFixed(1)} (${curso.ratingCount} reseñas)` : 'Nuevo curso'}
              </span>
              <span className="inline-flex items-center gap-1 text-[#D7BFC9]">
                <Clock className="w-4 h-4" /> {curso.duracionHoras} horas · {totalClases} clases
              </span>
              <span className="text-[#D7BFC9]">Nivel: <b>{curso.nivel}</b></span>
            </div>
          </div>

          {/* Tarjeta lateral de compra */}
          <div className="lg:col-span-4">
            <div className="bg-white text-[#24131E] rounded-3xl overflow-hidden shadow-2xl border border-[#EFE2DA]">
              <div className="relative aspect-[16/10] bg-[#2A0E22]">
                <img src={curso.portada || '/img/cat-unas.jpg'} alt={curso.titulo} className="w-full h-full object-cover" />
                {curso.videoPreview && (
                  <button
                    type="button"
                    onClick={() => setVideoPreview({ titulo: 'Vista previa del curso', url: curso.videoPreview })}
                    className="absolute inset-0 bg-black/35 hover:bg-black/45 flex flex-col items-center justify-center gap-1.5 text-white transition cursor-pointer"
                  >
                    <PlayCircle className="w-12 h-12 text-[#F5D9AE] drop-shadow" />
                    <span className="text-xs font-bold uppercase tracking-wider">Ver adelanto</span>
                  </button>
                )}
              </div>

              <div className="p-5 space-y-4">
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-extrabold text-[#2A0E22]">
                      {curso.precioMxn > 0 ? mxnCorto(curso.precioMxn) : 'Gratis'}
                    </span>
                    {curso.precioMxn > 0 && <span className="text-xs font-extrabold text-[#7D5C6E]">MXN</span>}
                    {curso.precioAntesMxn > curso.precioMxn && (
                      <span className="text-sm text-[#A58997] line-through">{mxnCorto(curso.precioAntesMxn)}</span>
                    )}
                  </div>
                  <div className="text-xs text-[#7D5C6E] font-semibold mt-0.5">
                    {curso.precioMxn > 0 ? 'Pago único en pesos mexicanos · Acceso 24/7' : 'Curso gratuito · Acceso inmediato'}
                  </div>
                </div>

                {inscrita ? (
                  <Link
                    to={`/aula/${curso.id}`}
                    className="btn-plum w-full py-3.5 rounded-2xl text-sm flex items-center justify-center gap-2"
                  >
                    <BookOpen className="w-4 h-4" /> Entrar al Aula Virtual
                  </Link>
                ) : pendiente ? (
                  <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-1">
                    <div className="font-bold">⏳ Tu pago está en verificación</div>
                    <div>Referencia: <b>{miCompra.referencia}</b>. Apenas administración lo apruebe, tendrás acceso inmediato al aula.</div>
                  </div>
                ) : perfil ? (
                  <button
                    type="button"
                    onClick={() => setModalPago(true)}
                    className="btn-gold w-full py-3.5 rounded-2xl text-sm cursor-pointer"
                  >
                    {curso.precioMxn > 0 ? `Inscribirme ahora · ${mxn(curso.precioMxn)}` : 'Inscribirme gratis ahora'}
                  </button>
                ) : (
                  <div className="space-y-2">
                    <Link to="/registro" className="btn-gold w-full py-3.5 rounded-2xl text-sm flex items-center justify-center">
                      Crear cuenta e inscribirme
                    </Link>
                    <button
                      type="button"
                      onClick={() => { activarDemo('usuario'); setModalPago(true); }}
                      className="w-full py-2.5 rounded-xl bg-[#FAF0E2] hover:bg-[#F3E1C8] text-[#2A0E22] text-xs font-bold cursor-pointer"
                    >
                      ✨ Probar compra en Modo Demo
                    </button>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleFavorito(curso.id)}
                    className="flex-1 py-2.5 rounded-xl border border-[#E7D6CC] hover:bg-[#FAF5F2] text-xs font-bold text-[#4A263A] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Heart className={`w-3.5 h-3.5 ${fav ? 'fill-[#B84A6A] text-[#B84A6A]' : ''}`} />
                    {fav ? 'En favoritos' : 'Guardar'}
                  </button>
                  <button
                    type="button"
                    onClick={compartirWhatsApp}
                    className="flex-1 py-2.5 rounded-xl border border-[#E7D6CC] hover:bg-[#FAF5F2] text-xs font-bold text-[#4A263A] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" /> Compartir
                  </button>
                </div>

                {(curso.incluye || []).length > 0 && (
                  <div className="pt-3 border-t border-[#F3E8E1] space-y-1.5 text-xs text-[#5B3B4D]">
                    <div className="font-bold text-[#2A0E22]">Este curso incluye:</div>
                    {curso.incluye.map((inc) => (
                      <div key={inc} className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#B84A6A] shrink-0" />
                        <span>{inc}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Cuerpo del curso */}
      <section className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-8">
          {/* Qué aprenderás */}
          {(curso.queAprenderas || []).length > 0 && (
            <div className="card-editorial p-6">
              <h2 className="font-editorial text-2xl font-bold text-[#2A0E22] mb-4">Qué aprenderás</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {curso.queAprenderas.map((item) => (
                  <div key={item} className="flex items-start gap-2.5 text-sm text-[#4A2B3D]">
                    <CheckCircle2 className="w-4 h-4 text-[#B84A6A] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Descripción */}
          <div className="card-editorial p-6 space-y-3">
            <h2 className="font-editorial text-2xl font-bold text-[#2A0E22]">Sobre este curso</h2>
            <p className="text-sm text-[#553848] leading-relaxed whitespace-pre-line">{curso.descripcion}</p>
            {(curso.requisitos || []).length > 0 && (
              <div className="pt-3 border-t border-[#F3E8E1]">
                <h3 className="font-editorial text-xl font-bold text-[#2A0E22] mb-2">Materiales y requisitos</h3>
                <ul className="list-disc pl-5 text-sm text-[#553848] space-y-1">
                  {curso.requisitos.map((r) => <li key={r}>{r}</li>)}
                </ul>
              </div>
            )}
          </div>

          {/* Temario */}
          <div className="card-editorial p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-2xl font-bold text-[#2A0E22]">Temario del curso</h2>
              <span className="text-xs font-bold text-[#7D5C6E]">{(curso.modulos || []).length} módulos · {totalClases} clases</span>
            </div>

            <div className="space-y-3">
              {(curso.modulos || []).map((mod) => (
                <div key={mod.id} className="rounded-2xl border border-[#EFE2DA] overflow-hidden">
                  <div className="bg-[#FAF5F2] px-4 py-3 font-bold text-sm text-[#2A0E22]">
                    {mod.titulo}
                  </div>
                  <div className="divide-y divide-[#F4EAE3]">
                    {(mod.lecciones || []).map((lec) => {
                      const puedeVer = inscrita || lec.vistaPrevia;
                      return (
                        <div key={lec.id} className="px-4 py-3 flex items-center justify-between gap-3 text-sm bg-white">
                          <div className="flex items-center gap-2.5 min-w-0">
                            {puedeVer
                              ? <PlayCircle className="w-4 h-4 text-[#B84A6A] shrink-0" />
                              : <Lock className="w-4 h-4 text-[#A98D9C] shrink-0" />}
                            <span className="text-[#3C2231] truncate">{lec.titulo}</span>
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            {lec.vistaPrevia && !inscrita && (
                              <button
                                type="button"
                                onClick={() => setVideoPreview({ titulo: lec.titulo, url: lec.videoUrl || curso.videoPreview, contenido: lec.contenido })}
                                className="text-xs font-bold text-[#B84A6A] hover:underline cursor-pointer"
                              >
                                Ver gratis
                              </button>
                            )}
                            <span className="text-xs text-[#8C6A7B]">{lec.duracionMin} min</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Reseñas */}
          <div className="card-editorial p-6 space-y-5">
            <h2 className="font-editorial text-2xl font-bold text-[#2A0E22]">
              Opiniones de alumnas ({resenasCurso.length})
            </h2>

            {inscrita && perfil && (
              <form onSubmit={publicarResena} className="p-4 rounded-2xl bg-[#FAF6F3] border border-[#EFE2DA] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#2A0E22]">Deja tu calificación</span>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button key={n} type="button" onClick={() => setRatingNuevo(n)} className="cursor-pointer">
                        <Star className={`w-5 h-5 ${n <= ratingNuevo ? 'fill-[#DDA96E] text-[#DDA96E]' : 'text-[#D6C3CE]'}`} />
                      </button>
                    ))}
                  </div>
                </div>
                <textarea
                  className="input-yari min-h-[70px] text-sm"
                  value={comentarioNuevo}
                  onChange={(e) => setComentarioNuevo(e.target.value)}
                  placeholder="Cuéntale a otras estilistas qué te pareció este curso…"
                />
                <button type="submit" className="btn-plum px-4 py-2 rounded-xl text-xs cursor-pointer">
                  Publicar reseña
                </button>
              </form>
            )}

            {resenasCurso.length === 0 ? (
              <p className="text-sm text-[#8C6A7B]">Aún no hay reseñas para este curso. ¡Sé la primera en calificarlo!</p>
            ) : (
              <div className="space-y-3">
                {resenasCurso.map((r) => (
                  <div key={r.id} className="p-4 rounded-2xl border border-[#F2E7E0] bg-[#FFFDFC]">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-bold text-sm text-[#2A0E22]">{r.usuarioNombre}</span>
                      <span className="inline-flex items-center gap-0.5 text-[#DDA96E] text-xs font-bold">
                        {'★'.repeat(r.rating)} <span className="text-[#9E8090] font-normal ml-1">{fecha(r.creadoEn)}</span>
                      </span>
                    </div>
                    <p className="text-sm text-[#5B3B4D] leading-relaxed">{r.comentario}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Columna derecha de garantías */}
        <div className="lg:col-span-4 space-y-4">
          <div className="card-editorial p-5 space-y-3">
            <div className="flex items-center gap-2 font-bold text-sm text-[#2A0E22]">
              <Award className="w-5 h-5 text-[#C88E52]" /> Certificado Digital Incluido
            </div>
            <p className="text-xs text-[#6B4E5E] leading-relaxed">
              Al completar todas las lecciones en tu Aula Virtual desbloqueas automáticamente tu certificado oficial con código único verificable, listo para imprimir o compartir en Instagram.
            </p>
          </div>
          <div className="card-editorial p-5 space-y-3">
            <div className="flex items-center gap-2 font-bold text-sm text-[#2A0E22]">
              <ShieldCheck className="w-5 h-5 text-[#B84A6A]" /> Compra Protegida YariApp
            </div>
            <p className="text-xs text-[#6B4E5E] leading-relaxed">
              Paga fácilmente por Transferencia SPEI (CLABE), depósito en OXXO, Mercado Pago o PayPal en pesos mexicanos (MXN). ¿Dudas antes de inscribirte?
            </p>
            <a
              href={enlaceWhatsApp(config?.whatsapp || '525548219034', `Hola YariApp, tengo una duda sobre el curso "${curso.titulo}".`)}
              target="_blank"
              rel="noreferrer"
              className="block text-center py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold"
            >
              💬 Consultar por WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* MODAL DE PAGO / CHECKOUT */}
      {modalPago && (
        <div className="fixed inset-0 z-50 bg-[#170612]/70 backdrop-blur-sm flex items-center justify-center p-3 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-[#EFE2DA]">
            <div className="px-5 py-4 border-b border-[#EFE2DA] flex items-center justify-between">
              <div>
                <h3 className="font-editorial text-2xl font-bold text-[#2A0E22]">Inscripción al curso</h3>
                <p className="text-xs text-[#7D5C6E] line-clamp-1">{curso.titulo}</p>
              </div>
              <button type="button" onClick={() => setModalPago(false)} className="p-2 rounded-full hover:bg-[#F7EFEA] cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={enviarCompra} className="p-5 space-y-4">
              <div className="p-4 rounded-2xl bg-[#2A0E22] text-white flex items-center justify-between">
                <div>
                  <div className="text-xs text-[#DFC8D2]">Total a pagar</div>
                  <div className="text-2xl font-extrabold text-[#F5D9AE]">{mxn(curso.precioMxn)}</div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-[#DFC8D2]">Moneda</div>
                  <div className="text-sm font-bold">🇲🇽 Pesos Mexicanos</div>
                </div>
              </div>

              {curso.precioMxn > 0 && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-[#4A263A] mb-2">1. Elige tu método de pago</label>
                    <div className="grid grid-cols-2 gap-2">
                      {metodosDisponibles.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setMetodo(m.id)}
                          className={`p-2.5 rounded-xl text-xs font-bold border text-left cursor-pointer ${
                            metodo === m.id ? 'bg-[#2A0E22] text-[#F6DFBA] border-[#2A0E22]' : 'bg-[#FAF6F3] text-[#4A263A] border-[#EADAD0]'
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Datos bancarios México */}
                  <div className="p-4 rounded-2xl bg-[#FAF6F3] border border-[#EFE2DA] space-y-2 text-xs">
                    {metodo === 'spei' && (
                      <>
                        <div className="flex justify-between"><span className="text-[#7D5C6E]">Banco:</span><b>{pagoCfg.spei?.banco || 'BBVA México'}</b></div>
                        <div className="flex justify-between items-center">
                          <span className="text-[#7D5C6E]">CLABE Interbancaria:</span>
                          <button type="button" onClick={() => copiar(pagoCfg.spei?.clabe)} className="font-bold text-[#2A0E22] inline-flex items-center gap-1 cursor-pointer">
                            {pagoCfg.spei?.clabe} <Copy className="w-3 h-3 text-[#B84A6A]" />
                          </button>
                        </div>
                        <div className="flex justify-between"><span className="text-[#7D5C6E]">Beneficiario:</span><b>{pagoCfg.spei?.beneficiario}</b></div>
                        <div className="flex justify-between items-center">
                          <span className="text-[#7D5C6E]">Monto exacto:</span>
                          <button type="button" onClick={() => copiar(curso.precioMxn)} className="font-bold text-[#B84A6A] inline-flex items-center gap-1 cursor-pointer">
                            {mxn(curso.precioMxn)} <Copy className="w-3 h-3" />
                          </button>
                        </div>
                      </>
                    )}
                    {metodo === 'oxxo' && (
                      <>
                        <div className="flex justify-between"><span className="text-[#7D5C6E]">Cuenta / Banco:</span><b>{pagoCfg.oxxo?.banco || 'BBVA / Spin by OXXO'}</b></div>
                        <div className="flex justify-between items-center">
                          <span className="text-[#7D5C6E]">Número de tarjeta:</span>
                          <button type="button" onClick={() => copiar(pagoCfg.oxxo?.tarjeta)} className="font-bold text-[#2A0E22] inline-flex items-center gap-1 cursor-pointer">
                            {pagoCfg.oxxo?.tarjeta} <Copy className="w-3 h-3 text-[#B84A6A]" />
                          </button>
                        </div>
                        <div className="flex justify-between"><span className="text-[#7D5C6E]">Titular:</span><b>{pagoCfg.oxxo?.titular}</b></div>
                        <div className="text-[#7D5C6E]">{pagoCfg.oxxo?.nota}</div>
                      </>
                    )}
                    {metodo === 'mercadoPago' && (
                      <>
                        <div className="flex justify-between items-center">
                          <span className="text-[#7D5C6E]">Alias Mercado Pago:</span>
                          <button type="button" onClick={() => copiar(pagoCfg.mercadoPago?.alias)} className="font-bold text-[#2A0E22] inline-flex items-center gap-1 cursor-pointer">
                            {pagoCfg.mercadoPago?.alias} <Copy className="w-3 h-3 text-[#B84A6A]" />
                          </button>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-[#7D5C6E]">CLABE STP:</span>
                          <button type="button" onClick={() => copiar(pagoCfg.mercadoPago?.clabe)} className="font-bold text-[#2A0E22] inline-flex items-center gap-1 cursor-pointer">
                            {pagoCfg.mercadoPago?.clabe} <Copy className="w-3 h-3 text-[#B84A6A]" />
                          </button>
                        </div>
                        <div className="flex justify-between"><span className="text-[#7D5C6E]">Titular:</span><b>{pagoCfg.mercadoPago?.titular}</b></div>
                      </>
                    )}
                    {metodo === 'paypal' && (
                      <>
                        <div className="flex justify-between items-center">
                          <span className="text-[#7D5C6E]">Correo PayPal:</span>
                          <button type="button" onClick={() => copiar(pagoCfg.paypal?.correo)} className="font-bold text-[#2A0E22] inline-flex items-center gap-1 cursor-pointer">
                            {pagoCfg.paypal?.correo} <Copy className="w-3 h-3 text-[#B84A6A]" />
                          </button>
                        </div>
                        <div className="text-[#7D5C6E]">{pagoCfg.paypal?.nota}</div>
                      </>
                    )}
                    {metodo === 'efectivo' && (
                      <div className="text-[#5B3B4D]">{pagoCfg.efectivo?.nota || 'Coordina la entrega presencial en estudio.'}</div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-[#4A263A] mb-1">Clave de rastreo / folio *</label>
                      <input className="input-yari" value={refPago} onChange={(e) => setRefPago(e.target.value)} placeholder="Ej. SPEI-8492014 o folio OXXO" required />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#4A263A] mb-1">Titular que pagó</label>
                      <input className="input-yari" value={titular} onChange={(e) => setTitular(e.target.value)} placeholder={perfil?.nombre || 'Tu nombre'} />
                    </div>
                  </div>

                  <div>
                    <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-dashed border-[#D6B8A8] bg-[#FAF6F3] text-xs font-bold text-[#4A263A] cursor-pointer hover:bg-[#F5E9E2]">
                      <Upload className="w-4 h-4 text-[#B84A6A]" />
                      {comprobante ? '✓ Comprobante cargado (cambiar)' : 'Adjuntar captura o foto del ticket (opcional)'}
                      <input type="file" accept="image/*" hidden onChange={subirCapture} />
                    </label>
                    {comprobante && <img src={comprobante} alt="Comprobante" className="mt-2 h-28 rounded-xl border object-contain" />}
                  </div>
                </>
              )}

              <button type="submit" disabled={enviando} className="btn-gold w-full py-3.5 rounded-2xl text-sm cursor-pointer">
                {enviando ? 'Registrando…' : curso.precioMxn > 0 ? 'Confirmar pago y solicitar acceso' : 'Activar acceso gratis ahora'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL VISTA PREVIA VIDEO */}
      {videoPreview && (
        <div className="fixed inset-0 z-50 bg-[#170612]/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl">
            <div className="px-5 py-3.5 border-b border-[#EFE2DA] flex items-center justify-between">
              <div className="font-bold text-sm text-[#2A0E22]">{videoPreview.titulo}</div>
              <button type="button" onClick={() => setVideoPreview(null)} className="p-1.5 rounded-full hover:bg-[#F7EFEA] cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="aspect-video bg-black">
              <iframe
                src={embedVideoUrl(videoPreview.url)}
                title={videoPreview.titulo}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            {videoPreview.contenido && (
              <div className="p-4 text-sm text-[#553848]">{videoPreview.contenido}</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
