import { $$ } from './dom';
import { media, views, type MediaId } from './media';
import { translations, type Key, type Lang } from './translations';

let lang: Lang = 'en';

export const t = (key: Key) => translations[lang][key];
const has = (key: string): key is Key => key in translations.en;

const number = (value: string) => (lang === 'pt' ? value.replace('.', ',').replace('M', ' M') : value);

function fill(figure: HTMLElement) {
  const id = figure.dataset.m as MediaId;
  const src: string = media[id];
  if (src.endsWith('.mp4')) {
    const video = document.createElement('video');
    video.playsInline = video.controls = true;
    video.preload = 'none';
    video.poster = src.replace('.mp4', '.jpg');
    video.src = src;
    video.setAttribute('aria-label', `${t('reel')} ${id.split('-')[1]}`);
    figure.replaceChildren(video);
  } else {
    const img = document.createElement('img');
    const alt = `alt-${id}`;
    img.alt = has(alt) ? t(alt) : '';
    img.loading = 'lazy';
    img.src = src;
    figure.replaceChildren(img);
  }
  const count = views[id];
  if (count) {
    const caption = document.createElement('figcaption');
    const strong = document.createElement('b');
    strong.textContent = number(count);
    caption.append(strong, ` ${t('views')}`);
    figure.append(caption);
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
