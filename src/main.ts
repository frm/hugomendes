import { aim, startCrowd } from './crowd';
import { $, $$, reducedMotion } from './dom';
import { addPlayer, relabelPlayers } from './player';
import { saveLang, savedLang, setLang } from './i18n';
import type { Lang } from './translations';

setLang(savedLang());
$$<HTMLVideoElement>('video').forEach(addPlayer);
for (const button of $$('[data-lang]')) {
  button.addEventListener('click', () => {
    const lang = button.dataset.lang as Lang;
    setLang(lang);
    relabelPlayers();
    saveLang(lang);
    aim();
  });
}

// Only one video plays at a time.
document.addEventListener('play', e => {
  for (const video of $$<HTMLVideoElement>('video')) if (video !== e.target) video.pause();
}, true);

const strip = $('.strip');
const slide = (by: number) => strip.scrollBy({
  left: by * ($('figure', strip).offsetWidth + 20),
  behavior: reducedMotion.matches ? 'auto' : 'smooth',
});
for (const button of $$('[data-go]')) button.addEventListener('click', () => slide(Number(button.dataset.go)));
strip.addEventListener('keydown', e => {
  if (e.target instanceof HTMLInputElement) return; // the arrows move through that video
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  e.preventDefault();
  slide(e.key === 'ArrowLeft' ? -1 : 1);
});

void startCrowd();
