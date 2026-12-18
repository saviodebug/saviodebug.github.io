// Servidor local para ver o site como o GitHub Pages serve: gzip nos textos, 404.html próprio,
// pasta/index.html. Só escuta em 127.0.0.1. Uso: node scripts/serve.mjs [pasta] [porta]

import { readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';

const raiz = resolve(process.argv[2] || '.');
const porta = Number(process.argv[3] || 4400);
const tipos = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.json': 'application/json',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml',
  '.webmanifest': 'application/manifest+json',
};
const texto = /^(text\/|application\/(json|xml|manifest)|image\/svg)/;

function enviar(req, res, status, arquivo) {
  const tipo = tipos[extname(arquivo)] || 'application/octet-stream';
  let corpo = readFileSync(arquivo);
  const cab = { 'Content-Type': tipo, 'Cache-Control': 'max-age=600' };
  if (texto.test(tipo) && /gzip/.test(req.headers['accept-encoding'] || '')) {
    corpo = gzipSync(corpo);
    cab['Content-Encoding'] = 'gzip';
  }
  cab['Content-Length'] = corpo.length;
  res.writeHead(status, cab);
  res.end(req.method === 'HEAD' ? undefined : corpo);
}

createServer((req, res) => {
  let caminho;
  try {
    caminho = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  } catch {
    res.writeHead(400);
    return res.end();
  }
  let arquivo = normalize(join(raiz, caminho));
  if (!arquivo.startsWith(raiz)) {
    res.writeHead(403);
    return res.end();
  }
  try {
    if (statSync(arquivo).isDirectory()) {
      if (!caminho.endsWith('/')) {
        res.writeHead(301, { Location: `${caminho}/` });
        return res.end();
      }
      arquivo = join(arquivo, 'index.html');
    }
    statSync(arquivo);
    return enviar(req, res, 200, arquivo);
  } catch {
    try {
      return enviar(req, res, 404, join(raiz, '404.html'));
    } catch {
      res.writeHead(404);
      res.end('404');
    }
  }
}).listen(porta, '127.0.0.1', () => console.log(`servindo ${raiz} em http://127.0.0.1:${porta}`));
