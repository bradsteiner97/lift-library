import { matches, type Filter } from './match.ts';

const q = document.querySelector<HTMLInputElement>('#q')!;
const eq = document.querySelector<HTMLSelectElement>('#eq')!;
const count = document.querySelector<HTMLElement>('#count')!;
const title = document.querySelector<HTMLElement>('#title')!;
const find = document.querySelector<HTMLButtonElement>('#find')!;
const eqName = document.querySelector<HTMLElement>('#eq-name')!;
const chips = [...document.querySelectorAll<HTMLButtonElement>('.tabs button')];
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
  title.textContent = group || 'All lifts';
  eqName.textContent = f.eq || 'Equipment';
  eqName.parentElement!.classList.toggle('on', Boolean(f.eq));
  count.textContent = shown ? `${shown} ${shown === 1 ? 'lift' : 'lifts'}` : 'No match';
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
  showSearch(Boolean(q.value));
  apply(false);
  const on = chips.find((b) => b.dataset.group === group)!, row = on.parentElement!;
  row.scrollLeft = on.offsetLeft - (row.clientWidth - on.offsetWidth) / 2;
}

function showSearch(open: boolean) {
  q.hidden = !open;
  find.setAttribute('aria-expanded', String(open));
}

// The filters stay at the top while scrolling, so a new choice starts from its first lift.
function choose() {
  apply();
  const height = (s: string) => document.querySelector<HTMLElement>(s)!.offsetHeight;
  const list = document.querySelector('.grid')!.getBoundingClientRect().top + scrollY - height('.hero') - height('.tabs') - 10;
  if (scrollY > list) scrollTo(0, list);
}
for (const b of chips) b.addEventListener('click', () => { group = b.dataset.group!; choose(); });
find.addEventListener('click', () => {
  showSearch(q.hidden);
  if (!q.hidden) q.focus(); else if (q.value) { q.value = ''; apply(); }
});
q.addEventListener('input', choose);
eq.addEventListener('change', choose);
restore();
