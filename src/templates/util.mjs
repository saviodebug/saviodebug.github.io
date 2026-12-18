// Funções pequenas usadas pelos templates. O HTML é montado com template strings;
// todo texto vindo dos dados passa por esc().

const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escapa texto para HTML (conteúdo e atributos). */
export const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ENTITIES[c]);

/** Junta pedaços de HTML ignorando vazios. */
export const html = (parts) => parts.filter(Boolean).join('\n');

/** Busca uma chave "a.b.c" no dicionário; erro se faltar (o teste de i18n depende disso). */
export function translator(dict, lang) {
  return (key, vars = {}) => {
    const value = key.split('.').reduce((node, part) => node?.[part], dict);
    if (typeof value !== 'string') throw new Error(`Texto ausente em ${lang}: ${key}`);
    return value.replace(/\{(\w+)\}/g, (match, name) => (name in vars ? String(vars[name]) : match));
  };
}

/** Escolhe a língua de um campo { pt, en }. */
export const pick = (field, lang) => (field && typeof field === 'object' ? field[lang] : field);

export const ARROW =
  '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M6 18 18 6M8 6h10v10" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';

export const GITHUB_ICON =
  '<svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true" focusable="false"><path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8Z"/></svg>';

/** Link externo: abre em nova aba e avisa leitores de tela. */
export function extLink(href, label, t, cls = 'text-link') {
  return `<a class="${cls}" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(label)}<span class="sr-only"> (${esc(t('a11y.newTab'))})</span> ${ARROW}</a>`;
}

/** Larguras geradas por scripts/images.mjs para cada print (nunca maiores que o original). */
export const shotWidths = (shot) => [...new Set([Math.min(640, shot.width), Math.min(1280, shot.width)])];

/** <picture> com AVIF, WebP e JPEG de reserva, carregamento preguiçoso e dimensões fixas. */
export function picture(shot, lang, { sizes = '(min-width: 1100px) 46vw, 92vw', eager = false } = {}) {
  const widths = shotWidths(shot);
  const set = (ext) => widths.map((w) => `/assets/img/${shot.file}-${w}.${ext} ${w}w`).join(', ');
  const largest = widths[widths.length - 1];
  const height = Math.round((shot.height * largest) / shot.width);
  return `<picture><source type="image/avif" srcset="${set('avif')}" sizes="${sizes}"><source type="image/webp" srcset="${set('webp')}" sizes="${sizes}"><img src="/assets/img/${shot.file}-${largest}.jpg" width="${largest}" height="${height}" alt="${esc(pick(shot.alt, lang))}" loading="${eager ? 'eager' : 'lazy'}" decoding="async"></picture>`;
}
