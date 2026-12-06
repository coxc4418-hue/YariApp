// Auditoría exhaustiva en móvil estrecho (360x780 y 320px header) de TODAS las pantallas públicas y autenticadas
import { createRequire } from 'node:module';
import { existsSync, mkdirSync } from 'node:fs';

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
const OUT = 'C:/Users/Usuario/.gemini/antigravity-cli/brain/5bc617cb-9f72-446b-bd9c-d15f3a378f54/scratch/mobile-audit';
mkdirSync(OUT, { recursive: true });

const browser = await puppeteer.launch({ headless: true, executablePath, args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setViewport({ width: 360, height: 780, deviceScaleFactor: 2, isMobile: true, hasTouch: true });

let fallas = 0;

async function auditar(nombre, ruta, esperarTexto = null) {
  if (ruta) await page.goto(BASE + ruta, { waitUntil: 'networkidle2', timeout: 30000 });
  if (esperarTexto) await page.waitForFunction((t) => document.body.textContent.includes(t), { timeout: 12000 }, esperarTexto);
  await new Promise((r) => setTimeout(r, 350));
  await page.screenshot({ path: `${OUT}/${nombre}.png`, fullPage: false });
  const info = await page.evaluate(() => {
    const iw = window.innerWidth;
    const sw = document.documentElement.scrollWidth;
    const recortados = [];
    for (const el of document.querySelectorAll('a, button, header *, nav *, input, select')) {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      if (r.right > iw + 1 || r.left < -1) {
        recortados.push({
          tag: el.tagName,
          txt: (el.textContent || el.placeholder || '').trim().slice(0, 35),
          left: Math.round(r.left),
          right: Math.round(r.right),
          iw
        });
      }
      if (el.closest('header') && (el.tagName === 'A' || el.tagName === 'BUTTON') && r.height > 44) {
        recortados.push({ tag: el.tagName + ' (wrap-header)', txt: (el.textContent || '').trim().slice(0, 35), h: Math.round(r.height) });
      }
    }
    return { iw, sw, recortados };
  });
  if (info.sw > info.iw + 1 || info.recortados.length) {
    fallas++;
    console.log(`✘ [${nombre}] iw=${info.iw} sw=${info.sw}`, JSON.stringify(info.recortados));
  } else {
    console.log(`✔ [${nombre}] 0 recortes, 0 overflow (iw=${info.iw}, sw=${info.sw})`);
  }
}

await auditar('fix-01-home-360', '/');
await auditar('fix-02-catalogo-360', '/catalogo');
await auditar('fix-03-estilistas-360', '/estilistas');
await auditar('fix-04-curso-360', '/curso/curso-manicure-ruso');
await auditar('fix-05-entrar-360', '/entrar');
await auditar('fix-06-registro-360', '/registro');
await auditar('fix-07-instalar-360', '/instalar');

// Verificar que en 320px (teléfono ultra angosto) el header tampoco se recorta
await page.setViewport({ width: 320, height: 680, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await auditar('fix-08-home-320', '/');
await page.setViewport({ width: 360, height: 780, deviceScaleFactor: 2, isMobile: true, hasTouch: true });

// Verificar pantallas autenticadas reales (Admin, Estilista, Alumna, Aula) en 360px
async function login(email, pass) {
  await page.goto(BASE + '/entrar', { waitUntil: 'networkidle2' });
  await page.waitForSelector('input[type="email"]');
  await page.type('input[type="email"]', email);
  await page.type('input[type="password"]', pass);
  await page.click('button[type="submit"]');
  await page.waitForFunction(() => location.pathname !== '/entrar', { timeout: 12000 });
}
async function logout() {
  await page.evaluate(() => document.querySelector('button[title="Cerrar sesión"]')?.click());
  await new Promise((r) => setTimeout(r, 600));
}

await login('admin@yariapp.com', 'YariAdmin2026!');
await auditar('fix-09-admin-360', '/admin', 'Panel Maestro YariApp');
await logout();

await login('estilista@yariapp.com', 'YariEstilista2026!');
await auditar('fix-10-estilista-360', '/estilista', 'Yarimar González');
await logout();

await login('usuario@yariapp.com', 'YariAlumna2026!');
await auditar('fix-11-alumna-360', '/mi-cuenta', 'Mariana López');
await auditar('fix-12-aula-360', '/aula/curso-manicure-ruso', 'Contenido del curso');
await logout();

await browser.close();
console.log(`\nAuditoría móvil completa: ${fallas === 0 ? 'TODO PERFECTO (0 fallas)' : fallas + ' fallas encontradas'}`);
process.exit(fallas ? 1 : 0);
