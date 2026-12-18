// Gera o site publicado a partir de src/:
//   index.html, en/index.html, 404.html, redirecionamentos antigos, sitemap.xml, robots.txt,
//   assets/css/site.css, assets/js/main.js e assets/js/scene.js (Three.js empacotado).
// O GitHub Pages publica a raiz da branch main, então a saída fica versionada na raiz.
//
// Uso: node scripts/build.mjs           gera os arquivos
//      node scripts/build.mjs --check   gera em memória e falha se algo versionado estiver diferente
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';
import { site } from '../src/data/profile.mjs';
import { renderNotFound, renderPage, renderRedirect } from '../src/templates/page.mjs';
import { translator } from '../src/templates/util.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const check = process.argv.includes('--check');
const outputs = new Map();
const hash = (content) => createHash('sha256').update(content).digest('hex').slice(0, 10);
const put = (path, content) => outputs.set(path, content);

async function bundle(entry, options = {}) {
  const result = await esbuild.build({
    entryPoints: [join(root, entry)],
    bundle: true,
    write: false,
    minify: true,
    legalComments: 'eof',
    target: ['es2022', 'chrome111', 'firefox115', 'safari16'],
    charset: 'utf8',
    logLevel: 'silent',
    ...options,
  });
  return result.outputFiles[0].text;
}

// 1. CSS e JS. A cena 3D é um arquivo separado, carregado só quando o main.js decide.
const css = await bundle('src/styles/site.css', { external: ['/assets/*'] });
const sceneJs = await bundle('src/scripts/scene.js', { format: 'esm' });
const sceneUrl = `/assets/js/scene.js?v=${hash(sceneJs)}`;
const mainJs = await bundle('src/scripts/main.js', { format: 'esm', define: { __SCENE_URL__: JSON.stringify(sceneUrl) } });
put('assets/css/site.css', css);
put('assets/js/scene.js', sceneJs);
put('assets/js/main.js', mainJs);

// Tema antes do CSS (evita piscar). Mesmo texto em todas as páginas; o hash entra na CSP.
// Tema antes do CSS e marca da abertura (o nome chega primeiro). Sem JS ou com "reduzir
// movimento", não há abertura; o CSS mostra tudo sozinho depois de 4 s se o main.js falhar.
const themeScript =
  "var d=document.documentElement;d.classList.add('js');try{var t=localStorage.getItem('savio-theme');if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';d.dataset.theme=t}catch(e){}if(!location.hash&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&d.classList.add)d.classList.add('intro-pending')";
const assets = {
  css: `/assets/css/site.css?v=${hash(css)}`,
  mainJs: `/assets/js/main.js?v=${hash(mainJs)}`,
  themeScript,
  themeHash: `sha256-${createHash('sha256').update(themeScript).digest('base64')}`,
};

// 2. Páginas.
const dict = (lang) => JSON.parse(readFileSync(join(root, `src/i18n/${lang}.json`), 'utf8'));
const tPt = translator(dict('pt'), 'pt');
const tEn = translator(dict('en'), 'en');
put('index.html', renderPage({ lang: 'pt', t: tPt, assets }));
put('en/index.html', renderPage({ lang: 'en', t: tEn, assets }));
put('404.html', renderNotFound({ assets, tPt, tEn }));

// Endereços do site antigo (várias páginas) continuam funcionando.
const redirects = { project: '#projetos', skills: '#stack', contact: '#contato' };
for (const [path, anchor] of Object.entries(redirects)) {
  put(`${path}/index.html`, renderRedirect(`/${anchor}`));
  put(`en/${path}/index.html`, renderRedirect(`/en/${anchor}`));
}

// 3. SEO.
put(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${['/', '/en/']
  .map(
    (path) => `  <url>
    <loc>${site.url}${path}</loc>
    <xhtml:link rel="alternate" hreflang="pt-BR" href="${site.url}/"/>
    <xhtml:link rel="alternate" hreflang="en" href="${site.url}/en/"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${site.url}/"/>
  </url>`,
  )
  .join('\n')}
</urlset>
`,
);
put('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`);

// 4. Grava ou confere.
let stale = 0;
for (const [path, content] of outputs) {
  const file = join(root, path);
  if (check) {
    let current = null;
    try {
      current = readFileSync(file, 'utf8');
    } catch {}
    if (current !== content) {
      stale++;
      console.error(`desatualizado: ${path}`);
    }
  } else {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, content);
  }
}
if (check && stale) {
  console.error(`${stale} arquivo(s) gerado(s) diferente(s) do versionado. Rode: npm run build`);
  process.exit(1);
}
console.log(check ? `ok: ${outputs.size} arquivos gerados conferem` : `gerados ${outputs.size} arquivos`);
