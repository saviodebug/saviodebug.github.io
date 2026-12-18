// Testes do site gerado: build em dia, i18n completo, links, dados sensíveis e acessibilidade básica.
// Rodam sem rede: npm test
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { edges, nodes, scenarios } from '../src/data/architecture.mjs';
import { contacts, stackGroups } from '../src/data/profile.mjs';
import { areas, ecosystems, projects } from '../src/data/projects.mjs';
import { shotWidths } from '../src/templates/util.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (path) => readFileSync(join(root, path), 'utf8');
const PAGES = ['index.html', 'en/index.html', '404.html'];
const REDIRECTS = ['project', 'skills', 'contact'].flatMap((p) => [`${p}/index.html`, `en/${p}/index.html`]);

function node(script, ...args) {
  return spawnSync(process.execPath, [join(root, script), ...args], { cwd: root, encoding: 'utf8' });
}

test('arquivos gerados versionados batem com src/ (npm run build)', () => {
  const result = node('scripts/build.mjs', '--check');
  assert.equal(result.status, 0, result.stderr);
});

test('seção de projetos do README em dia (npm run readme)', () => {
  const result = node('scripts/readme.mjs', '--check');
  assert.equal(result.status, 0, result.stderr);
});

function keys(object, prefix = '') {
  return Object.entries(object).flatMap(([key, value]) =>
    value && typeof value === 'object' && !Array.isArray(value) ? keys(value, `${prefix}${key}.`) : [`${prefix}${key}`],
  );
}

test('i18n: pt.json e en.json têm as mesmas chaves, todas preenchidas', () => {
  const pt = JSON.parse(read('src/i18n/pt.json'));
  const en = JSON.parse(read('src/i18n/en.json'));
  assert.deepEqual(keys(pt).sort(), keys(en).sort());
  for (const [name, dict] of [
    ['pt', pt],
    ['en', en],
  ]) {
    for (const key of keys(dict)) {
      const value = key.split('.').reduce((n, k) => n[k], dict);
      assert.ok(typeof value === 'string' && value.trim(), `${name}: ${key} vazio`);
    }
  }
});

/** Percorre os dados e confere todo campo { pt, en }. */
function checkBilingual(value, path) {
  if (Array.isArray(value)) return value.forEach((item, i) => checkBilingual(item, `${path}[${i}]`));
  if (!value || typeof value !== 'object') return;
  if ('pt' in value && 'en' in value) {
    assert.equal(typeof value.pt, typeof value.en, `${path}: tipos diferentes`);
    if (Array.isArray(value.pt)) {
      assert.equal(value.pt.length, value.en.length, `${path}: listas de tamanhos diferentes`);
      value.pt.concat(value.en).forEach((item) => assert.ok(item.trim(), `${path}: item vazio`));
    } else if (typeof value.pt === 'string') {
      assert.equal(Boolean(value.pt.trim()), Boolean(value.en.trim()), `${path}: preenchido só numa língua`);
    }
    return;
  }
  for (const [key, child] of Object.entries(value)) checkBilingual(child, `${path}.${key}`);
}

test('i18n: dados dos projetos, áreas, ecossistemas e diagrama nas duas línguas', () => {
  checkBilingual(projects, 'projects');
  checkBilingual(areas, 'areas');
  checkBilingual(
    ecosystems.map((e) => e.intro),
    'ecosystems',
  );
  checkBilingual({ nodes, scenarios }, 'architecture');
  for (const p of projects) {
    for (const field of ['status', 'headline', 'summary', 'role', 'short']) assert.ok(p[field].pt && p[field].en, `${p.id}.${field}`);
  }
});

