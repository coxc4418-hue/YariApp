// Prueba integral: Login REAL en Firebase Auth (3 roles) + Vista Móvil APK (Login inicial + CERO scroll horizontal)
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';

const req = createRequire('C:/Users/Usuario/Desktop/AvaVen/package.json');
const puppeteer = req('puppeteer-core');

const chromePaths = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe'
];
const executablePath = chromePaths.find((p) => existsSync(p));
const BASE = 'https://yariapp-mx.web.app';

const browser = await puppeteer.launch({ headless: true, executablePath, args: ['--no-sandbox'] });
let ok = 0, fail = 0;
const errores = [];

async function check(nombre, fn) {
  try { await fn(); ok++; console.log('  ✔', nombre); }
  catch (e) { fail++; console.log('  ✘', nombre, '->', e.message); }
}

// ---------- BLOQUE A: LOGIN REAL EN ESCRITORIO ----------
const page = await browser.newPage();
await page.setViewport({ width: 1366, height: 900 });
page.on('pageerror', (e) => errores.push('WEB PAGEERROR: ' + e.message));

async function loginReal(p, email, password) {
  await p.goto(BASE + '/entrar', { waitUntil: 'networkidle2' });
  await p.waitForSelector('input[type="email"]', { timeout: 10000 });
  await p.type('input[type="email"]', email);
  await p.type('input[type="password"]', password);
  await p.click('button[type="submit"]');
  await p.waitForFunction(() => location.pathname !== '/entrar', { timeout: 12000 });
}

async function logoutReal(p) {
  await p.evaluate(() => {
    const btn = document.querySelector('button[title="Cerrar sesión"]');
    if (btn) btn.click();
  });
  await p.waitForFunction(() => !document.querySelector('button[title="Cerrar sesión"]'), { timeout: 8000 }).catch(() => {});
  await new Promise((r) => setTimeout(r, 500));
}

await check('1. Portada Web editorial carga limpia y sin imágenes rotas', async () => {
  await page.goto(BASE, { waitUntil: 'networkidle2' });
  const txt = await page.evaluate(() => document.body.textContent);
  if (!txt.includes('El arte de la belleza') || !txt.includes('MXN')) throw new Error('Portada editorial incompleta');
  const rotas = await page.evaluate(() => Array.from(document.images).filter((i) => !i.complete || i.naturalWidth === 0).length);
  if (rotas) throw new Error('Hay imágenes rotas: ' + rotas);
});

await check('2. Login REAL Admin (admin@yariapp.com) carga cursos en revisión y pagos reales de Firestore', async () => {
  try {
    await loginReal(page, 'admin@yariapp.com', 'YariAdmin2026!');
    await page.goto(BASE + '/admin', { waitUntil: 'networkidle2' });
    await page.waitForFunction(
      () => document.body.textContent.includes('Polygel & Dual System Express') && document.body.textContent.includes('OXXO-994012'),
      { timeout: 12000 }
    );
  } finally {
    await logoutReal(page);
  }
});

await check('3. Login REAL Estilista (estilista@yariapp.com) carga sus cursos y ganancias MXN de Firestore', async () => {
  try {
    await loginReal(page, 'estilista@yariapp.com', 'YariEstilista2026!');
    await page.goto(BASE + '/estilista', { waitUntil: 'networkidle2' });
    await page.waitForFunction(
      () => document.body.textContent.includes('Yarimar González') && document.body.textContent.includes('Masterclass Manicure Ruso'),
      { timeout: 12000 }
    );
  } finally {
    await logoutReal(page);
  }
});

await check('4. Login REAL Alumna (usuario@yariapp.com) carga curso inscrito y Aula Virtual real', async () => {
  try {
    await loginReal(page, 'usuario@yariapp.com', 'YariAlumna2026!');
    await page.goto(BASE + '/mi-cuenta', { waitUntil: 'networkidle2' });
    await page.waitForFunction(
      () => document.body.textContent.includes('Mariana López') && document.body.textContent.includes('Masterclass Manicure Ruso'),
      { timeout: 12000 }
    );
    await page.goto(BASE + '/aula/curso-manicure-ruso', { waitUntil: 'networkidle2' });
    await page.waitForFunction(() => document.body.textContent.includes('Contenido del curso'), { timeout: 8000 });
  } finally {
    await logoutReal(page);
  }
});

// ---------- BLOQUE B: VISTA MÓVIL APK NATIVA (390x844 · YariAppMobile) ----------
const apk = await browser.newPage();
await apk.setUserAgent('Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/120.0 Mobile Safari/537.36 YariAppMobile');
await apk.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
apk.on('pageerror', (e) => errores.push('APK PAGEERROR: ' + e.message));

async function checkNoOverflow(label) {
  const m = await apk.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
  if (m.sw > m.iw + 1) throw new Error(`${label}: scrollWidth ${m.sw} > innerWidth ${m.iw}`);
}

await check('5. APK inicia directo en pantalla nativa de Login/Registro (sin web completa ni footer) y sin scroll lateral', async () => {
  await apk.goto(BASE + '/entrar?app=1', { waitUntil: 'networkidle2' });
  await apk.waitForSelector('input[type="email"]', { timeout: 10000 });
  const tieneFooter = await apk.evaluate(() => !!document.querySelector('footer'));
  const tieneHeader = await apk.evaluate(() => !!document.querySelector('header'));
  if (tieneFooter || tieneHeader) throw new Error('En el Login de la APK no debe haber header ni footer web');
  await checkNoOverflow('APK Login');
});

await check('6. APK autenticada como Admin: menú uniforme, sin footer web y CERO scroll horizontal', async () => {
  await apk.type('input[type="email"]', 'admin@yariapp.com');
  await apk.type('input[type="password"]', 'YariAdmin2026!');
  await apk.click('button[type="submit"]');
  await apk.waitForFunction(() => location.pathname !== '/entrar', { timeout: 12000 });
  await apk.goto(BASE + '/admin', { waitUntil: 'networkidle2' });
  await apk.waitForFunction(() => document.body.textContent.includes('Panel Maestro YariApp'), { timeout: 10000 });
  const tieneFooter = await apk.evaluate(() => !!document.querySelector('footer'));
  if (tieneFooter) throw new Error('La APK no debe renderizar footer web');
  await checkNoOverflow('APK Admin');
  await apk.goto(BASE + '/catalogo', { waitUntil: 'networkidle2' });
  await checkNoOverflow('APK Catálogo');
  await logoutReal(apk);
});

await check('7. Cero errores JS en consola en Web y APK', async () => {
  if (errores.length) throw new Error(errores.join(' | '));
});

await browser.close();
console.log(`\nResultado integral YariApp MX (Web + Auth Real + APK Móvil): ${ok} OK, ${fail} fallas`);
process.exit(fail ? 1 : 0);
