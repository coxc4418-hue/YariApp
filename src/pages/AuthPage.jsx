import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { Scissors, GraduationCap, ArrowRight } from 'lucide-react';
import { useApp } from '../lib/store.jsx';
import { esApp } from '../lib/native.js';
import { ESTADOS_MX, mensajeError } from '../lib/utils.js';

export default function AuthPage({ modo = 'entrar' }) {
  const { perfil, registrarUsuario, iniciarSesion, recuperarClave, activarDemo } = useApp();
  const [params] = useSearchParams();
  const nav = useNavigate();
  const modoApp = esApp();

  const [vista, setVista] = useState(modo === 'registro' ? 'registro' : 'entrar');
  useEffect(() => {
    setVista(modo === 'registro' ? 'registro' : 'entrar');
  }, [modo]);
  const esRegistro = vista === 'registro';

  const [f, setF] = useState({
    rol: params.get('rol') === 'estilista' ? 'estilista' : 'usuario',
    nombre: '',
    email: '',
    password: '',
    telefono: '',
    ciudad: '',
    estado: 'Ciudad de México',
    estudio: '',
    especialidad: '',
    instagram: ''
  });
  const [err, setErr] = useState('');
  const [ok, setOk] = useState('');
  const [enviando, setEnviando] = useState(false);

  if (perfil) {
    const dest = perfil.rol === 'admin' ? '/admin' : perfil.rol === 'estilista' ? '/estilista' : (modoApp ? '/catalogo' : '/mi-cuenta');
    return <Navigate to={dest} replace />;
  }

  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }));

  async function enviar(e) {
    e.preventDefault();
    setErr('');
    setOk('');
    if (esRegistro && f.nombre.trim().length < 3) return setErr('Escribe tu nombre y apellido.');
    setEnviando(true);
    try {
      if (esRegistro) {
        await registrarUsuario(f);
        nav(f.email.trim() === 'admin@yariapp.com' ? '/admin' : f.rol === 'estilista' ? '/estilista' : '/mi-cuenta', { replace: true });
      } else {
        await iniciarSesion(f.email, f.password);
        nav('/', { replace: true });
      }
    } catch (e2) {
      setErr(mensajeError(e2));
    }
    setEnviando(false);
  }

  async function olvido() {
    setErr('');
    setOk('');
    if (!f.email.trim()) return setErr('Escribe tu correo primero y vuelve a tocar "¿Olvidaste tu contraseña?".');
    try {
      await recuperarClave(f.email);
      setOk('Te enviamos un enlace a tu correo para restablecer tu contraseña.');
    } catch (e2) {
      setErr(mensajeError(e2));
    }
  }

  return (
    <div className={`flex-1 w-full bg-[#FAF8F6] flex items-center justify-center ${modoApp ? 'min-h-screen px-5 py-8' : 'min-h-[82vh] px-4 py-12'}`}>
      <div className={`w-full ${modoApp ? 'max-w-sm' : 'max-w-5xl grid grid-cols-1 lg:grid-cols-12 bg-white border border-[#EAE2DC] rounded-3xl overflow-hidden shadow-[0_24px_60px_rgba(26,20,22,0.06)]'}`}>

        {/* Panel fotográfico editorial solo en escritorio web */}
        {!modoApp && (
          <div className="hidden lg:flex lg:col-span-5 relative bg-[#1A1416] text-white flex-col justify-between p-10 overflow-hidden">
            <img src="/img/hero-salon.jpg" alt="YariApp Atelier" className="absolute inset-0 w-full h-full object-cover opacity-55" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1A1416] via-[#1A1416]/45 to-transparent" />
            <div className="relative z-10 flex items-center gap-2.5">
              <img src="/logo.svg" alt="YariApp" className="w-9 h-9 rounded-xl" />
              <span className="font-editorial text-2xl font-semibold tracking-wide">YariApp</span>
            </div>
            <div className="relative z-10 space-y-3">
              <div className="text-[11px] uppercase tracking-[0.22em] text-[#E6C5B5] font-semibold">Academia de Belleza · México</div>
              <h2 className="font-editorial text-4xl font-medium leading-[1.12]">
                Formación real para especialistas en belleza.
              </h2>
              <p className="text-xs text-[#DDD3D6] leading-relaxed">
                Uñas, pestañas, cejas, colorimetría, maquillaje y estética. Aprende a tu ritmo o monetiza tu experiencia enseñando.
              </p>
            </div>
          </div>
        )}

        {/* Formulario limpio de Login / Registro */}
        <div className={`${modoApp ? 'w-full space-y-6' : 'lg:col-span-7 p-6 sm:p-10 space-y-6'}`}>
          {/* Cabecera nativa centrada cuando está en APK */}
          {modoApp && (
            <div className="text-center space-y-2.5 pb-1">
              <img src="/logo.svg" alt="YariApp" className="w-16 h-16 rounded-2xl mx-auto shadow-sm" />
              <div>
                <h1 className="font-editorial text-3xl font-semibold text-[#1A1416] leading-none">YariApp</h1>
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#8A7D81] mt-1">Beauty Academy · México</p>
              </div>
            </div>
          )}

          {/* Switch limpio Iniciar sesión / Crear cuenta */}
          <div className="grid grid-cols-2 p-1 rounded-xl bg-[#F2EAE4] border border-[#E7DDD6]">
            <button
              type="button"
              onClick={() => { setVista('entrar'); setErr(''); setOk(''); }}
              className={`py-2.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                !esRegistro ? 'bg-white text-[#1A1416] shadow-sm' : 'text-[#756A6E]'
              }`}
            >
              Iniciar sesión
            </button>
            <button
              type="button"
              onClick={() => { setVista('registro'); setErr(''); setOk(''); }}
              className={`py-2.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                esRegistro ? 'bg-white text-[#1A1416] shadow-sm' : 'text-[#756A6E]'
              }`}
            >
              Crear cuenta
            </button>
          </div>

          {!modoApp && (
            <div>
              <h1 className="font-editorial text-3xl font-semibold text-[#1A1416]">
                {esRegistro ? 'Crea tu cuenta' : 'Bienvenida de nuevo'}
              </h1>
              <p className="text-xs text-[#6F6568] mt-1">
                {esRegistro ? 'Elige si deseas aprender como alumna o publicar tus cursos como estilista.' : 'Ingresa con tu correo y contraseña.'}
              </p>
            </div>
          )}

          <form onSubmit={enviar} className="space-y-4">
            {esRegistro && (
              <>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setF((p) => ({ ...p, rol: 'usuario' }))}
                    className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                      f.rol === 'usuario' ? 'bg-[#1A1416] text-white border-[#1A1416]' : 'bg-white text-[#1A1416] border-[#E3D9D2]'
                    }`}
                  >
                    <GraduationCap className={`w-4 h-4 mb-1.5 ${f.rol === 'usuario' ? 'text-[#E5B8A5]' : 'text-[#B87B68]'}`} strokeWidth={1.7} />
                    <div className="text-xs font-semibold">Alumna</div>
                    <div className={`text-[11px] ${f.rol === 'usuario' ? 'text-[#C8BFC2]' : 'text-[#877B7F]'}`}>Tomar cursos</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setF((p) => ({ ...p, rol: 'estilista' }))}
                    className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                      f.rol === 'estilista' ? 'bg-[#1A1416] text-white border-[#1A1416]' : 'bg-white text-[#1A1416] border-[#E3D9D2]'
                    }`}
                  >
                    <Scissors className={`w-4 h-4 mb-1.5 ${f.rol === 'estilista' ? 'text-[#E5B8A5]' : 'text-[#B87B68]'}`} strokeWidth={1.7} />
                    <div className="text-xs font-semibold">Estilista</div>
                    <div className={`text-[11px] ${f.rol === 'estilista' ? 'text-[#C8BFC2]' : 'text-[#877B7F]'}`}>Vender cursos</div>
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#4A3F43] mb-1">Nombre completo</label>
                  <input className="input-yari" value={f.nombre} onChange={set('nombre')} placeholder="Ej. Yarimar González" required />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#4A3F43] mb-1">Teléfono / WhatsApp</label>
                    <input className="input-yari" value={f.telefono} onChange={set('telefono')} placeholder="55 1234 5678" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#4A3F43] mb-1">Estado</label>
                    <select className="input-yari" value={f.estado} onChange={set('estado')}>
                      {ESTADOS_MX.map((e) => <option key={e}>{e}</option>)}
                    </select>
                  </div>
                </div>

                {f.rol === 'estilista' && (
                  <div className="p-3.5 rounded-xl bg-[#FAF8F6] border border-[#EAE2DC] space-y-3">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[#B87B68]">Perfil de estilista</div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input className="input-yari text-xs" value={f.especialidad} onChange={set('especialidad')} placeholder="Especialidad (ej. Uñas, Pestañas)" />
                      <input className="input-yari text-xs" value={f.estudio} onChange={set('estudio')} placeholder="Nombre de tu estudio" />
                      <input className="input-yari text-xs" value={f.ciudad} onChange={set('ciudad')} placeholder="Ciudad (CDMX, GDL, MTY…)" />
                      <input className="input-yari text-xs" value={f.instagram} onChange={set('instagram')} placeholder="Instagram (@tugram)" />
                    </div>
                  </div>
                )}
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#4A3F43] mb-1">Correo electrónico</label>
              <input className="input-yari" type="email" value={f.email} onChange={set('email')} placeholder="tu@correo.com" autoComplete="email" required />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-[#4A3F43]">Contraseña</label>
                {!esRegistro && (
                  <button type="button" onClick={olvido} className="text-[11px] font-medium text-[#8A7D81] hover:text-[#1A1416] cursor-pointer">
                    ¿La olvidaste?
                  </button>
                )}
              </div>
              <input className="input-yari" type="password" value={f.password} onChange={set('password')} minLength={6} placeholder="Mínimo 6 caracteres" autoComplete={esRegistro ? 'new-password' : 'current-password'} required />
            </div>

            {err && <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">{err}</div>}
            {ok && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium">{ok}</div>}

            <button type="submit" disabled={enviando} className="btn-primary w-full py-3.5 rounded-xl text-sm inline-flex items-center justify-center gap-2 cursor-pointer">
              <span>{enviando ? 'Un momento…' : esRegistro ? 'Crear cuenta' : 'Entrar a YariApp'}</span>
              {!enviando && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          {/* Acceso discreto a demostración */}
          <div className="pt-4 border-t border-[#EFE7E1] space-y-2.5 text-center">
            <div className="text-[11px] font-medium text-[#8A7D81]">¿Deseas explorar sin registrarte?</div>
            <div className="grid grid-cols-3 gap-2">
              <button type="button" onClick={() => { activarDemo('admin'); nav('/admin'); }} className="py-2 rounded-lg border border-[#E3D9D2] bg-white hover:bg-[#F5EFEA] text-xs font-semibold text-[#1A1416] cursor-pointer transition">
                Admin
              </button>
              <button type="button" onClick={() => { activarDemo('estilista'); nav('/estilista'); }} className="py-2 rounded-lg border border-[#E3D9D2] bg-white hover:bg-[#F5EFEA] text-xs font-semibold text-[#1A1416] cursor-pointer transition">
                Estilista
              </button>
              <button type="button" onClick={() => { activarDemo('usuario'); nav('/mi-cuenta'); }} className="py-2 rounded-lg border border-[#E3D9D2] bg-white hover:bg-[#F5EFEA] text-xs font-semibold text-[#1A1416] cursor-pointer transition">
                Alumna
              </button>
            </div>
            {!modoApp && (
              <div className="pt-1">
                <Link to="/catalogo" className="text-xs font-medium text-[#8A7D81] hover:text-[#1A1416]">
                  Continuar explorando el catálogo →
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
