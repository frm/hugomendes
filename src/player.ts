// Our own controls on top of <video>. The play button is ten dots that regroup into a pause sign.
import { $$ } from './dom';
import { t } from './i18n';

const PLAY = [4, 3, 2, 1].flatMap((n, col) =>
  Array.from({ length: n }, (_, i) => [10 + col * 4.6, 16 + (i - (n - 1) / 2) * 5.3]));
const PAUSE = [11, 21].flatMap(x => [6, 11, 16, 21, 26].map(y => [x, y]));

const ICONS = {
  sound: 'M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12',
  muted: 'M4 9v6h4l5 4V5L8 9zM17 9.5l5 5M22 9.5l-5 5',
  full: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
};

const labels = new WeakMap<Element, () => void>();

function svg(size: number, content: string) {
  const holder = document.createElement('template');
  holder.innerHTML = `<svg viewBox="0 0 ${size} ${size}" aria-hidden="true">${content}</svg>`;
  return holder.content.firstElementChild!;
}

function button(className: string, icon: Element) {
  const el = document.createElement('button');
  el.type = 'button';
  el.className = className;
  el.append(icon);
  return el;
}

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export function addPlayer(video: HTMLVideoElement) {
  video.controls = false;
  const box = document.createElement('div');
  box.className = 'player fresh';
  video.replaceWith(box);

  const toggle = button('toggle', svg(32, '<circle r="2.2"/>'.repeat(10)));
  const seek = document.createElement('input');
  Object.assign(seek, { type: 'range', min: '0', max: '1', step: 'any', value: '0' });
  const sound = button('small', svg(24, '<path/>'));
  const full = button('small', svg(24, `<path d="${ICONS.full}"/>`));
  const bar = document.createElement('div');
  bar.className = 'bar';
  bar.append(seek, sound, full);
  box.append(video, toggle, bar);

  const dots = [...toggle.querySelectorAll('circle')];
  const soundIcon = sound.querySelector('path')!;

  const update = () => {
    const playing = !video.paused;
    box.classList.toggle('playing', playing);
    dots.forEach((dot, i) => {
      const [x, y] = (playing ? PAUSE : PLAY)[i];
      dot.style.transform = `translate(${x}px, ${y}px)`;
    });
    soundIcon.setAttribute('d', video.muted ? ICONS.muted : ICONS.sound);
    const name = video.getAttribute('aria-label') ?? '';
    toggle.setAttribute('aria-label', `${t(playing ? 'pause' : 'play')}: ${name}`);
    sound.setAttribute('aria-label', t(video.muted ? 'unmute' : 'mute'));
    full.setAttribute('aria-label', t('fullscreen'));
    seek.setAttribute('aria-label', t('seek'));
  };
  labels.set(box, update);

  const progress = () => {
    const part = video.duration ? video.currentTime / video.duration : 0;
    seek.value = String(part);
    seek.style.setProperty('--done', `${part * 100}%`);
    seek.setAttribute('aria-valuetext', clock(video.currentTime));
  };
  // timeupdate only fires a few times a second, so follow the frames for a smooth line.
  const follow = () => { progress(); if (!video.paused && box.isConnected) requestAnimationFrame(follow); };

  const flip = () => {
    if (video.paused) video.play().catch(() => box.classList.remove('loading'));
    else video.pause();
  };
  toggle.addEventListener('click', flip);
  video.addEventListener('click', () => { if (!document.fullscreenElement) flip(); });
  seek.addEventListener('input', () => {
    if (video.duration) video.currentTime = Number(seek.value) * video.duration;
    progress();
  });
  sound.addEventListener('click', () => { video.muted = !video.muted; });
  full.addEventListener('click', () => {
    // iPhones can only make the video itself fullscreen, through their own method.
    const phone = video as HTMLVideoElement & { webkitEnterFullscreen?: () => void };
    if (video.requestFullscreen) video.requestFullscreen().catch(() => {});
    else phone.webkitEnterFullscreen?.();
  });
  // In fullscreen the browser's own controls take over.
  video.addEventListener('fullscreenchange', () => { video.controls = document.fullscreenElement === video; });

  video.addEventListener('play', () => { box.classList.remove('fresh'); box.classList.add('loading'); update(); });
  video.addEventListener('playing', () => { box.classList.remove('loading'); follow(); });
  video.addEventListener('waiting', () => box.classList.add('loading'));
  video.addEventListener('pause', () => { box.classList.remove('loading'); update(); });
  video.addEventListener('volumechange', update);
  video.addEventListener('seeked', progress);
  video.addEventListener('ended', () => {
    box.classList.add('fresh');
    video.load(); // back to the cover
    update();
    progress();
  });
  update();
}

export const relabelPlayers = () => $$('.player').forEach(el => labels.get(el)?.());
