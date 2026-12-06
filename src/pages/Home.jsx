import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sparkles, Search, ArrowRight, BadgeCheck, Award, ShieldCheck,
  Smartphone, Scissors, Star, PlayCircle, Users
} from 'lucide-react';
import { useApp } from '../lib/store.jsx';
import CursoCard from '../components/CursoCard.jsx';

export default function Home() {
  const { categorias, cursos, estilistas, activarDemo, perfil } = useApp();
  const [busqueda, setBusqueda] = useState('');
  const [catActiva, setCatActiva] = useState('todas');
  const nav = useNavigate();

  const aprobados = cursos.filter((c) => c.estado === 'aprobado');
  const filtrados = aprobados.filter((c) => catActiva === 'todas' || c.categoriaId === catActiva);
  const destacados = aprobados.filter((c) => c.destacado);
  const mostrar = (catActiva === 'todas' && destacados.length >= 4 ? destacados : filtrados).slice(0, 6);

  function buscar(e) {
    e.preventDefault();
    nav(`/catalogo${busqueda.trim() ? '?q=' + encodeURIComponent(busqueda.trim()) : ''}`);
  }

  return (
    <div>
      {/* HERO EDITORIAL LUXURY */}
      <section className="bg-luxury text-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 py-12 md:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6 relative z-10">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-[#E5B982]/35 text-xs font-semibold text-[#F6DFBA] backdrop-blur-sm">
              <Sparkles className="w-3.5 h-3.5 text-[#E5B982]" />
              <span>Marketplace de cursos creado para estilistas y amantes de la belleza</span>
            </div>

            <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[3.65rem] font-bold leading-[1.06] tracking-tight">
              Domina el arte de la <span className="text-gold-gradient italic">belleza</span> o vende tus propios cursos
            </h1>

            <p className="text-sm sm:text-base text-[#E2CDD6] max-w-xl leading-relaxed">
              Uñas, manicure ruso, pedicure spa, pestañas, cejas, balayage, colorimetría, keratina, maquillaje bridal y estética. Aprende con estilistas verificadas y recibe tu certificado digital.
            </p>

            {/* Buscador principal */}
            <form onSubmit={buscar} className="flex flex-col sm:flex-row gap-2 max-w-xl">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#A48495] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  placeholder="Busca manicure ruso, pestañas, pedicure, balayage…"
                  className="w-full pl-10 pr-4 py-3.5 rounded-2xl bg-white text-[#24131E] placeholder-[#8C6A7B] text-sm font-medium outline-none shadow-lg"
                />
              </div>
              <button type="submit" className="btn-gold px-6 py-3.5 rounded-2xl text-sm inline-flex items-center justify-center gap-2 cursor-pointer shrink-0">
                Explorar cursos <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Accesos rápidos a roles demo o registro */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {!perfil ? (
                <>
                  <span className="text-xs text-[#D4BAC6] font-medium">Prueba interactiva inmediata:</span>
                  <button type="button" onClick={() => { activarDemo('admin'); nav('/admin'); }} className="px-3 py-1.5 rounded-full bg-white/12 hover:bg-white/20 border border-[#E5B982]/35 text-xs font-bold text-[#F9E3C2] cursor-pointer transition">
                    👑 Ver Panel Admin
                  </button>
                  <button type="button" onClick={() => { activarDemo('estilista'); nav('/estilista'); }} className="px-3 py-1.5 rounded-full bg-white/12 hover:bg-white/20 border border-white/20 text-xs font-bold text-white cursor-pointer transition">
                    💅 Ver Panel Estilista
                  </button>
                  <button type="button" onClick={() => { activarDemo('usuario'); nav('/mi-cuenta'); }} className="px-3 py-1.5 rounded-full bg-white/12 hover:bg-white/20 border border-white/20 text-xs font-bold text-white cursor-pointer transition">
                    🎓 Ver Aula Alumna
                  </button>
                </>
              ) : (
                <Link to="/catalogo" className="inline-flex items-center gap-2 text-xs font-bold text-[#F6DFBA] hover:underline">
                  Explorar todo el catálogo de cursos <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              )}
            </div>

            {/* KPIs */}
            <div className="grid grid-cols-3 gap-4 pt-3 max-w-md border-t border-white/15">
              <div>
                <div className="font-editorial text-2xl sm:text-3xl font-bold text-[#F5D9AE]">{aprobados.length}+</div>
                <div className="text-[11px] text-[#CFB6C3]">Cursos aprobados</div>
              </div>
              <div>
                <div className="font-editorial text-2xl sm:text-3xl font-bold text-[#F5D9AE]">{estilistas.length}+</div>
                <div className="text-[11px] text-[#CFB6C3]">Estilistas maestras</div>
              </div>
              <div>
                <div className="font-editorial text-2xl sm:text-3xl font-bold text-[#F5D9AE]">100%</div>
                <div className="text-[11px] text-[#CFB6C3]">Calidad revisada</div>
              </div>
            </div>
          </div>

          {/* Imagen editorial + tarjeta flotante */}
          <div className="lg:col-span-5 relative">
            <div className="relative rounded-[2rem] overflow-hidden border border-[#E5B982]/35 shadow-2xl aspect-[4/3] lg:aspect-[4/4.3]">
              <img src="/img/hero-salon.jpg" alt="YariApp Beauty Studio" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1E0817]/80 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-md text-[#24131E] rounded-2xl p-4 shadow-xl border border-[#EFE2DA]">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <img src="/logo.svg" alt="YariApp" className="w-10 h-10 rounded-xl" />
                    <div>
                      <div className="text-xs font-bold text-[#B84A6A] uppercase tracking-wider">Calidad Certificada</div>
                      <div className="text-sm font-extrabold text-[#2A0E22]">Todos los cursos pasan revisión</div>
                    </div>
                  </div>
                  <Award className="w-6 h-6 text-[#C88E52] shrink-0" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORÍAS DE BELLEZA */}
      <section className="max-w-7xl mx-auto px-4 py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#B84A6A]">Especialidades</span>
            <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#2A0E22] mt-1">
              Todo el universo de la belleza en un solo lugar
            </h2>
          </div>
          <Link to="/catalogo" className="text-sm font-bold text-[#2A0E22] hover:text-[#B84A6A] inline-flex items-center gap-1">
            Ver catálogo completo <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categorias.filter((c) => c.activa !== false).map((cat) => {
            const count = aprobados.filter((c) => c.categoriaId === cat.id).length;
            return (
              <Link
                key={cat.id}
                to={`/catalogo?cat=${cat.id}`}
                className="group relative rounded-2xl overflow-hidden border border-[#EFE2DA] bg-white hover:shadow-xl transition flex items-stretch min-h-[126px]"
              >
                <div className="w-28 sm:w-32 shrink-0 relative overflow-hidden bg-[#2A0E22]">
                  <img src={cat.imagen || '/img/hero-salon.jpg'} alt={cat.nombre} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                  <span className="absolute top-2 left-2 w-8 h-8 rounded-full bg-white/90 grid place-items-center text-base shadow">
                    {cat.icono}
                  </span>
                </div>
                <div className="p-4 flex flex-col justify-between flex-1 min-w-0">
                  <div>
                    <h3 className="font-editorial text-xl font-bold text-[#2A0E22] group-hover:text-[#B84A6A] transition leading-tight">
                      {cat.nombre}
                    </h3>
                    <p className="text-xs text-[#6B4E5E] mt-1 line-clamp-2">{cat.descripcion}</p>
                  </div>
                  <div className="text-[11px] font-bold text-[#B84A6A] mt-2">
                    {count} {count === 1 ? 'curso disponible' : 'cursos disponibles'} →
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* CURSOS DESTACADOS */}
      <section className="bg-[#F7EFEA]/70 border-y border-[#EFE2DA] py-14">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#B84A6A]">Formación destacada</span>
              <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#2A0E22] mt-1">
                Cursos más buscados por estilistas
              </h2>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setCatActiva('todas')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer transition ${
                  catActiva === 'todas' ? 'bg-[#2A0E22] text-[#F6DFBA]' : 'bg-white text-[#5B3B4D] border border-[#E7D6CC]'
                }`}
              >
                Todos
              </button>
              {categorias.filter((c) => c.activa !== false).slice(0, 5).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCatActiva(c.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer transition ${
                    catActiva === c.id ? 'bg-[#2A0E22] text-[#F6DFBA]' : 'bg-white text-[#5B3B4D] border border-[#E7D6CC]'
                  }`}
                >
                  {c.icono} {c.nombre.split(',')[0].split('&')[0].trim()}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {mostrar.map((curso) => <CursoCard key={curso.id} curso={curso} />)}
          </div>

          <div className="text-center mt-10">
            <Link to="/catalogo" className="btn-plum px-7 py-3.5 rounded-full text-sm inline-flex items-center gap-2">
              Ver los {aprobados.length} cursos disponibles <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ESTILISTAS VERIFICADAS */}
      <section className="max-w-7xl mx-auto px-4 py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#B84A6A]">Instructoras</span>
            <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#2A0E22] mt-1">
              Aprende de estilistas reales y verificadas
            </h2>
          </div>
          <Link to="/estilistas" className="text-sm font-bold text-[#2A0E22] hover:text-[#B84A6A] inline-flex items-center gap-1">
            Ver directorio completo <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {estilistas.slice(0, 4).map((est) => {
            const susCursos = aprobados.filter((c) => c.estilistaId === est.id).length;
            return (
              <Link key={est.id} to={`/estilistas?id=${est.id}`} className="card-editorial p-5 hover:shadow-lg transition text-center flex flex-col items-center">
                <div className="relative mb-3">
                  <img
                    src={est.foto || '/img/cat-unas.jpg'}
                    alt={est.nombre}
                    className="w-20 h-20 rounded-full object-cover border-2 border-[#DDA96E] shadow"
                  />
                  {est.verificado && (
                    <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-[#B84A6A] text-white grid place-items-center border-2 border-white">
                      <BadgeCheck className="w-3.5 h-3.5" />
                    </span>
                  )}
                </div>
                <h3 className="font-editorial text-xl font-bold text-[#2A0E22]">{est.nombre}</h3>
                <div className="text-xs font-bold text-[#B84A6A] mt-0.5">{est.especialidad || est.estudio}</div>
                <p className="text-xs text-[#7D5C6E] mt-2 line-clamp-2">{est.bio}</p>
                <div className="mt-auto pt-3 text-[11px] font-bold text-[#2A0E22]">
                  {est.ciudad} · {susCursos} {susCursos === 1 ? 'curso' : 'cursos'}
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* CTA PARA ESTILISTAS + APP MÓVIL */}
      <section className="max-w-7xl mx-auto px-4 pb-8">
        <div className="bg-luxury rounded-[2rem] p-8 md:p-12 text-white grid grid-cols-1 lg:grid-cols-12 gap-8 items-center border border-[#DDA96E]/30 shadow-2xl">
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E5B982]/20 text-[#F6DFBA] text-xs font-bold">
              <Scissors className="w-3.5 h-3.5" /> Para estilistas, manicuristas, lashistas y maquilladoras
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl font-bold leading-tight">
              Convierte tu técnica en ingresos mensuales vendiendo tus cursos en YariApp
            </h2>
            <p className="text-sm text-[#DFC8D2] leading-relaxed">
              Regístrate gratis como estilista, sube tus clases grabadas o talleres en vivo, fija tus propios precios en pesos mexicanos (MXN) y recibe alumnas de toda la República Mexicana. Nuestro equipo revisa y aprueba cada curso para mantener un catálogo de lujo.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link to="/registro?rol=estilista" className="btn-gold px-6 py-3 rounded-2xl text-sm inline-flex items-center gap-2">
                Quiero vender mis cursos <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/instalar" className="px-5 py-3 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-sm font-bold inline-flex items-center gap-2 transition">
                <Smartphone className="w-4 h-4 text-[#E5B982]" /> Instalar App en mi teléfono
              </Link>
            </div>
          </div>
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              [ShieldCheck, 'Revisión garantizada', 'Cada curso es validado por administración antes de publicarse.'],
              [PlayCircle, 'Aula virtual propia', 'Tus alumnas ven videos, llevan progreso y descargan certificado.'],
              [Users, 'Pagos fáciles MX', 'Soporte Transferencia SPEI, OXXO, Mercado Pago y PayPal en MXN.'],
              [Star, 'Tu marca personal', 'Perfil verificado con tu estudio, Instagram y reseñas reales.']
            ].map(([Icon, titulo, desc]) => (
              <div key={titulo} className="p-4 rounded-2xl bg-white/8 border border-white/12 backdrop-blur-sm">
                <Icon className="w-5 h-5 text-[#E8BE87] mb-2" />
                <div className="text-sm font-bold text-white">{titulo}</div>
                <div className="text-xs text-[#D6BDC9] mt-1 leading-relaxed">{desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
