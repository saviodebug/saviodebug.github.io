// Comportamento da página. Todo o conteúdo já vem no HTML; este arquivo só acrescenta
// interação. Sem ele, a página continua legível e navegável.
/* global __SCENE_URL__ */

const root = document.documentElement;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

function store(key, value) {
  try {
    if (value === undefined) return localStorage.getItem(key);
    localStorage.setItem(key, value);
  } catch {
    // Navegação privada pode bloquear o armazenamento; a página segue sem lembrar a escolha.
  }
  return null;
}

// Endereços de seções do site anterior.
const oldAnchors = {
  'project-confere': 'project-confereai',
  'project-bot': 'project-yoshibot',
  'project-homelab': 'project-painel',
  'project-watchdog': 'project-operacao',
};
function followOldAnchor() {
  const target = oldAnchors[location.hash.slice(1)];
  if (!target) return;
  history.replaceState(null, '', `#${target}`);
  document.getElementById(target)?.scrollIntoView();
}
followOldAnchor();
addEventListener('hashchange', followOldAnchor);

// Menu móvel.
const menuButton = $('.menu-toggle');
const mobileNav = $('#mobile-nav');
function setMenu(open) {
  menuButton.setAttribute('aria-expanded', String(open));
  $('.sr-only', menuButton).textContent = open ? menuButton.dataset.close : menuButton.dataset.open;
  mobileNav.classList.toggle('is-open', open);
  document.body.classList.toggle('menu-open', open);
}
if (menuButton && mobileNav) {
  menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
  $$('a', mobileNav).forEach((link) => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      menuButton.focus();
    }
  });
  matchMedia('(min-width: 1081px)').addEventListener('change', (event) => event.matches && setMenu(false));
}

// Trocar de idioma mantém a seção atual.
$$('.language-switch a').forEach((link) => {
  link.addEventListener('click', () => {
    link.hash = location.hash;
  });
});

// Tema claro/escuro (a escolha inicial vem do script no <head>).
const themeToggle = $('.theme-toggle');
function syncTheme() {
  const dark = root.dataset.theme !== 'light';
  themeToggle.setAttribute('aria-checked', String(dark));
  $('.toggle-text', themeToggle).textContent = dark ? themeToggle.dataset.dark : themeToggle.dataset.light;
  $('meta[name="theme-color"]')?.setAttribute('content', dark ? '#050913' : '#e5eaf4');
}
if (themeToggle) {
  themeToggle.hidden = false;
  syncTheme();
  themeToggle.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    store('savio-theme', root.dataset.theme);
    syncTheme();
    document.dispatchEvent(new Event('portfolio:theme'));
  });
}

// Cena 3D: só carrega quando faz sentido. Celular, pouca memória, economia de dados e
// "reduzir movimento" ficam com a arte estática, a menos que a pessoa ligue a cena.
const world = $('.world');
const sceneHost = $('#scene');
const sceneToggle = $('.scene-toggle');
let scene = null;
let sceneLoading = false;

