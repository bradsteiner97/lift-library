import { matches, type Filter } from './match.ts';

const q = document.querySelector<HTMLInputElement>('#q')!;
const eq = document.querySelector<HTMLSelectElement>('#eq')!;
const count = document.querySelector<HTMLElement>('#count')!;
const chips = [...document.querySelectorAll<HTMLButtonElement>('.chips button')];
const cards = [...document.querySelectorAll<HTMLElement>('.grid li')];
let group = '';

function apply(save = true) {
  const f: Filter = { q: q.value, group, eq: eq.value };
  let shown = 0;
  for (const c of cards) {
    const hit = matches({ group: c.dataset.group!, eq: c.dataset.eq!, words: c.dataset.words! }, f);
    c.hidden = !hit;
    if (hit) shown++;
  }
  for (const b of chips) b.setAttribute('aria-pressed', String(b.dataset.group === group));
  count.textContent = shown ? `${shown} ${shown === 1 ? 'lift' : 'lifts'}` : 'No lift matches. Try fewer words, or set the equipment back to All.';
  if (!save) return;
  // Kept in the address so the Back button and shared links return to the same list.
  const p = new URLSearchParams(Object.entries(f).filter(([, v]) => v));
  history.replaceState(null, '', p.size ? `?${p}` : location.pathname);
}

function restore() {
  const p = new URLSearchParams(location.search);
  q.value = p.get('q') ?? '';
  eq.value = p.get('eq') ?? '';
  if (eq.selectedIndex < 0) eq.value = '';
  group = chips.some((b) => b.dataset.group === p.get('group')) ? p.get('group')! : '';
  apply(false);
}

for (const b of chips) b.addEventListener('click', () => { group = b.dataset.group!; apply(); });
q.addEventListener('input', () => apply());
eq.addEventListener('change', () => apply());
restore();
