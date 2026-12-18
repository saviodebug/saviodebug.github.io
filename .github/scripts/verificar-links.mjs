// Confere links internos do site sem rede: arquivos citados em href/src/srcset/url() e
// âncoras (#id) que apontam para páginas do próprio site.
// Uso: node .github/scripts/verificar-links.mjs [pasta]   (sai com 1 se houver link quebrado)
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, posix, relative, resolve } from "node:path";

const raiz = resolve(process.argv[2] || ".");
const ignorar = new Set([".git", "node_modules", "vendor"]);
const arquivos = [];
(function andar(pasta) {
  for (const nome of readdirSync(pasta)) {
    if (ignorar.has(nome)) continue;
    const caminho = join(pasta, nome);
    if (statSync(caminho).isDirectory()) andar(caminho);
    else if (/\.(html|css)$/.test(nome)) arquivos.push(caminho);
  }
})(raiz);

const idsPorPagina = new Map();
function ids(pagina) {
  if (!idsPorPagina.has(pagina)) {
    const html = readFileSync(pagina, "utf8");
    idsPorPagina.set(pagina, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1])));
  }
  return idsPorPagina.get(pagina);
}
function paraArquivo(url, origem) {
  const caminho = url.startsWith("/") ? join(raiz, url) : join(dirname(origem), url);
  if (existsSync(caminho) && statSync(caminho).isDirectory()) return join(caminho, "index.html");
  return caminho;
}

const erros = [];
let total = 0;
for (const arquivo of arquivos) {
  const texto = readFileSync(arquivo, "utf8");
  const urls = [];
  if (arquivo.endsWith(".html")) {
    for (const m of texto.matchAll(/\s(?:href|src)="([^"]*)"/g)) urls.push(m[1]);
    for (const m of texto.matchAll(/\ssrcset="([^"]*)"/g)) m[1].split(",").forEach(p => urls.push(p.trim().split(/\s+/)[0]));
    for (const m of texto.matchAll(/http-equiv="refresh" content="\d+;\s*url=([^"]+)"/g)) urls.push(m[1]);
    for (const m of texto.matchAll(/location\.replace\("([^"]+)"\)/g)) urls.push(m[1]);
  }
  for (const m of texto.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)) urls.push(m[1]);
  for (const bruto of urls) {
    if (!bruto || /^(https?:|mailto:|tel:|data:|javascript:)/i.test(bruto)) continue;
    total++;
    const [semHash, ancora] = bruto.split("#");
    const limpo = semHash.split("?")[0];
    const alvo = limpo ? paraArquivo(decodeURI(limpo), arquivo) : arquivo;
    const onde = relative(raiz, arquivo).split("\\").join(posix.sep);
    if (!existsSync(alvo)) { erros.push(`${onde}: arquivo não existe: ${bruto}`); continue; }
    if (ancora && alvo.endsWith(".html") && !ids(alvo).has(ancora)) erros.push(`${onde}: âncora não existe: ${bruto}`);
  }
}
console.log(`${arquivos.length} arquivos, ${total} links internos conferidos, ${erros.length} quebrados`);
erros.forEach(e => console.log("  " + e));
process.exit(erros.length ? 1 : 0);
