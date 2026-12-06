import { useState } from 'react';
import { Smartphone, Download, Share, PlusSquare, CheckCircle2, Sparkles } from 'lucide-react';
import { useApp } from '../lib/store.jsx';

export default function Instalar() {
  const { deferredPrompt, setDeferredPrompt, toast } = useApp();
  const [instalada, setInstalada] = useState(false);

  async function instalarPWA() {
    if (!deferredPrompt) {
      toast('Usa el menú de tu navegador ("Agregar a pantalla de inicio" o "Instalar app")', 'warn');
      return;
    }
    deferredPrompt.prompt();
    const res = await deferredPrompt.userChoice;
    if (res.outcome === 'accepted') {
      setInstalada(true);
      toast('🎉 ¡YariApp se está instalando en tu teléfono!');
    }
    setDeferredPrompt(null);
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-8">
      <div className="bg-[#1A1416] rounded-3xl p-8 sm:p-10 text-white text-center space-y-4">
        <div className="flex justify-center">
          <img src="/logo.svg" alt="YariApp" className="w-16 h-16 rounded-2xl shadow" />
        </div>
        <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D8A795]">
          Android · iOS
        </div>
        <h1 className="font-editorial text-4xl sm:text-5xl font-medium">Instala YariApp en tu teléfono</h1>
        <p className="text-sm text-[#C9BFC2] max-w-xl mx-auto">
          Accede directo a tu cuenta, cursos, aula virtual y certificados desde tu pantalla de inicio.
        </p>

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          {instalada ? (
            <div className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-emerald-600 text-white text-xs font-semibold">
              <CheckCircle2 className="w-4 h-4" /> App instalada correctamente
            </div>
          ) : (
            <button
              type="button"
              onClick={instalarPWA}
              className="btn-accent px-7 py-3.5 rounded-full text-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" /> Instalar App
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card-editorial p-6 space-y-3">
          <div className="inline-flex items-center gap-2 text-sm font-extrabold text-[#2A0E22]">
            <Smartphone className="w-5 h-5 text-[#B84A6A]" /> En Android (Chrome)
          </div>
          <ol className="list-decimal pl-5 space-y-2 text-sm text-[#553848]">
            <li>Abre <b>yariapp-mx.web.app</b> en Google Chrome.</li>
            <li>Toca el botón dorado <b>"Instalar App ahora"</b> arriba, o toca los tres puntos <b>(⋮)</b> en la esquina superior derecha.</li>
            <li>Elige <b>"Instalar aplicación"</b> o <b>"Agregar a pantalla principal"</b>.</li>
            <li>¡Listo! También cuentas con el instalador nativo <b>YariApp.apk</b> disponible en la carpeta del proyecto.</li>
          </ol>
        </div>

        <div className="card-editorial p-6 space-y-3">
          <div className="inline-flex items-center gap-2 text-sm font-extrabold text-[#2A0E22]">
            <Share className="w-5 h-5 text-[#C88E52]" /> En iPhone / iPad (Safari)
          </div>
          <ol className="list-decimal pl-5 space-y-2 text-sm text-[#553848]">
            <li>Abre <b>yariapp-mx.web.app</b> desde el navegador <b>Safari</b>.</li>
            <li>Toca el botón de <b>Compartir</b> (cuadro con flecha hacia arriba) en la barra inferior.</li>
            <li>Desliza y selecciona <span className="inline-flex items-center gap-1 font-bold"><PlusSquare className="w-3.5 h-3.5" /> "Agregar a inicio"</span>.</li>
            <li>Toca <b>"Agregar"</b> y tendrás YariApp como app nativa con su logo oficial.</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
