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

// Cena 3D: é a identidade do site e fica sempre ligada. Só quem pede "reduzir movimento"
// ao sistema, ou um navegador sem WebGL, fica com a arte estática.
const world = $('.world');
const sceneHost = $('#scene');
let scene = null;
let sceneLoading = false;

async function startScene() {
  if (scene || sceneLoading || !sceneHost) return;
  sceneLoading = true;
  try {
    const { mountScene } = await import(__SCENE_URL__);
    scene = mountScene(sceneHost, { english: root.lang === 'en', reducedMotion: reducedMotion.matches });
    if (scene.failed) throw new Error('webgl');
    world.classList.add('is-3d');
    document.body.classList.add('scene-on');
    document.dispatchEvent(new Event('portfolio:layout'));
  } catch (error) {
    scene = null;
    console.info('3D:', error.message);
  } finally {
    sceneLoading = false;
  }
}
function stopScene() {
  scene?.destroy();
  scene = null;
  world.classList.remove('is-3d');
  document.body.classList.remove('scene-on');
}
// Carrega logo depois da página pronta, para o texto aparecer antes do WebGL.
if (!reducedMotion.matches) {
  const go = () => ('requestIdleCallback' in window ? requestIdleCallback(startScene, { timeout: 600 }) : setTimeout(startScene, 50));
  if (document.readyState === 'complete') go();
  else addEventListener('load', go, { once: true });
}
addEventListener('pagehide', (event) => {
  if (!event.persisted) stopScene();
});
addEventListener('pageshow', (event) => {
  if (event.persisted && !reducedMotion.matches) startScene();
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

// Rolagem infinita: no fim da página, continuar rolando fecha a viagem e volta ao início.
// Precisa de um gesto deliberado (rolar mais um pouco depois de chegar ao fim), para não
// disparar sem querer; "reduzir movimento" desliga.
const loopCurtain = document.createElement('div');
loopCurtain.className = 'journey-loop';
loopCurtain.setAttribute('aria-hidden', 'true');
loopCurtain.innerHTML = '<span class="loop-orbit"></span><span class="loop-name">Savio Junior<span>_</span></span>';
document.body.append(loopCurtain);
let loopBusy = false;
let bottomSince = 0;
let loopDistance = 0;
let touchOrigin = null;
const atEnd = () => scrollY + innerHeight >= root.scrollHeight - 4;
function returnToStart() {
  if (loopBusy) return;
  loopBusy = true;
  document.body.classList.add('world-returning');
  // Trava a rolagem durante a cortina: o resto do giro da roda não desce a página de novo.
  root.style.overflow = 'hidden';
  document.dispatchEvent(new Event('portfolio:reenter'));
  loopCurtain.classList.add('is-active');
  setTimeout(() => {
    const previous = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    scrollTo({ top: 0, behavior: 'instant' });
    root.style.scrollBehavior = previous;
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    $('#hero-title')?.focus({ preventScroll: true });
    loopCurtain.classList.remove('is-active');
    document.body.classList.remove('world-returning');
  }, 1100);
  setTimeout(() => {
    root.style.overflow = '';
  }, 1700);
  setTimeout(() => {
    loopBusy = false;
    bottomSince = 0;
    loopDistance = 0;
  }, 2600);
}
if (!reducedMotion.matches) {
  addEventListener(
    'scroll',
    () => {
      if (!atEnd()) {
        bottomSince = 0;
        loopDistance = 0;
      } else if (!bottomSince) bottomSince = performance.now();
    },
    { passive: true },
  );
  addEventListener(
    'wheel',
    (event) => {
      if (event.ctrlKey || event.target.closest?.('input, textarea, .terminal-output') || !atEnd() || loopBusy) return;
      if (event.deltaY <= 0) {
        loopDistance = 0;
        return;
      }
      if (!bottomSince) {
        bottomSince = performance.now();
        return;
      }
      if (performance.now() - bottomSince < 500) return;
      loopDistance += event.deltaY;
      if (loopDistance > 160) returnToStart();
    },
    { passive: true },
  );
  addEventListener(
    'touchstart',
    (event) => {
      touchOrigin = atEnd() ? event.touches[0].clientY : null;
    },
    { passive: true },
  );
  addEventListener(
    'touchend',
    (event) => {
      if (touchOrigin !== null && touchOrigin - event.changedTouches[0].clientY > 80 && atEnd()) returnToStart();
      touchOrigin = null;
    },
    { passive: true },
  );
  addEventListener('keydown', (event) => {
    if (!['ArrowDown', 'PageDown', ' ', 'End'].includes(event.key) || event.target.closest?.('input, textarea, button, a') || !atEnd()) return;
    if (!bottomSince || performance.now() - bottomSince < 500) return;
    returnToStart();
  });
}
