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
  const targets = $$('.section-heading, .eco-header, .project-copy, .project-media, .stack-group, .arch-figure, .about-content');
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
    root.classList.add('intro-pending');
    playOpening();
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

// Abertura: o nome chega primeiro, grande e no centro, e assenta no lugar; depois vêm o
// texto, o cabeçalho e o mundo 3D. Rolar, tocar ou teclar entrega o controle na hora.
function playOpening() {
  const heading = $('#hero-title');
  const stage = $('.hero');
  const done = () => {
    root.classList.remove('intro-pending', 'intro-running', 'intro-details');
    root.dataset.intro = 'complete';
  };
  if (!root.classList.contains('intro-pending') || scrollY > 16 || !heading?.animate || reducedMotion.matches) {
    done();
    return;
  }
  const fontsReady = Promise.race([document.fonts?.ready, new Promise((resolve) => setTimeout(resolve, 450))]);
  fontsReady.then(() => {
    if (!root.classList.contains('intro-pending')) return;
    root.classList.remove('intro-pending');
    root.classList.add('intro-running');
    root.dataset.intro = 'name';
    // Mede o texto, não a caixa do título (que ocupa a largura toda).
    const range = document.createRange();
    range.selectNodeContents(heading);
    const target = range.getBoundingClientRect();
    const box = stage.getBoundingClientRect();
    const x = innerWidth / 2 - (target.left + target.width / 2);
    const y = box.top + Math.min(box.height, innerHeight) / 2 - (target.top + target.height / 2);
    const scale = Math.min(innerWidth < 600 ? 1.15 : 1.45, (innerWidth * 0.86) / target.width, (innerHeight * 0.62) / target.height);
    const own = heading.getBoundingClientRect();
    heading.style.transformOrigin = `${target.left + target.width / 2 - own.left}px ${target.top + target.height / 2 - own.top}px`;
    const animation = heading.animate(
      [
        { transform: `translate3d(${x}px, ${y}px, 0) scale(${scale * 0.94})`, opacity: 0, filter: 'blur(14px)', offset: 0, easing: 'ease-out' },
        { transform: `translate3d(${x}px, ${y}px, 0) scale(${scale})`, opacity: 1, filter: 'blur(0)', offset: 0.3 },
        { transform: `translate3d(${x}px, ${y}px, 0) scale(${scale})`, opacity: 1, filter: 'blur(0)', offset: 0.45, easing: 'cubic-bezier(.22,1,.36,1)' },
        { transform: 'translate3d(0, 0, 0) scale(1)', opacity: 1, filter: 'blur(0)', offset: 1 },
      ],
      { duration: 2300, fill: 'both' },
    );
    let finished = false;
    const details = setTimeout(() => {
      root.classList.add('intro-details');
      root.dataset.intro = 'world';
    }, 1350);
    const timer = setTimeout(finish, 2700);
    function finish() {
      if (finished) return;
      finished = true;
      clearTimeout(details);
      clearTimeout(timer);
      animation.cancel();
      heading.style.transformOrigin = '';
      root.dataset.introPlayed = '1';
      done();
      document.dispatchEvent(new Event('portfolio:layout'));
      removeEventListener('wheel', finish);
      removeEventListener('touchstart', finish);
      removeEventListener('scroll', skipOnScroll);
      removeEventListener('keydown', skipOnKey);
    }
    function skipOnScroll() {
      if (scrollY > 16) finish();
    }
    function skipOnKey(event) {
      if (['ArrowDown', 'PageDown', ' ', 'End', 'Tab', 'Escape'].includes(event.key)) finish();
    }
    addEventListener('wheel', finish, { passive: true });
    addEventListener('touchstart', finish, { passive: true });
    addEventListener('scroll', skipOnScroll, { passive: true });
    addEventListener('keydown', skipOnKey);
  });
}
playOpening();

// Barra de leitura: CSS com animation-timeline onde existe; aqui, o mesmo valor por JS.
const progressBar = $('.reading-progress');
if (progressBar && !CSS.supports?.('animation-timeline: scroll()')) {
  let queued = false;
  const paint = () => {
    queued = false;
    const max = root.scrollHeight - innerHeight;
    progressBar.style.setProperty('--progress', String(max > 0 ? Math.min(1, scrollY / max) : 0));
  };
  addEventListener(
    'scroll',
    () => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(paint);
      }
    },
    { passive: true },
  );
  paint();
}

// Cubo de tecnologias em CSS (só aparece sem a cena 3D): cursor e setas giram.
const cssCube = $('.stack-cube');
const cubeStage = $('.stack-universe');
if (cssCube && cubeStage) {
  let cubeX = 0;
  let cubeY = 0;
  const apply = () => {
    cssCube.style.setProperty('--cube-x', `${cubeX}deg`);
    cssCube.style.setProperty('--cube-y', `${cubeY}deg`);
  };
  cubeStage.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType === 'touch') return;
      const rect = cubeStage.getBoundingClientRect();
      cubeX = ((event.clientY - rect.top) / rect.height - 0.5) * -24;
      cubeY = ((event.clientX - rect.left) / rect.width - 0.5) * 40;
      apply();
    },
    { passive: true },
  );
  cssCube.addEventListener('keydown', (event) => {
    const step = { ArrowLeft: [0, -20], ArrowRight: [0, 20], ArrowUp: [-15, 0], ArrowDown: [15, 0] }[event.key];
    if (!step) return;
    event.preventDefault();
    cubeX += step[0];
    cubeY += step[1];
    apply();
  });
}

// Microinterações de cursor: brilho que segue o mouse nos cartões, botões que puxam
// levemente para o cursor e, na cena 3D, a estação do projeto em foco se destaca.
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
if (finePointer.matches && !reducedMotion.matches) {
  document.addEventListener(
    'pointermove',
    (event) => {
      const card = event.target.closest?.('.project-copy, .stack-group, .eco-header, .mini-card, .about-content, .contact-grid');
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
      card.style.setProperty('--my', `${event.clientY - rect.top}px`);
    },
    { passive: true },
  );
  $$('.button-primary, .button-quiet').forEach((button) => {
    button.addEventListener('pointermove', (event) => {
      const rect = button.getBoundingClientRect();
      const dx = (event.clientX - rect.left - rect.width / 2) / rect.width;
      const dy = (event.clientY - rect.top - rect.height / 2) / rect.height;
      button.style.transform = `translate(${dx * 8}px, ${dy * 6}px)`;
    });
    button.addEventListener('pointerleave', () => {
      button.style.transform = '';
    });
  });
}
$$('[data-station]').forEach((project) => {
  const focus = (on) => {
    project.classList.toggle('is-focused', on);
    document.dispatchEvent(new CustomEvent('portfolio:focus', { detail: { id: project.id, on } }));
  };
  project.addEventListener('pointerenter', () => focus(true));
  project.addEventListener('pointerleave', () => focus(false));
  project.addEventListener('focusin', () => focus(true));
  project.addEventListener('focusout', (event) => !project.contains(event.relatedTarget) && focus(false));
});
