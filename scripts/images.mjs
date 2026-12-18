// Gera as versões otimizadas dos prints (AVIF, WebP e JPEG de reserva) em assets/img/
// a partir dos originais em src/images/. Rodar só quando um print mudar: npm run images
// Também gera a imagem de pré-visualização (Open Graph) a partir de src/images/social-preview.png.
import { existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { projects } from '../src/data/projects.mjs';
import { shotWidths } from '../src/templates/util.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'assets/img');
mkdirSync(out, { recursive: true });

// Recortes aplicados ao original (mesma aparência, só o enquadramento).
const crops = {
  'painel-contingencia': { left: 0, top: 290, width: 1360, height: 540 },
  'tickets-transcript': { left: 0, top: 0, width: 1366, height: 395 },
  'confereai-analise': { left: 0, top: 40, width: 1280, height: 730 },
  'confereai-site': { left: 0, top: 0, width: 1366, height: 600 },
};

for (const shot of projects.flatMap((p) => p.shots)) {
  const source = join(root, 'src/images', `${shot.file}.png`);
  let base = sharp(source);
  if (crops[shot.file]) base = base.extract(crops[shot.file]);
  const buffer = await base.png().toBuffer();
  const meta = await sharp(buffer).metadata();
  if (meta.width !== shot.width || meta.height !== shot.height) {
    throw new Error(`${shot.file}: tamanho real ${meta.width}x${meta.height}, dados dizem ${shot.width}x${shot.height}`);
  }
  for (const width of shotWidths(shot)) {
    const resized = sharp(buffer).resize({ width });
    await resized
      .clone()
      .avif({ quality: 55, effort: 6 })
      .toFile(join(out, `${shot.file}-${width}.avif`));
    await resized
      .clone()
      .webp({ quality: 78, effort: 6 })
      .toFile(join(out, `${shot.file}-${width}.webp`));
    if (width === Math.max(...shotWidths(shot))) {
      await resized
        .clone()
        .jpeg({ quality: 80, mozjpeg: true })
        .toFile(join(out, `${shot.file}-${width}.jpg`));
    }
  }
  console.log(`ok ${shot.file}`);
}

const preview = join(root, 'src/images/social-preview.png');
if (existsSync(preview)) {
  await sharp(preview)
    .resize(1200, 630, { fit: 'cover', position: 'top' })
    .png({ palette: true, quality: 85, effort: 10 })
    .toFile(join(out, 'social-preview.png'));
  console.log('ok social-preview');
}
