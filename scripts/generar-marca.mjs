import sharp from 'sharp';
import { readFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

mkdirSync('public', { recursive: true });
mkdirSync('brand', { recursive: true });

const logoSvg = readFileSync(resolve('brand/logo.svg'));

const targets = [
  ['public/favicon.png', 64],
  ['public/apple-touch-icon.png', 180],
  ['public/icon-192.png', 192],
  ['public/icon-512.png', 512],
  ['brand/YariApp_Logo_Principal.png', 1024],
  ['brand/YariApp_Logo_WhatsApp.png', 512]
];

for (const [out, size] of targets) {
  await sharp(logoSvg).resize(size, size).png({ quality: 95 }).toFile(out);
  console.log('✓', out, `${size}x${size}`);
}

// Generar tarjeta OG 1200x630 profesional para WhatsApp / Instagram / Facebook
const ogSvg = Buffer.from(`
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1200" y2="630" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#3F1332"/>
      <stop offset="55%" stop-color="#240A1C"/>
      <stop offset="100%" stop-color="#140510"/>
    </linearGradient>
    <radialGradient id="gl1" cx="82%" cy="20%" r="48%">
      <stop offset="0%" stop-color="#B84A6A" stop-opacity="0.38"/>
      <stop offset="100%" stop-color="#240A1C" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="gl2" cx="14%" cy="85%" r="45%">
      <stop offset="0%" stop-color="#D4A373" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#240A1C" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="400" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FFF0D1"/>
      <stop offset="50%" stop-color="#E5B982"/>
      <stop offset="100%" stop-color="#C88E52"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <rect width="1200" height="630" fill="url(#gl1)"/>
  <rect width="1200" height="630" fill="url(#gl2)"/>
  <rect x="34" y="34" width="1132" height="562" rx="34" fill="none" stroke="#E5B982" stroke-opacity="0.28" stroke-width="2"/>

  <rect x="440" y="138" width="320" height="40" rx="20" fill="#E5B982" fill-opacity="0.16" stroke="#E5B982" stroke-opacity="0.45"/>
  <text x="600" y="164" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="16" font-weight="700" letter-spacing="2" fill="#F4D7A8">ACADEMIA DE BELLEZA</text>

  <text x="440" y="275" font-family="Georgia, serif" font-size="96" font-weight="700" fill="url(#gold)">YariApp</text>
  <text x="442" y="335" font-family="Segoe UI, Arial, sans-serif" font-size="28" font-weight="600" fill="#F9EFEA">Marketplace de cursos para estilistas</text>
  <text x="442" y="382" font-family="Segoe UI, Arial, sans-serif" font-size="22" fill="#D9C3CD">Uñas · Manicure · Pedicure · Pestañas · Cejas · Cabello · Maquillaje</text>

  <rect x="442" y="428" width="215" height="52" rx="26" fill="#E5B982"/>
  <text x="549" y="461" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="19" font-weight="800" fill="#240A1C">Aprende o Vende</text>

  <text x="688" y="461" font-family="Segoe UI, Arial, sans-serif" font-size="20" font-weight="600" fill="#E5B982">yariapp-ve.web.app</text>
</svg>
`);

const logoChip = await sharp(logoSvg).resize(290, 290).png().toBuffer();
await sharp(ogSvg)
  .composite([{ input: logoChip, top: 170, left: 100 }])
  .jpeg({ quality: 92 })
  .toFile('public/og-image.jpg');

console.log('✓ public/og-image.jpg 1200x630');
