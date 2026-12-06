import sharp from 'sharp';
import { readFileSync, existsSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const logoSvg = readFileSync(resolve('brand/logo.svg'));
const resDir = resolve('android/app/src/main/res');

const mipmaps = [
  ['mipmap-mdpi', 48, 108],
  ['mipmap-hdpi', 72, 162],
  ['mipmap-xhdpi', 96, 216],
  ['mipmap-xxhdpi', 144, 324],
  ['mipmap-xxxhdpi', 192, 432]
];

for (const [folder, sz, fg] of mipmaps) {
  const dir = resolve(resDir, folder);
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  await sharp(logoSvg).resize(sz, sz).png().toFile(resolve(dir, 'ic_launcher.png'));
  await sharp(logoSvg).resize(sz, sz).png().toFile(resolve(dir, 'ic_launcher_round.png'));
  await sharp(logoSvg).resize(fg, fg).png().toFile(resolve(dir, 'ic_launcher_foreground.png'));
}

// Splash centrado sobre fondo borgoña YariApp
const splashSizes = [
  ['drawable', 480, 800],
  ['drawable-port-mdpi', 320, 480],
  ['drawable-port-hdpi', 480, 800],
  ['drawable-port-xhdpi', 720, 1280],
  ['drawable-port-xxhdpi', 960, 1600],
  ['drawable-port-xxxhdpi', 1280, 1920],
  ['drawable-land-mdpi', 480, 320],
  ['drawable-land-hdpi', 800, 480],
  ['drawable-land-xhdpi', 1280, 720],
  ['drawable-land-xxhdpi', 1600, 960],
  ['drawable-land-xxxhdpi', 1920, 1280]
];

for (const [folder, w, h] of splashSizes) {
  const dir = resolve(resDir, folder);
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  const logoSide = Math.round(Math.min(w, h) * 0.36);
  const chip = await sharp(logoSvg).resize(logoSide, logoSide).png().toBuffer();
  await sharp({ create: { width: w, height: h, channels: 4, background: { r: 42, g: 14, b: 34, alpha: 1 } } })
    .composite([{ input: chip, gravity: 'center' }])
    .png()
    .toFile(resolve(dir, 'splash.png'));
}

console.log('✓ Iconos y splash screens de Android actualizados con el logo YariApp');
