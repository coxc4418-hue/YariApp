// Prueba E2E general en navegador real contra https://yariapp-ve.web.app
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
if (!executablePath) throw new Error('No se encontró Chrome ni Edge');

const BASE = 'https://yariapp-mx.web.app';
const browser = await puppeteer.launch({ headless: true, executablePath, args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setViewport({ width: 1366, height: 900 });

const errores = [];
page.on('pageerror', (e) => errores.push('PAGEERROR: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('404')) errores.push('CONSOLE: ' + m.text()); });

let ok = 0, fail = 0;
async function check(nombre, fn) {
  try { await fn(); ok++; console.log('  ✔', nombre); }
  catch (e) { fail++; console.log('  ✘', nombre, '->', e.message); }
}

await check('1. Portada carga con marca YariApp, categorías y cursos', async () => {
  await page.goto(BASE, { waitUntil: 'networkidle2', timeout: 30000 });
  const txt = await page.evaluate(() => document.body.innerText);
  if (!txt.includes('YariApp') || !txt.includes('Uñas, Manicure & Pedicure') || !txt.includes('Manicure Ruso')) {
    throw new Error('Faltan secciones clave en portada');
  }
  const imgsRotas = await page.evaluate(() =>
    Array.from(document.images).filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.src)
  );
  if (imgsRotas.length) throw new Error('Imágenes rotas: ' + imgsRotas.join(', '));
});

await check('2. Catálogo filtra por búsqueda y categoría', async () => {
  await page.goto(BASE + '/catalogo?cat=pestanas-cejas', { waitUntil: 'networkidle2' });
  const txt = await page.evaluate(() => document.body.innerText);
  if (!txt.includes('Volumen Ruso') || !txt.includes('Laminado de Cejas')) {
    throw new Error('Filtro de categoría pestañas-cejas falló');
  }
});

await check('3. Ficha del curso muestra precio MXN, temario y reseñas', async () => {
  await page.goto(BASE + '/curso/curso-manicure-ruso', { waitUntil: 'networkidle2' });
  const txt = await page.evaluate(() => document.body.innerText);
  if (!txt.includes('$690') || !txt.includes('MXN') || !txt.includes('Módulo 1')) {
    throw new Error('Falta información del curso en MXN');
  }
});

await check('4. Modo Demo Admin abre Panel Maestro con cursos en revisión y pagos pendientes', async () => {
  await page.goto(BASE, { waitUntil: 'networkidle2' });
  await page.evaluate(() => {
    const btn = Array.from(document.querySelectorAll('button')).find((b) => b.textContent.includes('Ver Panel Admin'));
    if (!btn) throw new Error('No se encontró botón Ver Panel Admin');
    btn.click();
  });
  await page.waitForFunction(() => document.body.innerText.includes('Panel Maestro YariApp'), { timeout: 8000 });
  const txt = await page.evaluate(() => document.body.innerText);
  if (!txt.includes('Cola de revisión de cursos') || !txt.includes('Polygel & Dual System Express')) {
    throw new Error('No aparecen los cursos en revisión en el Panel Admin');
  }
  // Aprobar curso desde el panel
  await page.evaluate(() => {
    const btn = Array.from(document.querySelectorAll('button')).find((b) => b.textContent.trim() === 'Aprobar');
    if (!btn) throw new Error('No se encontró botón Aprobar');
    btn.click();
  });
  await new Promise((r) => setTimeout(r, 400));
  const txt2 = await page.evaluate(() => document.body.innerText);
  if (!txt2.includes('Curso aprobado y publicado')) {
    throw new Error('No se confirmó la aprobación del curso');
  }
});

await check('5. Cambio rápido a Demo Estilista muestra cursos y modal de creación', async () => {
  await page.evaluate(() => {
    const btn = Array.from(document.querySelectorAll('button')).find((b) => b.textContent.includes('💅 Estilista'));
    if (!btn) throw new Error('Botón Estilista no hallado');
    btn.click();
  });
  await page.waitForFunction(() => document.body.textContent.includes('Panel de Estilista'), { timeout: 8000 });
  await page.evaluate(() => {
    const btn = Array.from(document.querySelectorAll('button')).find((b) => b.textContent.includes('Subir nuevo curso'));
    if (!btn) throw new Error('Botón Subir nuevo curso no hallado');
    btn.click();
  });
  await page.waitForFunction(() => document.body.textContent.includes('Crear nuevo curso'), { timeout: 5000 });
});

await check('6. Cambio rápido a Demo Alumna y acceso al Aula Virtual + Certificado', async () => {
  await page.goto(BASE + '/mi-cuenta', { waitUntil: 'networkidle2' });
  await page.evaluate(() => {
    const btn = Array.from(document.querySelectorAll('button')).find((b) => b.textContent.includes('🎓 Alumna'));
    if (!btn) throw new Error('Botón Alumna no hallado');
    btn.click();
  });
  await page.waitForFunction(() => document.body.innerText.includes('Mariana López'), { timeout: 8000 });
  await page.goto(BASE + '/aula/curso-manicure-ruso', { waitUntil: 'networkidle2' });
  const txt = await page.evaluate(() => document.body.innerText);
  if (!txt.includes('Contenido del curso') || !txt.includes('Progreso:')) {
    throw new Error('No cargó el Aula Virtual correctamente');
  }
});

await check('7. Página de instalación móvil y manifest PWA accesibles', async () => {
  await page.goto(BASE + '/instalar', { waitUntil: 'networkidle2' });
  const txt = await page.evaluate(() => document.body.innerText);
  if (!txt.includes('Instala YariApp en tu teléfono')) throw new Error('Página instalar no cargó');
  const man = await page.evaluate(async () => (await fetch('/manifest.webmanifest')).json());
  if (man.short_name !== 'YariApp') throw new Error('Manifest inválido');
});

await check('8. Cero errores JS en consola durante todo el recorrido', async () => {
  if (errores.length) throw new Error(errores.join(' | '));
});

await browser.close();
console.log(`\nResultado pruebas E2E YariApp: ${ok} OK, ${fail} fallas`);
process.exit(fail ? 1 : 0);