test('páginas PT e EN têm a mesma estrutura', () => {
  const ids = (html) => [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(ids(read('index.html')), ids(read('en/index.html')));
});

test('dados: áreas, ecossistemas e tecnologias existem e são usados', () => {
  const areaIds = new Set(areas.map((a) => a.id));
  const ids = new Set();
  for (const p of projects) {
    assert.ok(!ids.has(p.id), `id repetido: ${p.id}`);
    ids.add(p.id);
    assert.ok(
      ecosystems.some((e) => e.id === p.ecosystem),
      `${p.id}: ecossistema`,
    );
    p.areas.forEach((a) => assert.ok(areaIds.has(a), `${p.id}: área ${a}`));
    if (p.source === 'private') assert.ok(!p.links.some((l) => l.kind === 'github'), `${p.id}: privado com link de repositório`);
  }
  for (const area of areas)
    assert.ok(
      projects.some((p) => p.areas.includes(area.id)),
      `área sem projeto: ${area.id}`,
    );
  const tech = new Set(projects.flatMap((p) => p.tech));
  for (const group of stackGroups) group.items.forEach((item) => assert.ok(tech.has(item), `stack sem projeto que use: ${item}`));
  for (const n of nodes) if (n.project) assert.ok(ids.has(n.project), `diagrama: ${n.id}`);
  for (const e of edges) assert.ok(nodes.some((n) => n.id === e.from) && nodes.some((n) => n.id === e.to), `ligação ${e.id}`);
  for (const e of edges)
    e.scenarios.forEach((s) =>
      assert.ok(
        scenarios.some((x) => x.id === s),
        `cenário ${s}`,
      ),
    );
});

test('prints: todas as variantes existem (npm run images)', () => {
  for (const shot of projects.flatMap((p) => p.shots)) {
    const widths = shotWidths(shot);
    for (const w of widths)
      for (const ext of ['avif', 'webp']) assert.ok(existsSync(join(root, `assets/img/${shot.file}-${w}.${ext}`)), `${shot.file}-${w}.${ext}`);
    assert.ok(existsSync(join(root, `assets/img/${shot.file}-${Math.max(...widths)}.jpg`)), `${shot.file} jpg`);
  }
});

const EXTERNAL_HOSTS = new Set([
  'github.com',
  'www.linkedin.com',
  'www.instagram.com',
  'discord.gg',
  'confereai-site.vercel.app',
  'saviodebug.github.io',
  'schema.org',
  'www.sitemaps.org',
  'www.w3.org',
]);

test('links internos existem; externos são https e de domínios esperados', () => {
  for (const page of [...PAGES, ...REDIRECTS]) {
    const html = read(page);
    const pageIds = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
    const refs = [
      ...[...html.matchAll(/\s(?:href|src|content)="([^"]+)"/g)].map((m) => m[1]),
      ...[...html.matchAll(/\ssrcset="([^"]+)"/g)].flatMap((m) => m[1].split(',').map((part) => part.trim().split(' ')[0])),
    ];
    for (const raw of refs) {
      const ref = raw.replace(/&amp;/g, '&');
      if (ref.startsWith('mailto:')) {
        assert.equal(ref, `mailto:${contacts.email}`, `${page}: e-mail inesperado`);
      } else if (/^https?:\/\//.test(ref)) {
        const url = new URL(ref);
        assert.equal(url.protocol, 'https:', `${page}: ${ref}`);
        assert.ok(EXTERNAL_HOSTS.has(url.host), `${page}: domínio inesperado ${url.host}`);
      } else if (/^#[0-9a-f]{3,8}$/i.test(ref)) {
        // cor (theme-color), não âncora
      } else if (ref.startsWith('#')) {
        if (ref.length > 1) assert.ok(pageIds.has(ref.slice(1)), `${page}: âncora ${ref}`);
      } else if (ref.startsWith('/')) {
        const [path, hash] = ref.split('#');
        const clean = path.split('?')[0];
        const file = join(root, clean.endsWith('/') ? `${clean}index.html` : clean);
        assert.ok(existsSync(file), `${page}: ${ref} não existe`);
        if (hash && clean.endsWith('/')) assert.match(readFileSync(file, 'utf8'), new RegExp(`id="${hash}"`), `${page}: ${ref}`);
      }
    }
  }
});

function files(dir) {
  return readdirSync(join(root, dir)).flatMap((name) => {
    const path = `${dir}/${name}`;
    return statSync(join(root, path)).isDirectory() ? files(path) : [path];
  });
}

// Padrões que não podem aparecer no que é publicado nem nas fontes do site.
const SENSITIVE = [
  ['IP privado 10.x', /(?<![\d.])10\.\d{1,3}\.\d{1,3}\.\d{1,3}(?![\d.])/],
  ['IP privado 192.168', /\b192\.168\.\d{1,3}\.\d{1,3}\b/],
  ['IP privado 172.16-31', /\b172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}\b/],
  ['IP CGNAT/Tailscale', /\b100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.\d{1,3}\.\d{1,3}\b/],
  ['telefone', /(\+55[\s-]?)?\(?\b\d{2}\)?[\s-]?9\d{4}[\s-]?\d{4}\b/],
  ['WhatsApp', /wa\.me|api\.whatsapp|whatsapp\.com\/send/i],
  ['token do GitHub', /\b(ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}/],
  ['chave de API', /\bsk-[A-Za-z0-9]{20,}|\bAKIA[0-9A-Z]{16}\b|\bAIza[0-9A-Za-z_-]{30,}|\bxox[abp]-[A-Za-z0-9-]{10,}/],
  ['token do Discord', /\b[MN][A-Za-z\d]{23,25}\.[\w-]{6}\.[\w-]{27,}\b/],
  ['chave privada', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ['URL de banco com senha', /\b(postgres(ql)?|mysql|mongodb(\+srv)?|redis):\/\/[^\s:@/]+:[^\s@/]+@/i],
  ['ID do Discord', /(?<![\w.#-])\d{17,20}(?![\w.-])/],
  ['container numerado', /\bCT\s?\d{3}\b/],
  ['domínio interno', /\.(lan|local|internal|home\.arpa)\b|\bpve\d*\./i],
  ['caminho de usuário', /C:\\Users\\|\/home\/[a-z]/i],
];

test('nenhum dado sensível no site gerado nem nas fontes', () => {
  const targets = [
    ...PAGES,
    ...REDIRECTS,
    'sitemap.xml',
    'robots.txt',
    'README.md',
    ...files('assets/css'),
    'assets/js/main.js',
    ...files('src').filter((f) => /\.(mjs|js|json|css)$/.test(f)),
  ];
  for (const file of targets) {
    const text = read(file);
    for (const [name, pattern] of SENSITIVE) {
      const match = text.match(pattern);
      assert.ok(!match, `${name} em ${relative(root, join(root, file))}: "${match?.[0]}"`);
    }
  }
  // O bundle do Three.js tem números longos legítimos; nele, só os padrões de segredo.
  const scene = read('assets/js/scene.js');
  const secrets = SENSITIVE.filter(([name]) => !['telefone', 'ID do Discord', 'container numerado', 'domínio interno'].includes(name));
  for (const [name, pattern] of secrets) assert.ok(!pattern.test(scene), `${name} em scene.js`);
});

test('acessibilidade básica das páginas', () => {
  for (const page of PAGES) {
    const html = read(page);
    assert.match(html, /<html lang="(pt-BR|en)"/, `${page}: lang`);
    assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, `${page}: um h1`);
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(new Set(ids).size, ids.length, `${page}: id repetido`);
    for (const img of html.match(/<img\b[^>]*>/g) || []) {
      assert.match(img, /\salt="/, `${page}: img sem alt`);
      assert.match(img, /\swidth="\d+"/, `${page}: img sem width`);
      assert.match(img, /\sheight="\d+"/, `${page}: img sem height`);
    }
    for (const button of html.match(/<button\b[^>]*>[\s\S]*?<\/button>/g) || []) {
      assert.ok(button.replace(/<[^>]+>/g, '').trim(), `${page}: botão sem texto`);
    }
    for (const link of html.match(/<a\b[^>]*target="_blank"[^>]*>/g) || []) assert.match(link, /rel="noopener/, `${page}: target sem noopener`);
  }
  for (const page of ['index.html', 'en/index.html']) {
    const html = read(page);
    assert.match(html, /<link rel="canonical" href="https:\/\/saviodebug\.github\.io\/(en\/)?">/);
    for (const lang of ['pt-BR', 'en', 'x-default']) assert.match(html, new RegExp(`hreflang="${lang}"`), `${page}: hreflang ${lang}`);
    assert.match(html, /property="og:image" content="https:\/\/saviodebug\.github\.io\/assets\/img\/social-preview\.png"/);
  }
});

test('contatos: só os profissionais já publicados, sem telefone', () => {
  assert.deepEqual(contacts.links.map((l) => l.id).sort(), ['github', 'instagram', 'linkedin']);
  assert.match(contacts.email, /^[^@\s]+@[^@\s]+$/);
});
