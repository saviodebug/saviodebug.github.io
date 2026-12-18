// Gera a seção de projetos dos READMEs a partir de src/data/projects.mjs, para o GitHub e o
// portfólio dizerem a mesma coisa. Substitui só o trecho entre os marcadores:
//   <!-- projetos:inicio --> ... <!-- projetos:fim -->
//
// Uso: node scripts/readme.mjs [--perfil <README do perfil>] [--check]
//   sem --perfil: só o README deste repositório
//   --check: não grava; falha se algum README estiver desatualizado
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { areas, ecosystems, projects } from '../src/data/projects.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const check = args.includes('--check');
const profileIndex = args.indexOf('--perfil');
const profilePath = profileIndex >= 0 ? args[profileIndex + 1] : null;

const START = '<!-- projetos:inicio -->';
const END = '<!-- projetos:fim -->';
const SOURCE = { public: 'código aberto', partial: 'parte do código é aberta', private: 'código-fonte privado', closed: 'código fechado' };

/** Ícone de cada projeto: no portfólio fica em assets/images/projects; no perfil, em assets/. */
const ICONS = { 'confereai-logo.webp': 'confereai.webp' };

function title(project) {
  const repo = project.links.find((l) => l.main);
  return repo ? `**[${project.name}](${repo.href})**` : `**${project.name}**`;
}

function extras(project) {
  const parts = project.links
    .filter((l) => !l.main && l.kind !== 'community')
    .map((l) => `[${l.label.pt.charAt(0).toLowerCase()}${l.label.pt.slice(1)}](${l.href})`);
  parts.push(SOURCE[project.source]);
  return parts.join(' · ');
}

export function projectsMarkdown({ iconPath }) {
  const lines = [
    START,
    '',
    '_Seção gerada a partir de `src/data/projects.mjs` do [portfólio](https://github.com/saviodebug/saviodebug.github.io). Não edite à mão._',
    '',
  ];
  for (const eco of ['confereai', 'yoshi']) {
    const info = ecosystems.find((e) => e.id === eco);
    const main = projects.filter((p) => p.ecosystem === eco && !p.secondary);
    const secondary = projects.filter((p) => p.ecosystem === eco && p.secondary);
    lines.push(`### ${info.name}`, '', info.intro.pt, '', '| | Projeto | O que é | Áreas |', '| :---: | :--- | :--- | :--- |');
    for (const p of main) {
      const icon = p.station ? `<img src="${iconPath(p.station.icon)}" width="40" height="40" alt="" />` : '';
      const areaNames = p.areas.map((id) => areas.find((a) => a.id === id).pt).join(', ');
      lines.push(`| ${icon} | ${title(p)}<br><sub>${extras(p)}</sub> | ${p.readme} | ${areaNames} |`);
    }
    lines.push('');
    for (const p of secondary) lines.push(`Também no ecossistema: ${title(p)}, ${p.readme.charAt(0).toLowerCase()}${p.readme.slice(1)}`, '');
  }
  lines.push('Prints, arquitetura e detalhes de cada projeto: <https://saviodebug.github.io/#projetos>.', '', END);
  return lines.join('\n');
}

function update(path, markdown) {
  const current = readFileSync(path, 'utf8');
  const start = current.indexOf(START);
  const end = current.indexOf(END);
  if (start < 0 || end < start) throw new Error(`${path}: marcadores ${START} / ${END} não encontrados`);
  const next = current.slice(0, start) + markdown + current.slice(end + END.length);
  if (next === current) return true;
  if (check) {
    console.error(`desatualizado: ${path} (rode npm run readme)`);
    return false;
  }
  writeFileSync(path, next);
  console.log(`atualizado: ${path}`);
  return true;
}

let ok = update(join(root, 'README.md'), projectsMarkdown({ iconPath: (icon) => `assets/images/projects/${icon}` }));
if (profilePath) ok = update(profilePath, projectsMarkdown({ iconPath: (icon) => `./assets/${ICONS[icon] ?? icon}` })) && ok;
if (!ok) process.exit(1);
if (check) console.log('ok: READMEs em dia');
