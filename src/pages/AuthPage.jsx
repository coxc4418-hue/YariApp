import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { Sparkles, Scissors, GraduationCap } from 'lucide-react';
import { useApp } from '../lib/store.jsx';
import { Marca } from '../components/Layout.jsx';
import { ESTADOS_MX, mensajeError } from '../lib/utils.js';

export default function AuthPage({ modo = 'entrar' }) {
  const { perfil, registrarUsuario, iniciarSesion, recuperarClave, activarDemo } = useApp();
  const [params] = useSearchParams();
  const nav = useNavigate();
  const esRegistro = modo === 'registro';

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
    const dest = perfil.rol === 'admin' ? '/admin' : perfil.rol === 'estilista' ? '/estilista' : '/mi-cuenta';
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
      setOk('Te enviamos un enlace a tu correo para cambiar tu contraseña.');
    } catch (e2) {
      setErr(mensajeError(e2));
    }
  }

  return (
    <div className="min-h-[82vh] bg-luxury py-10 px-4 flex items-center justify-center">
      <div className="max-w-lg w-full space-y-5">
        <div className="flex justify-center">
          <Link to="/"><Marca claro size="lg" /></Link>
        </div>

        <form onSubmit={enviar} className="bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-[#EFE2DA] space-y-4">
          <div>
            <h1 className="font-editorial text-3xl font-bold text-[#2A0E22]">
              {esRegistro ? 'Únete a YariApp' : 'Bienvenida de nuevo'}
            </h1>
            <p className="text-xs text-[#7D5C6E] mt-1">
              {esRegistro ? 'Aprende con estilistas reales o publica y vende tus propios cursos.' : 'Ingresa con tu cuenta de alumna, estilista o administración.'}
            </p>
          </div>

          {esRegistro && (
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setF((p) => ({ ...p, rol: 'usuario' }))}
                className={`p-3 rounded-2xl border text-left transition cursor-pointer ${
                  f.rol === 'usuario' ? 'bg-[#2A0E22] text-white border-[#2A0E22]' : 'bg-[#FAF6F3] text-[#4A263A] border-[#E8D8CE]'
                }`}
              >
                <GraduationCap className={`w-5 h-5 mb-1 ${f.rol === 'usuario' ? 'text-[#E8BE87]' : 'text-[#B84A6A]'}`} />
                <div className="text-xs font-extrabold">Soy Alumna / Usuario</div>
                <div className={`text-[11px] ${f.rol === 'usuario' ? 'text-[#DFC8D2]' : 'text-[#8C6A7B]'}`}>Quiero aprender y comprar cursos</div>
              </button>
              <button
                type="button"
                onClick={() => setF((p) => ({ ...p, rol: 'estilista' }))}
                className={`p-3 rounded-2xl border text-left transition cursor-pointer ${
                  f.rol === 'estilista' ? 'bg-[#2A0E22] text-white border-[#2A0E22]' : 'bg-[#FAF6F3] text-[#4A263A] border-[#E8D8CE]'
                }`}
              >
                <Scissors className={`w-5 h-5 mb-1 ${f.rol === 'estilista' ? 'text-[#E8BE87]' : 'text-[#B84A6A]'}`} />
                <div className="text-xs font-extrabold">Soy Estilista</div>
                <div className={`text-[11px] ${f.rol === 'estilista' ? 'text-[#DFC8D2]' : 'text-[#8C6A7B]'}`}>Quiero subir y vender mis cursos</div>
              </button>
            </div>
          )}

          {esRegistro && (
            <>
              <div>
                <label className="block text-xs font-bold text-[#4A263A] mb-1">Nombre y apellido *</label>
                <input className="input-yari" value={f.nombre} onChange={set('nombre')} placeholder="Ej. Yarimar González" required />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#4A263A] mb-1">Teléfono / WhatsApp</label>
                  <input className="input-yari" value={f.telefono} onChange={set('telefono')} placeholder="55 1234 5678" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#4A263A] mb-1">Estado</label>
                  <select className="input-yari" value={f.estado} onChange={set('estado')}>
                    {ESTADOS_MX.map((e) => <option key={e}>{e}</option>)}
                  </select>
                </div>
              </div>

              {f.rol === 'estilista' && (
                <div className="p-3.5 rounded-2xl bg-[#FAF6F3] border border-[#EFE2DA] space-y-3">
                  <div className="text-xs font-bold text-[#B84A6A]">✨ Datos de tu estudio / marca personal</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-[#4A263A] mb-1">Especialidad principal</label>
                      <input className="input-yari text-xs" value={f.especialidad} onChange={set('especialidad')} placeholder="Ej. Uñas, Pestañas, Balayage" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#4A263A] mb-1">Nombre de tu estudio</label>
                      <input className="input-yari text-xs" value={f.estudio} onChange={set('estudio')} placeholder="Ej. Yari Nails Studio" />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-[#4A263A] mb-1">Ciudad</label>
                      <input className="input-yari text-xs" value={f.ciudad} onChange={set('ciudad')} placeholder="CDMX, Guadalajara, Monterrey…" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#4A263A] mb-1">Instagram</label>
                      <input className="input-yari text-xs" value={f.instagram} onChange={set('instagram')} placeholder="@tugram" />
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          <div>
            <label className="block text-xs font-bold text-[#4A263A] mb-1">Correo electrónico *</label>
            <input className="input-yari" type="email" value={f.email} onChange={set('email')} placeholder="tu@correo.com" required />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#4A263A] mb-1">Contraseña *</label>
            <input className="input-yari" type="password" value={f.password} onChange={set('password')} minLength={6} placeholder="Mínimo 6 caracteres" required />
          </div>

          {err && <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold">{err}</div>}
          {ok && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">{ok}</div>}

          <button type="submit" disabled={enviando} className="btn-gold w-full py-3.5 rounded-2xl text-sm cursor-pointer">
            {enviando ? 'Procesando…' : esRegistro ? 'Crear mi cuenta gratis' : 'Iniciar sesión'}
          </button>

          {!esRegistro && (
            <button type="button" onClick={olvido} className="w-full text-center text-xs font-bold text-[#7D5C6E] hover:text-[#2A0E22] cursor-pointer">
              ¿Olvidaste tu contraseña?
            </button>
          )}

          {/* Acceso directo Modo Demo */}
          <div className="pt-4 border-t border-[#F2E7E0] space-y-2.5">
            <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-[#5A394C]">
              <Sparkles className="w-3.5 h-3.5 text-[#C88E52]" /> ¿Solo quieres explorar? Entra en Modo Demo (sin registro):
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button type="button" onClick={() => { activarDemo('admin'); nav('/admin'); }} className="py-2 rounded-xl bg-[#2A0E22] text-[#F6DFBA] text-xs font-bold cursor-pointer hover:opacity-95">
                👑 Admin
              </button>
              <button type="button" onClick={() => { activarDemo('estilista'); nav('/estilista'); }} className="py-2 rounded-xl bg-[#FAF0E2] text-[#2A0E22] text-xs font-bold border border-[#E5C69A] cursor-pointer hover:bg-[#F3E0C2]">
                💅 Estilista
              </button>
              <button type="button" onClick={() => { activarDemo('usuario'); nav('/mi-cuenta'); }} className="py-2 rounded-xl bg-[#FAF0E2] text-[#2A0E22] text-xs font-bold border border-[#E5C69A] cursor-pointer hover:bg-[#F3E0C2]">
                🎓 Alumna
              </button>
            </div>
          </div>

          <div className="text-center text-xs text-[#7D5C6E] pt-1">
            {esRegistro ? (
              <>¿Ya tienes cuenta? <Link to="/entrar" className="font-bold text-[#B84A6A] hover:underline">Inicia sesión</Link></>
            ) : (
              <>¿Aún no tienes cuenta? <Link to="/registro" className="font-bold text-[#B84A6A] hover:underline">Regístrate gratis</Link></>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
