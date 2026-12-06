// Detección de ejecución dentro de la APK nativa (Capacitor) o PWA instalada en pantalla de inicio

export function esApp() {
  if (typeof window === 'undefined') return false;
  try {
    if (window.Capacitor?.isNativePlatform?.()) return true;
    if (/YariAppMobile/i.test(navigator.userAgent || '')) return true;
    if (window.matchMedia?.('(display-mode: standalone)')?.matches) return true;
    if (window.navigator?.standalone === true) return true;
    // Permite previsualizar el modo APK desde navegador con ?app=1
    if (new URLSearchParams(window.location.search).get('app') === '1') {
      sessionStorage.setItem('yariapp_force_app', '1');
      return true;
    }
    if (sessionStorage.getItem('yariapp_force_app') === '1') return true;
  } catch {}
  return false;
}