function sceneByDefault() {
  const connection = navigator.connection;
  if (reducedMotion.matches || connection?.saveData) return false;
  if (!matchMedia('(min-width: 900px) and (pointer: fine)').matches) return false;
  if ((navigator.deviceMemory ?? 8) < 4 || (navigator.hardwareConcurrency ?? 8) < 4) return false;
  return true;
}
function sceneWanted() {
  const choice = store('savio-scene');
  if (choice === 'on') return true;
  if (choice === 'off') return false;
  return sceneByDefault();
}
function syncSceneToggle() {
  sceneToggle?.setAttribute('aria-checked', String(Boolean(scene) || sceneLoading));
}
async function startScene() {
  if (scene || sceneLoading || !sceneHost) return;
  sceneLoading = true;
  syncSceneToggle();
  try {
    const { mountScene } = await import(__SCENE_URL__);
    scene = mountScene(sceneHost, { english: root.lang === 'en', reducedMotion: reducedMotion.matches });
    if (scene.failed) throw new Error('webgl');
    world.classList.add('is-3d');
    document.body.classList.add('scene-on');
  } catch (error) {
    scene = null;
    console.info('3D:', error.message);
  } finally {
    sceneLoading = false;
    syncSceneToggle();
  }
}
function stopScene() {
  scene?.destroy();
  scene = null;
  world.classList.remove('is-3d');
  document.body.classList.remove('scene-on');
  syncSceneToggle();
}
// A cena começa no primeiro sinal de uso (mouse, rolagem, teclado ou toque) depois da página
// pronta: quem só abre e sai não paga o custo do WebGL, e o conteúdo aparece antes.
function whenEngaged(callback) {
  const events = ['pointermove', 'pointerdown', 'wheel', 'scroll', 'keydown', 'touchstart'];
  const start = () => {
    events.forEach((name) => removeEventListener(name, start));
    'requestIdleCallback' in window ? requestIdleCallback(callback, { timeout: 800 }) : setTimeout(callback, 100);
  };
  const arm = () => events.forEach((name) => addEventListener(name, start, { once: true, passive: true }));
  if (document.readyState === 'complete') arm();
  else addEventListener('load', arm, { once: true });
}
if (sceneToggle) {
  sceneToggle.hidden = false;
  syncSceneToggle();
  sceneToggle.addEventListener('click', () => {
    if (scene || sceneLoading) {
      store('savio-scene', 'off');
      stopScene();
    } else {
      store('savio-scene', 'on');
      startScene();
    }
  });
}
if (sceneWanted()) whenEngaged(startScene);
addEventListener('pagehide', (event) => {
  if (!event.persisted) stopScene();
});

// Filtro por área.
const toolbar = $('.project-toolbar');
const filterButtons = $$('[data-area]', toolbar || document);
const filterables = $$('.project, .mini-card');
const counter = $('.project-count');
function filterProjects(area) {
  let shown = 0;
  filterables.forEach((item) => {
    const visible = area === 'all' || item.dataset.areas.split(' ').includes(area);
    item.hidden = !visible;
    if (visible) shown++;
  });
  $$('.ecosystem').forEach((eco) => {
    eco.hidden = !$$('.project, .mini-card', eco).some((item) => !item.hidden);
    const extra = $('.eco-extra', eco);
    if (extra) extra.hidden = !$$('.mini-card', extra).some((item) => !item.hidden);
    const header = $('.eco-header', eco);
    if (header) header.hidden = !$$('.project', eco).some((item) => !item.hidden);
  });
  filterButtons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.area === area)));
  counter.textContent = shown === 0 ? counter.dataset.empty : shown === 1 ? counter.dataset.one : counter.dataset.many.replace('{n}', shown);
  document.dispatchEvent(new Event('portfolio:layout'));
}
if (toolbar) {
  toolbar.hidden = false;
  filterButtons.forEach((button) => button.addEventListener('click', () => filterProjects(button.dataset.area)));
  filterProjects('all');
}
// Link para um projeto escondido pelo filtro: mostra todos antes de rolar.
document.addEventListener('click', (event) => {
  const link = event.target.closest?.('a[href^="#project-"]');
  if (link && document.getElementById(link.hash.slice(1))?.hidden) filterProjects('all');
});

// Diagrama: cenários.
const archSvg = $('.arch-svg');
const archControls = $('.arch-controls');
function showScenario(id, down) {
  archSvg.classList.add('has-scenario');
  $$('.edge', archSvg).forEach((edge) => edge.classList.toggle('on', edge.dataset.scenarios.split(' ').includes(id)));
  $$('.node', archSvg).forEach((node) => node.classList.toggle('is-down', down.includes(node.dataset.node)));
  $$('[data-scenario]', archControls).forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.scenario === id)));
  $$('.arch-steps').forEach((steps) => {
    steps.hidden = steps.dataset.steps !== id;
  });
}
if (archSvg && archControls) {
  archControls.hidden = false;
  $$('[data-scenario]', archControls).forEach((button) =>
    button.addEventListener('click', () => showScenario(button.dataset.scenario, button.dataset.down.split(' ').filter(Boolean))),
  );
  showScenario('normal', []);
}

