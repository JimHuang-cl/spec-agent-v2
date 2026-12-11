const cards = [...document.querySelectorAll('.card')];
let currentFilter = 'all';
const jumpTrail = [];
const matches = (item, filter) => filter === 'all' || item.dataset.priority === filter || item.dataset.area === filter || (filter.startsWith('owner:') && item.dataset.owner === filter.slice(6));
function applyFilter(filter) {
  currentFilter = filter;
  document.querySelectorAll('[data-filter]').forEach(b => b.classList.toggle('active', b.dataset.filter === filter));
  cards.forEach(c => c.classList.toggle('hidden', !(matches(c, filter))));
  document.querySelectorAll('.quick li').forEach(c => c.hidden = !(matches(c, filter)));
}
function showReturn(card) {
  document.querySelectorAll('.jump-back').forEach(b => b.hidden = true);
  if (jumpTrail.length) card.querySelector('.jump-back').hidden = false;
}
function revealQuestion(id) {
  const card = document.getElementById(id);
  if (!card || !card.classList.contains('card')) return null;
  if (card.classList.contains('hidden')) applyFilter('all');
  card.scrollIntoView({block: 'start'});
  return card;
}
document.querySelectorAll('[data-filter]').forEach(b => b.addEventListener('click', () => {
  jumpTrail.length = 0;
  document.querySelectorAll('.jump-back').forEach(x => x.hidden = true);
  applyFilter(b.dataset.filter);
}));
document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', event => {
  const id = a.getAttribute('href').slice(1);
  const target = document.getElementById(id);
  if (!target || !target.classList.contains('card')) return;
  event.preventDefault();
  const origin = a.closest('.card');
  if (origin && a.closest('.depends')) jumpTrail.push({id: origin.id, filter: currentFilter});
  else jumpTrail.length = 0;
  revealQuestion(id);
  history.pushState(null, '', '#' + encodeURIComponent(id));
  showReturn(target);
}));
document.querySelectorAll('.jump-back').forEach(b => b.addEventListener('click', () => {
  const previous = jumpTrail.pop();
  if (!previous) return;
  applyFilter(previous.filter);
  const card = revealQuestion(previous.id);
  history.pushState(null, '', '#' + encodeURIComponent(previous.id));
  if (card) showReturn(card);
}));
function revealHash() {
  try { if (location.hash) revealQuestion(decodeURIComponent(location.hash.slice(1))); } catch {}
}
window.addEventListener('hashchange', revealHash);
window.addEventListener('popstate', () => {
  jumpTrail.length = 0;
  document.querySelectorAll('.jump-back').forEach(b => b.hidden = true);
  revealHash();
});
revealHash();
