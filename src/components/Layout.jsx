import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  Search, Compass, Scissors, GraduationCap, ShieldCheck,
  LogOut, User, RefreshCw, Download
} from 'lucide-react';
import { useApp } from '../lib/store.jsx';
import { esApp } from '../lib/native.js';

export function Marca({ claro = false, compact = false }) {
  return (
    <span className="inline-flex items-center gap-2 select-none shrink-0">
      <img src="/logo.svg" alt="YariApp" className={`${compact ? 'w-7 h-7' : 'w-8 h-8'} rounded-lg shrink-0`} />
      <span className="flex flex-col leading-none">
        <span className={`font-editorial font-semibold tracking-[0.02em] ${compact ? 'text-xl' : 'text-[1.35rem] sm:text-[1.45rem]'} ${claro ? 'text-[#FAF8F6]' : 'text-[#1A1416]'}`}>
          YariApp
        </span>
        {!compact && (
          <span className={`hidden sm:block text-[9px] font-medium uppercase tracking-[0.22em] mt-0.5 ${claro ? 'text-[#CBBFB8]' : 'text-[#877B7F]'}`}>
            Beauty Academy
          </span>
        )}
      </span>
    </span>
  );
}

export default function Layout({ children }) {
  const {
    perfil, enDemo, config, cursos, compras, retiros,
    toastMsg, activarDemo, reiniciarDemo, salirDemo, cerrarSesion
  } = useApp();
  const nav = useNavigate();
  const loc = useLocation();
  const modoApp = esApp();

  // En pantalla de autenticación dentro de la APK, no renderizar barra ni footer (experiencia app nativa limpia)
  const ocultarChrome = modoApp && !perfil && ['/entrar', '/registro', '/'].includes(loc.pathname);

  const pendientesAdmin =
    cursos.filter((c) => c.estado === 'en_revision').length +
    compras.filter((p) => p.estado === 'pendiente').length +
    retiros.filter((r) => r.estado === 'pendiente').length;

  const rutaPanel = perfil?.rol === 'admin' ? '/admin' : perfil?.rol === 'estilista' ? '/estilista' : '/mi-cuenta';
  const labelPanel = perfil?.rol === 'admin' ? 'Admin' : perfil?.rol === 'estilista' ? 'Estudio' : 'Mis cursos';
  const IconoPanel = perfil?.rol === 'admin' ? ShieldCheck : perfil?.rol === 'estilista' ? Scissors : GraduationCap;

  const navLinkCls = ({ isActive }) =>
    `text-[13px] font-medium transition-colors ${
      isActive ? 'text-[#1A1416] font-semibold' : 'text-[#6F6568] hover:text-[#1A1416]'
    }`;

  // 4 pestañas uniformes y distintas (solo 1 activa a la vez, 25% cada una)
  const tabQuery = new URLSearchParams(loc.search).get('tab');
  const tabsInferiores = perfil
    ? perfil.rol === 'admin'
      ? [
          { to: '/catalogo', icon: Compass, label: 'Explorar', activo: loc.pathname.startsWith('/catalogo') },
          { to: '/estilistas', icon: Scissors, label: 'Estilistas', activo: loc.pathname.startsWith('/estilistas') },
          { to: '/admin', icon: ShieldCheck, label: 'Admin', badge: pendientesAdmin, activo: loc.pathname === '/admin' && tabQuery !== 'ajustes' },
          { to: '/admin?tab=ajustes', icon: User, label: 'Ajustes', activo: loc.pathname === '/admin' && tabQuery === 'ajustes' }
        ]
      : perfil.rol === 'estilista'
        ? [
            { to: '/catalogo', icon: Compass, label: 'Explorar', activo: loc.pathname.startsWith('/catalogo') },
            { to: '/estilistas', icon: Scissors, label: 'Estilistas', activo: loc.pathname.startsWith('/estilistas') },
            { to: '/estilista', icon: Scissors, label: 'Estudio', activo: loc.pathname === '/estilista' && tabQuery !== 'perfil' },
            { to: '/estilista?tab=perfil', icon: User, label: 'Perfil', activo: loc.pathname === '/estilista' && tabQuery === 'perfil' }
          ]
        : [
            { to: '/catalogo', icon: Compass, label: 'Explorar', activo: loc.pathname.startsWith('/catalogo') },
            { to: '/estilistas', icon: Scissors, label: 'Estilistas', activo: loc.pathname.startsWith('/estilistas') },
            { to: '/mi-cuenta', icon: GraduationCap, label: 'Mis cursos', activo: loc.pathname === '/mi-cuenta' && tabQuery !== 'perfil' },
            { to: '/mi-cuenta?tab=perfil', icon: User, label: 'Perfil', activo: loc.pathname === '/mi-cuenta' && tabQuery === 'perfil' }
          ]
    : [
        { to: '/', icon: Compass, label: 'Inicio', activo: loc.pathname === '/' },
        { to: '/catalogo', icon: Search, label: 'Cursos', activo: loc.pathname.startsWith('/catalogo') },
        { to: '/estilistas', icon: Scissors, label: 'Estilistas', activo: loc.pathname.startsWith('/estilistas') },
        { to: '/entrar', icon: User, label: 'Entrar', activo: loc.pathname === '/entrar' || loc.pathname === '/registro' }
      ];

  if (ocultarChrome) {
    return (
      <div className="min-h-screen bg-[#FAF8F6] flex flex-col">
        <main className="flex-1 flex flex-col">{children}</main>
        {toastMsg && <Toast toastMsg={toastMsg} />}
      </div>
    );
  }

  return (
    <div className={`min-h-screen flex flex-col bg-[#FAF8F6] ${modoApp ? 'app-pb' : 'safe-pb'}`}>
      {/* Barra discreta solo cuando el usuario activó el Modo Demo */}
      {enDemo && (
        <div className="no-print bg-[#1A1416] text-[#F5EFEA] text-[11px] px-4 py-2 border-b border-white/10">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <span className="font-medium tracking-wide text-[#D7CBC5]">
              Modo Demo interactivo
            </span>
            <div className="flex items-center gap-1.5">
              {[
                ['admin', 'Admin', '/admin'],
                ['estilista', 'Estilista', '/estilista'],
                ['usuario', 'Alumna', '/mi-cuenta']
              ].map(([rol, label, to]) => (
                <button
                  key={rol}
                  type="button"
                  onClick={() => { activarDemo(rol); nav(to); }}
                  className={`px-2.5 py-1 rounded-md font-semibold transition cursor-pointer ${
                    perfil?.rol === rol ? 'bg-[#FAF8F6] text-[#1A1416]' : 'bg-white/10 text-[#E5DBD6] hover:bg-white/20'
                  }`}
                >
                  {label}
                </button>
              ))}
              <button type="button" onClick={reiniciarDemo} title="Reiniciar demo" className="p-1 rounded-md bg-white/10 hover:bg-white/20 cursor-pointer">
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
              <button type="button" onClick={() => { salirDemo(); nav(modoApp ? '/entrar' : '/'); }} className="px-2.5 py-1 rounded-md bg-[#B87B68] text-white font-semibold cursor-pointer">
                Salir
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header minimalista y uniforme (sin saturación ni recortes en móvil 320px–360px) */}
      <header className="no-print sticky top-0 z-40 bg-[#FAF8F6]/95 backdrop-blur-md border-b border-[#EAE2DC]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 md:h-16 flex items-center justify-between gap-2">
          <Link to={modoApp && perfil ? rutaPanel : '/'} className="shrink-0">
            <Marca compact={modoApp} />
          </Link>

          {/* Navegación limpia de escritorio (oculta en APK) */}
          {!modoApp && (
            <nav className="hidden md:flex items-center gap-7">
              <NavLink to="/catalogo" className={navLinkCls}>Cursos</NavLink>
              <NavLink to="/estilistas" className={navLinkCls}>Estilistas</NavLink>
              <NavLink to="/instalar" className={navLinkCls}>App móvil</NavLink>
              {perfil && (
                <NavLink to={rutaPanel} className={navLinkCls}>
                  <span className="inline-flex items-center gap-1.5">
                    {labelPanel}
                    {perfil.rol === 'admin' && pendientesAdmin > 0 && (
                      <span className="w-5 h-5 rounded-full bg-[#B87B68] text-white text-[10px] font-bold inline-grid place-items-center">
                        {pendientesAdmin}
                      </span>
                    )}
                  </span>
                </NavLink>
              )}
            </nav>
          )}

          {/* Acciones derechas limpias (máximo 2 elementos) */}
          <div className="flex items-center gap-2 shrink-0">
            {perfil ? (
              <>
                <Link
                  to={rutaPanel}
                  className="inline-flex items-center gap-2 p-1 sm:pl-1.5 sm:pr-3 rounded-full bg-white border border-[#E5DCD5] hover:border-[#CBBDB4] text-xs font-semibold text-[#1A1416] transition"
                >
                  <span className="w-6 h-6 rounded-full bg-[#1A1416] text-[#FAF8F6] grid place-items-center text-[11px] font-semibold uppercase">
                    {(perfil.nombre || 'Y').slice(0, 1)}
                  </span>
                  <span className="hidden sm:inline max-w-[110px] truncate">{perfil.nombre?.split(' ')[0]}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => { cerrarSesion(); nav(modoApp ? '/entrar' : '/'); }}
                  title="Cerrar sesión"
                  className="p-2 rounded-full text-[#6F6568] hover:bg-[#EFE7E1] hover:text-[#1A1416] cursor-pointer transition"
                >
                  <LogOut className="w-4 h-4" strokeWidth={1.7} />
                </button>
              </>
            ) : (
              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <Link to="/entrar" className="px-2.5 sm:px-3.5 py-2 text-xs sm:text-[13px] font-semibold text-[#1A1416] hover:text-[#B87B68] whitespace-nowrap transition">
                  Entrar
                </Link>
                <Link to="/registro" className="btn-primary px-3.5 sm:px-4 py-2 rounded-full text-xs sm:text-[13px] whitespace-nowrap">
                  Crear cuenta
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Contenido */}
      <main className="flex-1 w-full overflow-x-hidden">{children}</main>

      {/* Footer solo en Web (nunca dentro de la APK nativa) */}
      {!modoApp && (
        <footer className="no-print bg-[#1A1416] text-[#C9BFC2] mt-20">
          <div className="max-w-7xl mx-auto px-6 py-14 grid grid-cols-1 md:grid-cols-12 gap-10">
            <div className="md:col-span-5 space-y-4">
              <Marca claro />
              <p className="text-sm text-[#A99EA2] max-w-sm leading-relaxed">
                Plataforma mexicana de formación profesional en belleza. Cursos curados y certificados en uñas, pestañas, cejas, colorimetría, maquillaje y estética.
              </p>
              <div className="text-xs text-[#C68B77] font-medium tracking-wide">
                México · MXN · SPEI · OXXO · Mercado Pago · PayPal
              </div>
            </div>
            <div className="md:col-span-2 space-y-2.5 text-sm">
              <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8D8185] mb-3">Academia</div>
              <Link to="/catalogo" className="block hover:text-white transition">Catálogo</Link>
              <Link to="/estilistas" className="block hover:text-white transition">Estilistas</Link>
              <Link to="/registro?rol=estilista" className="block hover:text-white transition">Enseñar cursos</Link>
            </div>
            <div className="md:col-span-2 space-y-2.5 text-sm">
              <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8D8185] mb-3">Aplicación</div>
              <Link to="/instalar" className="inline-flex items-center gap-1.5 hover:text-white transition">
                <Download className="w-3.5 h-3.5" /> App móvil
              </Link>
              <a href={`https://wa.me/${String(config?.whatsapp || '525548219034').replace(/\D/g, '')}`} target="_blank" rel="noreferrer" className="block hover:text-white transition">
                Soporte WhatsApp
              </a>
            </div>
            <div className="md:col-span-3 space-y-2.5 text-sm">
              <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8D8185] mb-3">Vista previa interactiva</div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => { activarDemo('admin'); nav('/admin'); }} className="px-3 py-1.5 rounded-lg bg-white/8 hover:bg-white/15 text-xs text-white cursor-pointer transition">Demo Admin</button>
                <button type="button" onClick={() => { activarDemo('estilista'); nav('/estilista'); }} className="px-3 py-1.5 rounded-lg bg-white/8 hover:bg-white/15 text-xs text-white cursor-pointer transition">Demo Estilista</button>
                <button type="button" onClick={() => { activarDemo('usuario'); nav('/mi-cuenta'); }} className="px-3 py-1.5 rounded-lg bg-white/8 hover:bg-white/15 text-xs text-white cursor-pointer transition">Demo Alumna</button>
              </div>
            </div>
          </div>
          <div className="border-t border-white/10 py-5 text-center text-xs text-[#7D7276]">
            © {new Date().getFullYear()} YariApp México · Todos los derechos reservados
          </div>
        </footer>
      )}

      {/* Barra inferior uniforme fija (4 columnas iguales, CERO desplazamiento lateral, solo 1 activa) */}
      <nav className={`no-print ${modoApp ? 'grid' : 'grid md:hidden'} fixed bottom-0 inset-x-0 z-40 grid-cols-4 bg-white/95 backdrop-blur-md border-t border-[#EAE2DC] h-16 pb-[env(safe-area-inset-bottom,0px)]`}>
        {tabsInferiores.map(({ to, icon: Icon, label, badge, activo }) => {
          return (
            <Link
              key={label}
              to={to}
              className={`relative flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition ${
                activo ? 'text-[#1A1416] font-semibold' : 'text-[#8C8084]'
              }`}
            >
              {activo && <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-[#1A1416]" />}
              <span className="relative">
                <Icon className="w-5 h-5" strokeWidth={activo ? 2 : 1.6} />
                {badge > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[#B87B68] text-white text-[9px] font-bold grid place-items-center">
                    {badge}
                  </span>
                )}
              </span>
              <span className="truncate max-w-full px-1">{label}</span>
            </Link>
          );
        })}
      </nav>

      {toastMsg && <Toast toastMsg={toastMsg} />}
    </div>
  );
}

function Toast({ toastMsg }) {
  return (
    <div className="no-print fixed bottom-20 md:bottom-6 right-4 left-4 md:left-auto z-50 flex justify-center md:justify-end pointer-events-none">
      <div className={`px-4 py-3 rounded-xl shadow-lg text-xs sm:text-sm font-medium border max-w-sm ${
        toastMsg.tipo === 'warn'
          ? 'bg-[#FFF8EC] text-[#7A4B10] border-[#E8CFA1]'
          : 'bg-[#1A1416] text-[#FAF8F6] border-white/10'
      }`}>
        {toastMsg.texto}
      </div>
    </div>
  );
}
