import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BadgeCheck, ShieldCheck, Award, Smartphone, PlayCircle } from 'lucide-react';
import { useApp } from '../lib/store.jsx';
import CursoCard from '../components/CursoCard.jsx';

export default function Home() {
  const { categorias, cursos, estilistas } = useApp();
  const [catActiva, setCatActiva] = useState('todas');

  const aprobados = cursos.filter((c) => c.estado === 'aprobado');
  const filtrados = aprobados.filter((c) => catActiva === 'todas' || c.categoriaId === catActiva);
  const mostrar = (catActiva === 'todas' ? aprobados : filtrados).slice(0, 6);

  return (
    <div>
      {/* HERO EDITORIAL ASIMÉTRICO (Limpio, luminoso, sin saturación) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-16 md:pt-16 md:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B87B68]">
              Academia & Marketplace · México
            </div>

            <h1 className="font-editorial text-[2.85rem] sm:text-6xl lg:text-[4.15rem] font-medium text-[#1A1416] leading-[1.03] tracking-[-0.015em]">
              El arte de la <em className="italic font-normal text-[#B87B68]">belleza</em>, enseñado por quienes lo dominan.
            </h1>

            <p className="text-sm sm:text-base text-[#665C60] max-w-lg leading-relaxed">
              Cursos profesionales de manicure ruso, pedicure clínico, pestañas, cejas, balayage, maquillaje bridal y estética. Aprende a tu ritmo o vende tus propios programas en todo México.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link to="/catalogo" className="btn-primary px-7 py-3.5 rounded-full text-sm inline-flex items-center gap-2">
                Explorar cursos <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/registro?rol=estilista" className="btn-outline px-6 py-3.5 rounded-full text-sm">
                Enseñar en YariApp
              </Link>
            </div>

            <div className="pt-6 border-t border-[#EAE2DC] grid grid-cols-3 gap-6 max-w-md">
              <div>
                <div className="font-editorial text-3xl font-semibold text-[#1A1416]">{aprobados.length}+</div>
                <div className="text-xs text-[#7D7175] mt-0.5">Cursos curados</div>
              </div>
              <div>
                <div className="font-editorial text-3xl font-semibold text-[#1A1416]">{estilistas.length}</div>
                <div className="text-xs text-[#7D7175] mt-0.5">Estilistas maestras</div>
              </div>
              <div>
                <div className="font-editorial text-3xl font-semibold text-[#1A1416]">MXN</div>
                <div className="text-xs text-[#7D7175] mt-0.5">SPEI, OXXO y MP</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative rounded-[2rem] overflow-hidden bg-[#EFE7E1] aspect-[4/3] lg:aspect-[5/5.2]">
              <img src="/img/hero-salon.jpg" alt="Estudio YariApp" className="w-full h-full object-cover" />
            </div>
            <div className="flex items-center justify-between text-xs text-[#7D7175] mt-3 px-1">
              <span>Cada curso es revisado antes de publicarse</span>
              <span>Certificado digital incluido</span>
            </div>
          </div>
        </div>
      </section>

      {/* ESPECIALIDADES EN FORMATO EDITORIAL LIMPIO */}
      <section className="border-y border-[#EAE2DC] bg-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B87B68]">Especialidades</div>
              <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-[#1A1416] mt-1">
                Áreas de formación
              </h2>
            </div>
            <Link to="/catalogo" className="text-xs font-semibold text-[#1A1416] hover:text-[#B87B68] transition">
              Ver todas →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {categorias.filter((c) => c.activa !== false).map((cat) => {
              const n = aprobados.filter((c) => c.categoriaId === cat.id).length;
              return (
                <Link
                  key={cat.id}
                  to={`/catalogo?cat=${cat.id}`}
                  className="group flex items-center gap-4 p-3.5 rounded-2xl border border-[#EFE7E1] hover:border-[#D4C3B8] hover:bg-[#FAF8F6] transition"
                >
                  <img
                    src={cat.imagen || '/img/hero-salon.jpg'}
                    alt={cat.nombre}
                    loading="lazy"
                    className="w-16 h-16 rounded-xl object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <h3 className="font-editorial text-xl font-semibold text-[#1A1416] group-hover:text-[#B87B68] transition truncate">
                      {cat.nombre}
                    </h3>
                    <p className="text-xs text-[#7D7175] line-clamp-1 mt-0.5">{cat.descripcion}</p>
                    <div className="text-[11px] font-semibold text-[#9E877E] mt-1">
                      {n} {n === 1 ? 'programa' : 'programas'}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* GALERÍA DE CURSOS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 md:py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B87B68]">Catálogo curado</div>
            <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-[#1A1416] mt-1">
              Programas destacados
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setCatActiva('todas')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition ${
                catActiva === 'todas' ? 'bg-[#1A1416] text-white' : 'bg-white border border-[#E5DCD5] text-[#665C60] hover:border-[#C9B8AE]'
              }`}
            >
              Todos
            </button>
            {categorias.filter((c) => c.activa !== false).slice(0, 4).map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCatActiva(c.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition ${
                  catActiva === c.id ? 'bg-[#1A1416] text-white' : 'bg-white border border-[#E5DCD5] text-[#665C60] hover:border-[#C9B8AE]'
                }`}
              >
                {c.nombre.split(',')[0].split('&')[0].trim()}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {mostrar.map((curso) => <CursoCard key={curso.id} curso={curso} />)}
        </div>

        <div className="text-center mt-12">
          <Link to="/catalogo" className="btn-outline px-8 py-3.5 rounded-full text-sm inline-flex items-center gap-2">
            Explorar catálogo completo <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* DIRECTORIO DE ESTILISTAS */}
      <section className="bg-[#F4ECE7] border-y border-[#E8DDD6] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-end justify-between gap-4 mb-10">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B87B68]">Instructoras</div>
              <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-[#1A1416] mt-1">
                Estilistas verificadas en México
              </h2>
            </div>
            <Link to="/estilistas" className="text-xs font-semibold text-[#1A1416] hover:text-[#B87B68] transition">
              Ver directorio →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {estilistas.slice(0, 4).map((est) => (
              <Link
                key={est.id}
                to={`/estilistas?id=${est.id}`}
                className="bg-white rounded-2xl p-6 border border-[#E9DFD8] hover:border-[#CBB8AC] transition text-center flex flex-col items-center"
              >
                <img
                  src={est.foto || '/img/cat-unas.jpg'}
                  alt={est.nombre}
                  className="w-20 h-20 rounded-full object-cover mb-3.5"
                />
                <div className="inline-flex items-center gap-1">
                  <h3 className="font-editorial text-xl font-semibold text-[#1A1416]">{est.nombre}</h3>
                  {est.verificado && <BadgeCheck className="w-4 h-4 text-[#B87B68]" />}
                </div>
                <div className="text-xs font-medium text-[#B87B68] mt-0.5">{est.especialidad}</div>
                <div className="text-[11px] text-[#877B7F] mt-2">{est.ciudad}, {est.estado}</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* BANDA PARA ESTILISTAS + APP */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-16">
        <div className="bg-[#1A1416] text-[#FAF8F6] rounded-3xl p-8 sm:p-12 lg:p-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D8A795]">
              Para estilistas e instructoras
            </div>
            <h2 className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-medium leading-[1.08]">
              Publica tus cursos y llega a alumnas en todo México.
            </h2>
            <p className="text-sm text-[#BEB3B7] max-w-xl leading-relaxed">
              Sube tus clases grabadas o presenciales, asigna tus precios en pesos mexicanos y recibe tus pagos por transferencia SPEI o Mercado Pago. Nuestro equipo revisa cada curso para respaldar tu prestigio.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link to="/registro?rol=estilista" className="btn-accent px-6 py-3 rounded-full text-sm inline-flex items-center gap-2">
                Registrarme como estilista <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/instalar" className="px-6 py-3 rounded-full border border-white/20 hover:bg-white/10 text-sm font-medium inline-flex items-center gap-2 transition">
                <Smartphone className="w-4 h-4" /> Descargar App
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-1 gap-4 border-t lg:border-t-0 lg:border-l border-white/12 pt-6 lg:pt-0 lg:pl-10">
            {[
              [ShieldCheck, 'Curaduría y revisión', 'Cada curso es aprobado antes de publicarse en el marketplace.'],
              [PlayCircle, 'Aula virtual integrada', 'Tus alumnas siguen su progreso módulo a módulo desde el celular.'],
              [Award, 'Certificación digital', 'Diploma oficial con código verificable al finalizar cada programa.']
            ].map(([Icon, titulo, desc]) => (
              <div key={titulo} className="flex items-start gap-3.5">
                <Icon className="w-5 h-5 text-[#D8A795] shrink-0 mt-0.5" strokeWidth={1.6} />
                <div>
                  <div className="text-sm font-semibold text-white">{titulo}</div>
                  <div className="text-xs text-[#AAA0A4] mt-0.5 leading-relaxed">{desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
