// Página principal (uma por idioma). Recebe dados e textos; devolve HTML pronto.
import { edges, nodes, scenarios } from '../data/architecture.mjs';
import { contacts, cubeFaces, experience, site, stackGroups, studying } from '../data/profile.mjs';
import { areas, ecosystems, projects } from '../data/projects.mjs';
import { ARROW, esc, extLink, GITHUB_ICON, html, pick, picture, shotWidths } from './util.mjs';

const SOURCE_KEY = { public: 'projects.public', partial: 'projects.partial', private: 'projects.private', closed: 'projects.closed' };

/** Projetos onde cada tecnologia aparece (para a seção de stack). */
export function usedIn(tech, lang = 'pt') {
  return projects.filter((p) => p.tech.includes(tech)).map((p) => pick(p.short, lang));
}

function head({ lang, t, assets, otherLang }) {
  const loc = site.locales[lang];
  const url = site.url + loc.path;
  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: site.fullName,
    alternateName: site.name,
    url,
    jobTitle: t('meta.jobTitle'),
    worksFor: { '@type': 'Organization', name: 'Elastri Engenharia' },
    alumniOf: { '@type': 'CollegeOrUniversity', name: 'UNIVALI' },
    sameAs: contacts.links.filter((l) => l.id !== 'instagram').map((l) => l.href),
  };
  return html([
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">',
    `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' '${assets.themeHash}'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'">`,
    `<title>${esc(t('meta.title'))}</title>`,
    `<meta name="description" content="${esc(t('meta.description'))}">`,
    '<meta name="color-scheme" content="dark light">',
    '<meta name="theme-color" content="#050913">',
    `<link rel="canonical" href="${url}">`,
    `<link rel="alternate" hreflang="pt-BR" href="${site.url}/">`,
    `<link rel="alternate" hreflang="en" href="${site.url}/en/">`,
    `<link rel="alternate" hreflang="x-default" href="${site.url}/">`,
    '<meta property="og:type" content="website">',
    `<meta property="og:site_name" content="${esc(site.name)}">`,
    `<meta property="og:title" content="${esc(t('meta.title'))}">`,
    `<meta property="og:description" content="${esc(t('meta.description'))}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:locale" content="${t('meta.ogLocale')}">`,
    `<meta property="og:locale:alternate" content="${otherLang === 'en' ? 'en_US' : 'pt_BR'}">`,
    `<meta property="og:image" content="${site.url}${site.ogImage}">`,
    `<meta property="og:image:width" content="${site.ogImageSize.width}">`,
    `<meta property="og:image:height" content="${site.ogImageSize.height}">`,
    `<meta property="og:image:alt" content="${esc(t('meta.ogImageAlt'))}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    `<script>${assets.themeScript}</script>`,
    '<link rel="icon" href="/favicon.svg" type="image/svg+xml">',
    '<link rel="preload" href="/assets/fonts/instrument-sans.woff2" as="font" type="font/woff2" crossorigin>',
    `<link rel="stylesheet" href="${assets.css}">`,
    `<script type="application/ld+json">${JSON.stringify(person)}</script>`,
    `<script type="module" src="${assets.mainJs}"></script>`,
    '</head>',
  ]);
}

function header({ lang, t }) {
  const nav = ['projects:projetos', 'architecture:arquitetura', 'stack:stack', 'about:sobre', 'contact:contato']
    .map((pair) => pair.split(':'))
    .map(([key, id]) => `<a href="#${id}">${esc(t(`nav.${key}`))}</a>`)
    .join('');
  const langLinks = ['pt', 'en']
    .map((code) => {
      const loc = site.locales[code];
      const current = code === lang ? ' aria-current="page"' : '';
      return `<a href="${loc.path}" hreflang="${loc.lang}" lang="${loc.lang}"${current}>${code.toUpperCase()}</a>`;
    })
    .join('<span aria-hidden="true">/</span>');
  return html([
    '<header class="site-header">',
    `<a class="skip-link" href="#main">${esc(t('a11y.skip'))}</a>`,
    '<div class="header-inner">',
    `<a class="brand" href="#inicio"><span class="brand-symbol" aria-hidden="true">s<span>j</span><i>_</i></span><span class="brand-label">Savio Junior<span class="sr-only">, </span><span class="brand-sub">software &amp; TI</span></span></a>`,
    `<nav class="desktop-nav" aria-label="${esc(t('a11y.mainNav'))}">${nav}</nav>`,
    '<div class="header-actions">',
    `<button class="pill-toggle theme-toggle" type="button" role="switch" aria-checked="true" data-dark="${esc(t('header.themeDark'))}" data-light="${esc(t('header.themeLight'))}" hidden><span class="toggle-dot" aria-hidden="true"></span><span class="sr-only">${lang === 'pt' ? 'Tema ' : 'Theme '}</span><span class="toggle-text">${esc(t('header.themeDark'))}</span></button>`,
    `<div class="language-switch" role="group" aria-label="${esc(t('a11y.language'))}">${langLinks}</div>`,
    `<a class="header-github" href="https://github.com/saviodebug" target="_blank" rel="noopener noreferrer">${GITHUB_ICON}<span class="sr-only">GitHub (${esc(t('a11y.newTab'))})</span></a>`,
    `<button class="menu-toggle" type="button" aria-expanded="false" aria-controls="mobile-nav" data-open="${esc(t('a11y.openMenu'))}" data-close="${esc(t('a11y.closeMenu'))}"><span class="sr-only">${esc(t('a11y.openMenu'))}</span><span class="bar" aria-hidden="true"></span><span class="bar" aria-hidden="true"></span></button>`,
    '</div></div>',
    `<nav class="mobile-nav" id="mobile-nav" aria-label="${esc(t('a11y.mobileNav'))}">${nav}</nav>`,
    '</header>',
  ]);
}

function world({ t }) {
  return html([
    '<div class="world" aria-hidden="true">',
    '<img class="world-poster" src="/assets/images/code-sculpture.svg" alt="" width="800" height="800" decoding="async">',
    '<div class="world-scene" id="scene"></div>',
    '</div>',
    `<p class="sr-only" id="scene-description">${esc(t('hero.sceneLabel'))}</p>`,
  ]);
}

function hero({ t }) {
  return html([
    '<section class="hero" id="inicio" aria-labelledby="hero-title">',
    '<div class="wrap hero-inner">',
    `<p class="eyebrow"><span class="status-dot" aria-hidden="true"></span>${esc(t('hero.kicker'))}</p>`,
    '<h1 id="hero-title" tabindex="-1">Savio<br>Junior<span class="name-dot">.</span></h1>',
    '<div class="hero-text">',
    `<p class="hero-lead">${esc(t('hero.lead'))}</p>`,
    `<p class="hero-detail">${esc(t('hero.detail'))}</p>`,
    '<div class="hero-actions">',
    `<a class="button button-primary" href="#projetos">${esc(t('hero.ctaProjects'))} ${ARROW}</a>`,
    `<a class="button button-quiet" href="#contato">${esc(t('hero.ctaContact'))}</a>`,
    '</div></div>',
    `<a class="scroll-hint" href="#projetos"><span>${esc(t('hero.scroll'))}</span><span aria-hidden="true">↓</span></a>`,
    '</div></section>',
  ]);
}

function sourceBadge(project, t) {
  return `<span class="badge badge-${project.source}">${esc(t(SOURCE_KEY[project.source]))}</span>`;
}

function projectLinks(project, lang, t) {
  const links = project.links.map((link) =>
    extLink(link.href, pick(link.label, lang), t, `text-link${link.kind === 'github' || link.kind === 'docs' ? '' : ' secondary'}`),
  );
  return links.length ? `<div class="project-links">${links.join('')}</div>` : '';
}

function list(items) {
  return items.length ? `<ul>${items.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>` : '';
}

function details(project, lang, t) {
  const blocks = [
    pick(project.problem, lang) && `<h4>${esc(t('projects.problem'))}</h4><p>${esc(pick(project.problem, lang))}</p>`,
    project.features[lang].length && `<h4>${esc(t('projects.features'))}</h4>${list(project.features[lang])}`,
    `<h4>${esc(t('projects.role'))}</h4><p>${esc(pick(project.role, lang))}</p>`,
    project.challenges[lang].length && `<h4>${esc(t('projects.challenges'))}</h4>${list(project.challenges[lang])}`,
    project.demo && `<h4>${esc(t('projects.demo'))}</h4><p>${esc(pick(project.demo, lang))}</p>`,
  ];
  return `<details class="project-details"><summary>${esc(t('projects.details'))}<span class="summary-icon" aria-hidden="true"></span></summary><div class="details-body">${html(blocks)}</div></details>`;
}

function media(project, lang, t) {
  if (project.shots.length) {
    const figures = project.shots
      .map(
        (shot, index) =>
          `<figure class="shot shot-${index}"><a href="/assets/img/${shot.file}-${Math.max(...shotWidths(shot))}.webp" target="_blank" rel="noopener" aria-label="${esc(`${t('projects.openImage')}: ${pick(shot.caption, lang)}`)}">${picture(shot, lang)}</a><figcaption>${esc(pick(shot.caption, lang))}</figcaption></figure>`,
      )
      .join('');
    return `<div class="project-media"><p class="media-label mono">${esc(t('projects.shotsLabel'))}</p><div class="shots">${figures}</div></div>`;
  }
  const icon = project.station
    ? `<img src="/assets/images/projects/${project.station.icon}" alt="" width="96" height="96" loading="lazy" decoding="async">`
    : '';
  return `<div class="project-media project-art">${icon}<div class="art-tags mono" aria-hidden="true">${project.tech
    .slice(0, 3)
    .map((x) => `<span>${esc(x)}</span>`)
    .join('')}</div></div>`;
}

function projectArticle(project, lang, t, index) {
  const areaNames = project.areas
    .map((id) =>
      pick(
        areas.find((a) => a.id === id),
        lang,
      ),
    )
    .join(' · ');
  const station = project.station ? ` data-station="${project.station.shape}" data-icon="/assets/images/projects/${project.station.icon}"` : '';
  return html([
    `<article class="project" id="project-${project.id}" data-areas="${project.areas.join(' ')}"${station} aria-labelledby="project-${project.id}-title">`,
    '<div class="project-copy">',
    `<p class="project-meta mono"><span class="project-index">${String(index).padStart(2, '0')}</span><span>${esc(areaNames)}</span></p>`,
    `<h3 id="project-${project.id}-title">${esc(project.name)}</h3>`,
    `<p class="project-headline">${esc(pick(project.headline, lang))}</p>`,
    `<p class="project-summary">${esc(pick(project.summary, lang))}</p>`,
    `<p class="project-status">${sourceBadge(project, t)}<span>${esc(pick(project.status, lang))}</span></p>`,
    `<ul class="tags" aria-label="${esc(t('projects.tech'))}">${project.tech.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`,
    projectLinks(project, lang, t),
    details(project, lang, t),
    '</div>',
    media(project, lang, t),
    '</article>',
  ]);
}

function secondaryCard(project, lang, t) {
  return html([
    `<li class="mini-card" id="project-${project.id}" data-areas="${project.areas.join(' ')}">`,
    `<h4>${esc(project.name)}</h4>`,
    `<p>${esc(pick(project.summary, lang))}</p>`,
    `<p class="mini-status">${sourceBadge(project, t)}<span>${esc(pick(project.status, lang))}</span></p>`,
    projectLinks(project, lang, t),
    '</li>',
  ]);
}

function projectsSection({ lang, t }) {
  let index = 0;
  const blocks = ['confereai', 'yoshi', 'site'].map((ecoId) => {
    const eco = ecosystems.find((e) => e.id === ecoId);
    const main = projects.filter((p) => p.ecosystem === ecoId && !p.secondary);
    const extra = projects.filter((p) => p.ecosystem === ecoId && p.secondary);
    const name = lang === 'pt' ? eco.name : eco.nameEn;
    const parts =
      main.length > 1
        ? `<ol class="eco-parts" aria-label="${esc(name)}">${main.map((p) => `<li><a href="#project-${p.id}">${esc(p.name)}</a></li>`).join('')}</ol>`
        : '';
    const articles = main.map((p) => projectArticle(p, lang, t, ++index)).join('');
    const minis = extra.length
      ? `<div class="eco-extra">${main.length ? `<h4 class="mono">${esc(t('projects.alsoTitle'))}</h4>` : ''}<ul class="mini-list">${extra.map((p) => secondaryCard(p, lang, t)).join('')}</ul></div>`
      : '';
    const heading =
      main.length > 1 ? `<header class="eco-header"><h3 class="eco-title">${esc(name)}</h3><p>${esc(pick(eco.intro, lang))}</p>${parts}</header>` : '';
    return `<div class="ecosystem eco-${ecoId}" id="eco-${ecoId}">${heading}${articles}${minis}</div>`;
  });
  const filters = [`<button type="button" data-area="all" aria-pressed="true">${esc(t('projects.all'))}</button>`]
    .concat(areas.map((a) => `<button type="button" data-area="${a.id}" aria-pressed="false">${esc(pick(a, lang))}</button>`))
    .join('');
  return html([
    '<section class="projects" id="projetos" aria-labelledby="projects-title"><div class="wrap">',
    `<div class="section-heading"><p class="eyebrow">${esc(t('projects.eyebrow'))}</p><h2 id="projects-title"><span class="line">${esc(t('projects.title'))}</span></h2><p class="section-intro">${esc(t('projects.intro'))}</p></div>`,
    `<div class="project-toolbar" hidden><div class="area-filters" role="group" aria-label="${esc(t('projects.filterLabel'))}">${filters}</div><p class="project-count mono" role="status" aria-live="polite" data-one="${esc(t('projects.countOne'))}" data-many="${esc(t('projects.countMany'))}" data-empty="${esc(t('projects.empty'))}"></p></div>`,
    blocks.join(''),
    '</div></section>',
  ]);
}

function edgePath(edge) {
  const a = nodes.find((n) => n.id === edge.from);
  const b = nodes.find((n) => n.id === edge.to);
  if (edge.curve === 'bottom') return `M${a.x} ${a.y + 32} C ${a.x} 600, ${b.x} 600, ${b.x} ${b.y + 32}`;
  return `M${a.x} ${a.y} L${b.x} ${b.y}`;
}

function architectureSection({ lang, t }) {
  const edgeSvg = edges.map((e) => `<path class="edge" id="edge-${e.id}" data-scenarios="${e.scenarios.join(' ')}" d="${edgePath(e)}"/>`).join('');
  const bot = nodes.find((n) => n.id === 'bot');
  const homeBox = `<g class="zone"><rect x="${bot.x - bot.w / 2 - 22}" y="${bot.y - 58}" width="${bot.w + 44}" height="108" rx="18"/><text x="${bot.x + bot.w / 2 + 12}" y="${bot.y - 40}" text-anchor="end">${esc(t('arch.home'))} · Proxmox</text></g>`;
  const nodeSvg = nodes
    .map((n) => {
      const body = `<rect x="${n.x - n.w / 2}" y="${n.y - 30}" width="${n.w}" height="60" rx="14"/><text class="node-label" x="${n.x}" y="${n.y - 4}">${esc(pick(n.label, lang))}</text><text class="node-sub" x="${n.x}" y="${n.y + 16}">${esc(pick(n.sub, lang))}</text><text class="node-down" x="${n.x}" y="${n.y + 48}">${esc(t('arch.down'))}</text>`;
      return n.project ? `<a class="node" data-node="${n.id}" href="#project-${n.project}">${body}</a>` : `<g class="node" data-node="${n.id}">${body}</g>`;
    })
    .join('');
  const buttons = scenarios
    .map(
      (s, i) => `<button type="button" data-scenario="${s.id}" data-down="${s.down.join(' ')}" aria-pressed="${i === 0}">${esc(pick(s.label, lang))}</button>`,
    )
    .join('');
  const steps = scenarios
    .map((s, i) => `<ol class="arch-steps" data-steps="${s.id}"${i === 0 ? '' : ' hidden'}>${s.steps[lang].map((x) => `<li>${esc(x)}</li>`).join('')}</ol>`)
    .join('');
  return html([
    '<section class="architecture" id="arquitetura" aria-labelledby="arch-title"><div class="wrap">',
    `<div class="section-heading"><p class="eyebrow">${esc(t('arch.eyebrow'))}</p><h2 id="arch-title"><span class="line">${esc(t('arch.title'))}</span></h2><p class="section-intro">${esc(t('arch.intro'))}</p></div>`,
    '<div class="arch-layout">',
    `<div class="arch-controls" role="group" aria-label="${esc(t('arch.scenarios'))}" hidden>${buttons}</div>`,
    `<div class="arch-figure" role="region" aria-label="${esc(t('arch.diagramLabel'))}" tabindex="0"><svg class="arch-svg" viewBox="0 0 1000 600" role="img" aria-labelledby="arch-svg-title" data-scenario="normal"><title id="arch-svg-title">${esc(t('arch.diagramLabel'))}</title>${homeBox}<g class="edges">${edgeSvg}</g><g class="nodes">${nodeSvg}</g></svg></div>`,
    `<div class="arch-caption" aria-live="polite">${steps}</div>`,
    '</div></div></section>',
  ]);
}

function stackSection({ lang, t }) {
  const groups = stackGroups
    .map(
      (g) =>
        `<article class="stack-group"><h3>${esc(pick(g.title, lang))}</h3><ul>${g.items
          .map(
            (item) =>
              `<li><span class="tech-name">${esc(item)}</span><span class="tech-used"><span class="sr-only">${esc(t('stack.usedIn'))}: </span>${esc(usedIn(item, lang).join(' · '))}</span></li>`,
          )
          .join('')}</ul></article>`,
    )
    .join('');
  return html([
    '<section class="stack" id="stack" aria-labelledby="stack-title"><div class="wrap">',
    `<div class="section-heading"><p class="eyebrow">${esc(t('stack.eyebrow'))}</p><h2 id="stack-title"><span class="line">${esc(t('stack.title'))}</span></h2><p class="section-intro">${esc(t('stack.intro'))}</p></div>`,
    cube(t),
    `<script type="application/json" id="cube-data">${JSON.stringify(cubeFaces).replace(/</g, '\\u003c')}</script>`,
    `<div class="stack-grid">${groups}<article class="stack-group stack-studying"><h3>${esc(t('stack.studying'))}</h3><p>${esc(t('stack.studyingNote'))}</p><ul class="tags">${studying.map((s) => `<li>${esc(s)}</li>`).join('')}</ul></article></div>`,
    '</div></section>',
  ]);
}

// Cubo de tecnologias em CSS: aparece só quando a cena 3D não roda (sem WebGL ou "reduzir
// movimento"); com a cena ligada, o mesmo cubo existe dentro dela.
function cube(t) {
  const faces = cubeFaces
    .map((f, i) => `<span class="cube-face face-${i}"><span class="cube-face-symbol">${esc(f.symbol)}</span><span>${esc(f.name)}</span></span>`)
    .join('');
  return `<div class="stack-universe"><div class="cube-orbit orbit-a" aria-hidden="true"></div><div class="cube-orbit orbit-b" aria-hidden="true"></div><div class="cube-rotor"><div class="stack-cube" tabindex="0" role="group" aria-label="${esc(t('stack.cubeLabel'))}">${faces}</div></div><p class="cube-hint mono">${esc(t('stack.cubeHint'))}</p></div>`;
}

function terminalSection({ lang, t }) {
  const commands = ['help', 'projects', 'stack', 'whoami', 'contact', 'clear'];
  const data = {
    projects: projects.map((p) => ({ id: p.id, name: p.name, line: pick(p.headline, lang) })),
    stack: stackGroups.map((g) => g.items.join(' · ')),
    studying,
    email: contacts.email,
    links: contacts.links.filter((l) => l.id !== 'instagram'),
    text: {
      help: t('js.help'),
      notFound: t('js.notFound'),
      opened: t('js.opened'),
      studying: t('js.studying'),
      whoami: [site.fullName, t('js.whoamiRole'), t('js.whoamiPrev'), t('js.whoamiStudy')],
    },
  };
  return html([
    '<section class="terminal" id="terminal" aria-labelledby="terminal-title"><div class="wrap terminal-layout">',
    `<div class="terminal-intro"><p class="eyebrow">${esc(t('terminal.eyebrow'))}</p><h2 id="terminal-title">${esc(t('terminal.title'))}</h2><p>${esc(t('terminal.intro'))}</p></div>`,
    '<div class="terminal-window">',
    '<div class="terminal-titlebar" aria-hidden="true"><span class="lights"><i></i><i></i><i></i></span><span>savio@portfolio: ~</span><span>bash</span></div>',
    `<div class="terminal-output" role="log" aria-live="polite" aria-label="${esc(t('terminal.log'))}" tabindex="0"><p><span class="term-accent">savio@portfolio</span>: ${esc(t('terminal.welcome'))}</p><p>${esc(t('terminal.hint'))}</p></div>`,
    `<form class="terminal-form" autocomplete="off" hidden><label for="terminal-command"><span aria-hidden="true">❯</span><span class="sr-only">${esc(t('terminal.inputLabel'))}</span></label><input id="terminal-command" name="command" type="text" spellcheck="false" autocapitalize="off" placeholder="help" maxlength="80"><button type="submit"><span aria-hidden="true">↵</span><span class="sr-only">${esc(t('terminal.run'))}</span></button></form>`,
    `<div class="terminal-shortcuts" hidden>${commands.map((c) => `<button type="button" data-command="${c}">${c}</button>`).join('')}</div>`,
    `<noscript><p class="terminal-noscript"><a href="#projetos">${esc(t('terminal.noscript'))}</a></p></noscript>`,
    `<script type="application/json" id="terminal-data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`,
    '</div></div></section>',
  ]);
}

function aboutSection({ lang, t }) {
  const items = experience
    .map(
      (e) =>
        `<li class="experience${e.current ? ' current' : ''}"><span class="experience-period mono">${esc(pick(e.period, lang))}</span><span class="experience-org">${esc(e.org)}</span><span class="experience-role">${esc(pick(e.role, lang))}</span></li>`,
    )
    .join('');
  const linkedin = contacts.links.find((l) => l.id === 'linkedin');
  return html([
    '<section class="about" id="sobre" aria-labelledby="about-title"><div class="wrap">',
    `<div class="section-heading"><p class="eyebrow">${esc(t('about.eyebrow'))}</p><h2 id="about-title"><span class="line">${esc(t('about.title'))}</span></h2></div>`,
    '<div class="about-grid">',
    `<div class="about-portrait"><img src="/assets/images/junin.webp" srcset="/assets/images/junin-mobile.webp 720w, /assets/images/junin.webp 1000w" sizes="(max-width: 700px) 92vw, 38vw" alt="${esc(t('about.photoAlt'))}" width="640" height="800" loading="lazy" decoding="async"><span class="portrait-mark" aria-hidden="true">sj_</span></div>`,
    `<div class="about-content"><h3>${esc(site.fullName)}</h3><p class="about-intro">${esc(t('about.intro'))}</p><ol class="experience-list">${items}</ol>${extLink(linkedin.href, t('about.linkedin'), t)}</div>`,
    '</div></div></section>',
  ]);
}

function contactFooter({ t }) {
  const social = contacts.links.map((l) => extLink(l.href, l.label, t, 'social-link')).join('');
  return html([
    '<footer class="contact" id="contato" aria-labelledby="contact-title"><div class="wrap">',
    `<p class="eyebrow">${esc(t('contact.eyebrow'))}</p>`,
    `<h2 id="contact-title">${esc(t('contact.title'))}</h2>`,
    '<div class="contact-grid">',
    `<div><p>${esc(t('contact.intro'))}</p><a class="email-link" href="mailto:${contacts.email}">${contacts.email}</a> <button class="copy-email" type="button" data-email="${contacts.email}" data-copied="${esc(t('contact.copied'))}" data-fail="${esc(t('contact.copyFail'))}" hidden>${esc(t('contact.copy'))}</button><span class="copy-status" role="status" aria-live="polite"></span></div>`,
    `<div class="social-links">${social}</div>`,
    '</div>',
    `<p class="loop-hint">${esc(t('footer.loop'))} <span aria-hidden="true">↻</span></p>`,
    `<div class="footer-line"><a class="footer-wordmark" href="#inicio">Savio Junior<span>_</span></a><p>${esc(t('footer.rights'))}</p><a class="back-top" href="#inicio">${esc(t('footer.top'))} <span aria-hidden="true">↑</span></a></div>`,
    '</div></footer>',
  ]);
}

function rail({ t }) {
  const stops = [
    ['inicio', '00', 'Savio Junior'],
    ['projetos', '01', t('nav.projects')],
    ['arquitetura', '02', t('nav.architecture')],
    ['stack', '03', t('nav.stack')],
    ['sobre', '04', t('nav.about')],
    ['contato', '05', t('nav.contact')],
  ];
  return `<nav class="rail" aria-label="${esc(t('a11y.chapters'))}">${stops.map(([id, n, label]) => `<a href="#${id}"><span class="rail-num">${n}</span><span class="sr-only"> ${esc(label)}</span></a>`).join('')}</nav>`;
}

export function renderPage({ lang, t, assets }) {
  const otherLang = lang === 'pt' ? 'en' : 'pt';
  const ctx = { lang, t, assets, otherLang };
  return html([
    '<!doctype html>',
    `<html lang="${site.locales[lang].lang}" data-theme="dark">`,
    head(ctx),
    '<body>',
    '<div class="reading-progress" aria-hidden="true"></div>',
    header(ctx),
    world(ctx),
    '<main id="main">',
    hero(ctx),
    projectsSection(ctx),
    architectureSection(ctx),
    stackSection(ctx),
    terminalSection(ctx),
    aboutSection(ctx),
    '</main>',
    contactFooter(ctx),
    rail(ctx),
    '</body></html>\n',
  ]);
}

export function renderNotFound({ assets, tPt, tEn }) {
  return html([
    '<!doctype html><html lang="pt-BR" data-theme="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">',
    `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src '${assets.themeHash}'; style-src 'self'; img-src 'self' data:; font-src 'self'">`,
    `<title>${esc(tPt('notFound.title'))} | Savio Junior</title><meta name="robots" content="noindex">`,
    `<script>${assets.themeScript}</script>`,
    `<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="${assets.css}"></head>`,
    '<body class="page-404"><main class="wrap not-found" id="main">',
    `<p class="eyebrow">404</p><h1>${esc(tPt('notFound.title'))}.</h1><p>${esc(tPt('notFound.text'))} <a class="text-link" href="/">${esc(tPt('notFound.link'))}</a></p>`,
    `<p lang="en">${esc(tEn('notFound.text'))} <a class="text-link" href="/en/">${esc(tEn('notFound.link'))}</a></p>`,
    '</main></body></html>\n',
  ]);
}

export function renderRedirect(target) {
  const url = esc(target);
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="refresh" content="0;url=${url}"><meta name="robots" content="noindex"><link rel="canonical" href="${esc(site.url)}${url}"><title>Savio Junior</title></head><body><p><a href="${url}">Savio Junior</a></p></body></html>\n`;
}
