import { backdrop, motionPath, scene, wrap, type Subject } from '../figure/render.ts';

// Go back to the list exactly as it was (filters and scroll position) when that is where the visitor came from.
const back = document.querySelector<HTMLAnchorElement>('#back')!;
back.addEventListener('click', (e) => {
  const from = document.referrer && new URL(document.referrer);
  if (from && from.origin === location.origin && from.pathname === '/' && history.length > 1) { e.preventDefault(); history.back(); }
});

const play = document.querySelector<HTMLButtonElement>('#play');
if (play) {
  const lift: Subject = JSON.parse(document.querySelector('#lift')!.textContent!);
  const stage = document.querySelector<HTMLElement>('#stage')!, scrub = document.querySelector<HTMLInputElement>('#scrub')!;
  const fixed = backdrop(lift), path = motionPath(lift), REP_MS = 2600;
  let raf = 0;
  const show = (t: number) => {
    stage.innerHTML = wrap(fixed + scene(lift, t) + path, `${lift.name}, ${Math.round(t * 100)} percent through the rep`);
    scrub.value = String(t * 100);
  };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; play.textContent = 'Play rep'; };
  scrub.addEventListener('input', () => { const v = Number(scrub.value); stop(); show(v / 100); });
  play.addEventListener('click', () => {
    if (raf) return stop();
    play.textContent = 'Pause';
    const t0 = performance.now();
    const tick = (now: number) => { show((1 - Math.cos((Math.max(0, now - t0) / REP_MS) * 2 * Math.PI)) / 2); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
  });
}
