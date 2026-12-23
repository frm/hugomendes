import { $$ } from './dom';
import { media, views, type MediaId } from './media';
import { translations, type Key, type Lang } from './translations';

let lang: Lang = 'en';

export const t = (key: Key) => translations[lang][key];
const has = (key: string): key is Key => key in translations.en;

const number = (value: string) => (lang === 'pt' ? value.replace('.', ',').replace('M', ' M') : value);

// Build each photo or reel once. Changing language only updates its words.
function fill(figure: HTMLElement) {
  const id = figure.dataset.m as MediaId;
  const src: string = media[id];
  const isVideo = src.endsWith('.mp4');
  if (!figure.firstChild) {
    const el = document.createElement(isVideo ? 'video' : 'img');
    if (el instanceof HTMLVideoElement) {
      el.playsInline = el.controls = true;
      el.preload = 'none';
      el.poster = src.replace('.mp4', '.jpg');
    } else el.loading = 'lazy';
    el.src = src;
    figure.append(el);
    if (views[id]) figure.append(document.createElement('figcaption'));
  }
  if (isVideo) figure.querySelector('video')!.setAttribute('aria-label', `${t('reel')} ${id.split('-')[1]}`);
  else {
    const alt = `alt-${id}`;
    figure.querySelector('img')!.alt = has(alt) ? t(alt) : '';
  }
  const count = views[id];
  if (count) {
    const strong = document.createElement('b');
    strong.textContent = number(count);
    figure.querySelector('figcaption')!.replaceChildren(strong, ` ${t('views')}`);
  }
}

export function setLang(next: Lang) {
  lang = next;
  document.documentElement.lang = lang === 'pt' ? 'pt-PT' : 'en';
  for (const el of $$('[data-t]')) el.textContent = t(el.dataset.t as Key);
  for (const el of $$('[data-label]')) el.setAttribute('aria-label', t(el.dataset.label as Key));
  for (const el of $$('[data-lang]')) el.setAttribute('aria-pressed', String(el.dataset.lang === lang));
  $$('figure[data-m]').forEach(fill);
}

export function savedLang(): Lang {
  let saved: string | null = null;
  try { saved = localStorage.getItem('lang'); } catch { /* storage can be blocked */ }
  return (saved ?? navigator.language).startsWith('pt') ? 'pt' : 'en';
}

export function saveLang(next: Lang) {
  try { localStorage.setItem('lang', next); } catch { /* storage can be blocked */ }
}