// Seção atual no menu e na trilha lateral.
const navLinks = $$('.desktop-nav a, .rail a');
const sections = $$('main > section[id], footer[id]');
const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => {
        const match = link.hash === `#${entry.target.id}`;
        if (match) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    });
  },
  { rootMargin: '-35% 0px -55% 0px' },
);
sections.forEach((section) => sectionObserver.observe(section));

// "Voltar ao início" leva o foco ao título.
$$('a[href="#inicio"]').forEach((link) =>
  link.addEventListener('click', () => {
    setTimeout(() => $('#hero-title')?.focus({ preventScroll: true }), reducedMotion.matches ? 0 : 500);
  }),
);

// Aparição suave dos blocos (só com movimento liberado; o conteúdo nunca depende dela).
if (!reducedMotion.matches && 'IntersectionObserver' in window) {
  const targets = $$('.eco-header, .project-copy, .project-media, .stack-group, .arch-figure, .about-content');
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.05 },
  );
  targets.forEach((target) => {
    const rect = target.getBoundingClientRect();
    if (rect.top > innerHeight) {
      target.classList.add('reveal');
      revealObserver.observe(target);
    }
  });
}

// Copiar e-mail.
const copyButton = $('.copy-email');
if (copyButton && navigator.clipboard?.writeText) {
  copyButton.hidden = false;
  copyButton.addEventListener('click', async () => {
    const status = $('.copy-status');
    try {
      await navigator.clipboard.writeText(copyButton.dataset.email);
      status.textContent = copyButton.dataset.copied;
    } catch {
      status.textContent = copyButton.dataset.fail;
    }
  });
}

// Terminal: comandos fixos; a entrada é tratada só como texto.
const terminalData = $('#terminal-data');
const output = $('.terminal-output');
const form = $('.terminal-form');
const input = $('#terminal-command');
if (terminalData && output && form && input) {
  const data = JSON.parse(terminalData.textContent);
  const history = [];
  let position = 0;
  const line = (text, className) => {
    const p = document.createElement('p');
    if (className) p.className = className;
    p.textContent = text;
    output.append(p);
  };
  const link = (label, href) => {
    const p = document.createElement('p');
    const a = document.createElement('a');
    a.href = href;
    a.textContent = label;
    if (href.startsWith('http')) {
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    }
    p.append(a);
    output.append(p);
  };
  const run = (raw) => {
    const command = raw.trim().toLowerCase();
    if (!command) return;
    history.push(raw.trim());
    position = history.length;
    line(`❯ ${raw.trim()}`, 'terminal-echo');
    const [verb, arg] = command.split(/\s+/, 2);
    if (verb === 'help') line(data.text.help);
    else if (verb === 'projects' || verb === 'ls') data.projects.forEach((p) => link(`${p.id.padEnd(15)} ${p.line}`, `#project-${p.id}`));
    else if (verb === 'stack') {
      data.stack.forEach((row) => line(row));
      line(`${data.text.studying}: ${data.studying.join(' · ')}`);
    } else if (verb === 'whoami') data.text.whoami.forEach((text, i) => line(text, i === 0 ? 'term-accent' : ''));
    else if (verb === 'contact') {
      link(data.email, `mailto:${data.email}`);
      data.links.forEach((l) => link(l.label, l.href));
    } else if (verb === 'clear') output.replaceChildren();
    else if (verb === 'open' && data.projects.some((p) => p.id === arg)) {
      filterProjects('all');
      const article = document.getElementById(`project-${arg}`);
      const details = $('details', article);
      if (details) details.open = true;
      article.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth' });
      line(data.text.opened);
    } else line(data.text.notFound);
    while (output.children.length > 80) output.firstElementChild.remove();
    output.scrollTop = output.scrollHeight;
    input.value = '';
  };
  form.hidden = false;
  $('.terminal-shortcuts').hidden = false;
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    run(input.value);
  });
  $$('[data-command]').forEach((button) => button.addEventListener('click', () => run(button.dataset.command)));
  input.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
    event.preventDefault();
    position = Math.max(0, Math.min(history.length, position + (event.key === 'ArrowUp' ? -1 : 1)));
    input.value = history[position] || '';
  });
}
