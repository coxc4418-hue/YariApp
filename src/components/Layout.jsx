import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Sparkles, Search, BookOpen, Users, ShieldCheck, LogOut, Menu, X,
  Download, User, Scissors, GraduationCap, RefreshCw, Home
} from 'lucide-react';
import { useApp } from '../lib/store.jsx';

export function Marca({ claro = false, size = 'md' }) {
  const s = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-11 h-11' : 'w-9 h-9';
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <img src="/logo.svg" alt="YariApp" className={`${s} rounded-xl shadow-sm shrink-0`} />
      <span className="flex flex-col leading-none">
        <span className={`font-editorial font-bold tracking-tight ${size === 'lg' ? 'text-2xl' : 'text-xl'} ${claro ? 'text-gold-gradient' : 'text-[#2A0E22]'}`}>
          YariApp
        </span>
        <span className={`text-[10px] font-semibold uppercase tracking-[0.14em] mt-0.5 ${claro ? 'text-[#E5CBBF]/80' : 'text-[#8C6A7B]'}`}>
          Beauty Academy
        </span>
      </span>
    </span>
  );
}

export default function Layout({ children }) {
  const {
    perfil, enDemo, config, tasaActiva, cursos, compras, retiros,
    toastMsg, activarDemo, reiniciarDemo, salirDemo, cerrarSesion
  } = useApp();
  const [menuMovil, setMenuMovil] = useState(false);
  const nav = useNavigate();

  const pendientesAdmin =
    cursos.filter((c) => c.estado === 'en_revision').length +
    compras.filter((p) => p.estado === 'pendiente').length +
    retiros.filter((r) => r.estado === 'pendiente').length;

  const rutaPanel = perfil?.rol === 'admin' ? '/admin' : perfil?.rol === 'estilista' ? '/estilista' : '/mi-cuenta';
  const labelPanel = perfil?.rol === 'admin' ? 'Admin' : perfil?.rol === 'estilista' ? 'Mi Estudio' : 'Mis Cursos';

  const navClass = ({ isActive }) =>
    `text-sm font-semibold transition-colors px-3 py-1.5 rounded-full ${
      isActive ? 'bg-[#2A0E22] text-[#F9E3C2]' : 'text-[#4D3041] hover:bg-[#F4E7E0]'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-[#FCF9F7] safe-pb">
      {/* Banner superior promocional o de Modo Demo */}
      {enDemo ? (
        <div className="no-print bg-[#2A0E22] text-[#F8E7D2] text-xs px-3 py-2 border-b border-[#DDA96E]/25">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-[#E8BE87]" />
              <span>Modo Demo interactivo activo</span>
              <span className="hidden sm:inline text-[#D7BFC9] font-normal">· Cambia de rol en 1 clic para probar toda la app:</span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                ['admin', '👑 Admin', '/admin'],
                ['estilista', '💅 Estilista', '/estilista'],
                ['usuario', '🎓 Alumna', '/mi-cuenta']
              ].map(([rol, label, to]) => (
                <button
                  key={rol}
                  type="button"
                  onClick={() => { activarDemo(rol); nav(to); }}
                  className={`px-2.5 py-1 rounded-full font-bold transition cursor-pointer ${
                    perfil?.rol === rol
                      ? 'bg-[#E5B982] text-[#240B1C]'
                      : 'bg-white/10 text-[#F8E7D2] hover:bg-white/20'
                  }`}
                >
                  {label}
                </button>
              ))}
              <button
                type="button"
                onClick={reiniciarDemo}
                title="Restablecer datos demo"
                className="p-1 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => { salirDemo(); nav('/'); }}
                className="px-2 py-1 rounded-full bg-[#B84A6A]/80 hover:bg-[#B84A6A] text-white font-semibold cursor-pointer"
              >
                Salir Demo
              </button>
            </div>
          </div>
        </div>
      ) : (
        config?.bannerPromo && (
          <div className="no-print bg-[#2A0E22] text-[#F4D9B2] text-xs text-center px-3 py-1.5 font-medium tracking-wide">
            {config.bannerPromo}
          </div>
        )
      )}

      {/* Navbar principal */}
      <header className="no-print sticky top-0 z-40 bg-[#FCF9F7]/92 backdrop-blur-md border-b border-[#EFE2DA]">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <Link to="/" className="shrink-0"><Marca /></Link>

          <nav className="hidden md:flex items-center gap-1">
            <NavLink to="/catalogo" className={navClass}>Cursos</NavLink>
            <NavLink to="/estilistas" className={navClass}>Estilistas</NavLink>
            <NavLink to="/instalar" className={navClass}>Instalar App</NavLink>
            {perfil && (
              <NavLink to={rutaPanel} className={navClass}>
                <span className="inline-flex items-center gap-1.5">
                  {labelPanel}
                  {perfil.rol === 'admin' && pendientesAdmin > 0 && (
                    <span className="px-1.5 py-0.5 text-[10px] rounded-full bg-[#B84A6A] text-white font-bold">
                      {pendientesAdmin}
                    </span>
                  )}
                </span>
              </NavLink>
            )}
          </nav>

          <div className="flex items-center gap-2">
            <span className="hidden lg:inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-[#F7EFEA] text-[#5B204B] border border-[#EAD9CF]">
              BCV: Bs. {tasaActiva.toFixed(2)}
            </span>

            {perfil ? (
              <div className="flex items-center gap-2">
                <Link
                  to={rutaPanel}
                  className="inline-flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full bg-[#F7EFEA] hover:bg-[#EFE2DA] border border-[#E6D4C9] text-xs font-bold text-[#2A0E22] transition"
                >
                  <span className="w-6 h-6 rounded-full bg-[#2A0E22] text-[#E8BE87] grid place-items-center text-[11px] font-bold uppercase">
                    {(perfil.nombre || 'Y').slice(0, 1)}
                  </span>
                  <span className="hidden sm:inline max-w-[110px] truncate">{perfil.nombre?.split(' ')[0]}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => { cerrarSesion(); nav('/'); }}
                  title="Cerrar sesión"
                  className="p-2 rounded-full text-[#7A596A] hover:bg-[#F4E7E0] hover:text-[#2A0E22] cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => { activarDemo('admin'); nav('/admin'); }}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border border-[#D4A373] bg-[#FAF0E2] text-[#4A1C37] hover:bg-[#F5E3C8] cursor-pointer transition"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#B77E42]" /> Probar Demo
                </button>
                <Link to="/entrar" className="px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold text-[#2A0E22] hover:bg-[#F4E7E0] transition">
                  Entrar
                </Link>
                <Link to="/registro" className="btn-plum px-3.5 sm:px-4 py-2 rounded-full text-xs sm:text-sm">
                  Crear cuenta
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMenuMovil((v) => !v)}
              className="md:hidden p-2 rounded-xl text-[#2A0E22] hover:bg-[#F4E7E0]"
              aria-label="Menú"
            >
              {menuMovil ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Menú desplegable móvil */}
        {menuMovil && (
          <div className="md:hidden border-t border-[#EFE2DA] bg-white px-4 py-3 space-y-2 shadow-lg">
            <Link to="/catalogo" onClick={() => setMenuMovil(false)} className="block py-2 text-sm font-semibold text-[#2A0E22]">📚 Explorar cursos</Link>
            <Link to="/estilistas" onClick={() => setMenuMovil(false)} className="block py-2 text-sm font-semibold text-[#2A0E22]">💅 Directorio de estilistas</Link>
            <Link to="/instalar" onClick={() => setMenuMovil(false)} className="block py-2 text-sm font-semibold text-[#2A0E22]">📲 Instalar App en el teléfono</Link>
            {!perfil && (
              <div className="pt-2 border-t border-[#F0E3DB] flex flex-wrap gap-2">
                <button type="button" onClick={() => { activarDemo('admin'); setMenuMovil(false); nav('/admin'); }} className="px-3 py-1.5 rounded-full bg-[#2A0E22] text-[#E8BE87] text-xs font-bold">👑 Demo Admin</button>
                <button type="button" onClick={() => { activarDemo('estilista'); setMenuMovil(false); nav('/estilista'); }} className="px-3 py-1.5 rounded-full bg-[#F7EFEA] text-[#2A0E22] text-xs font-bold">💅 Demo Estilista</button>
                <button type="button" onClick={() => { activarDemo('usuario'); setMenuMovil(false); nav('/mi-cuenta'); }} className="px-3 py-1.5 rounded-full bg-[#F7EFEA] text-[#2A0E22] text-xs font-bold">🎓 Demo Alumna</button>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Contenido principal */}
      <main className="flex-1">{children}</main>

      {/* Footer editorial */}
      <footer className="no-print bg-[#210A1A] text-[#DFC8D2] mt-16 border-t border-[#DDA96E]/20">
        <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-3">
            <Marca claro size="lg" />
            <p className="text-sm text-[#CBB2BE] max-w-md leading-relaxed">
              Marketplace líder de formación profesional en belleza. Conectamos a estilistas maestras en uñas, pestañas, cejas, cabello, maquillaje y estética con alumnas de toda Latinoamérica.
            </p>
            <div className="inline-flex items-center gap-2 text-xs text-[#E5B982] bg-white/5 px-3 py-1.5 rounded-full border border-[#E5B982]/25">
              <span>💱 Tasa oficial BCV en vivo:</span>
              <b>Bs. {tasaActiva.toFixed(2)} / USD</b>
            </div>
          </div>
          <div className="space-y-2 text-sm">
            <div className="text-xs font-bold uppercase tracking-widest text-[#E5B982] mb-2">Explorar</div>
            <Link to="/catalogo" className="block hover:text-white">Todos los cursos</Link>
            <Link to="/estilistas" className="block hover:text-white">Estilistas verificadas</Link>
            <Link to="/registro?rol=estilista" className="block hover:text-white">Enseña y vende tus cursos</Link>
            <Link to="/instalar" className="block hover:text-white">Instalar app en el teléfono</Link>
          </div>
          <div className="space-y-2 text-sm">
            <div className="text-xs font-bold uppercase tracking-widest text-[#E5B982] mb-2">Accesos rápidos</div>
            <button type="button" onClick={() => { activarDemo('admin'); nav('/admin'); }} className="block text-left hover:text-white cursor-pointer">Demo Panel Admin</button>
            <button type="button" onClick={() => { activarDemo('estilista'); nav('/estilista'); }} className="block text-left hover:text-white cursor-pointer">Demo Panel Estilista</button>
            <button type="button" onClick={() => { activarDemo('usuario'); nav('/mi-cuenta'); }} className="block text-left hover:text-white cursor-pointer">Demo Alumna / Aula</button>
            <a href={`https://wa.me/${String(config?.whatsapp || '584141234567').replace(/\D/g, '')}`} target="_blank" rel="noreferrer" className="block hover:text-white">Soporte WhatsApp</a>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 text-center text-xs text-[#A58997]">
          © {new Date().getFullYear()} {config?.nombreApp || 'YariApp'} · Todos los derechos reservados · Plataforma de Belleza Profesional
        </div>
      </footer>

      {/* Barra de navegación inferior fija en móviles (estilo app nativa) */}
      <nav className="no-print md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#EFE2DA] px-2 py-1.5 flex items-center justify-around shadow-[0_-6px_20px_rgba(42,14,34,0.06)]">
        {[
          ['/', Home, 'Inicio'],
          ['/catalogo', Search, 'Cursos'],
          ['/estilistas', Scissors, 'Estilistas'],
          [perfil ? rutaPanel : '/entrar', perfil?.rol === 'admin' ? ShieldCheck : perfil?.rol === 'estilista' ? Sparkles : perfil ? GraduationCap : User, perfil ? labelPanel : 'Entrar'],
          ['/instalar', Download, 'App']
        ].map(([to, Icon, label]) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-xl text-[10px] font-bold transition ${
                isActive ? 'text-[#2A0E22] bg-[#FAF0E2]' : 'text-[#8C6A7B]'
              }`
            }
          >
            <Icon className="w-4 h-4" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Toast flotante */}
      {toastMsg && (
        <div className="no-print fixed bottom-20 md:bottom-6 right-4 left-4 md:left-auto z-50 flex justify-center md:justify-end pointer-events-none">
          <div className={`px-4 py-3 rounded-2xl shadow-xl text-sm font-semibold border max-w-md ${
            toastMsg.tipo === 'warn'
              ? 'bg-[#FFF5E0] text-[#7A4A00] border-[#F2C86B]'
              : 'bg-[#2A0E22] text-[#FFF3E0] border-[#DDA96E]/40'
          }`}>
            {toastMsg.texto}
          </div>
        </div>
      )}
    </div>
  );
}
