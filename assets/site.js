'use strict';

const languages = document.querySelector('.languages');
document.addEventListener('click', e => {
  if (!languages.contains(e.target)) languages.open = false;
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && languages.open) {
    languages.open = false;
    languages.querySelector('summary').focus();
  }
});
languages.addEventListener('focusout', e => {
  if (e.relatedTarget && !languages.contains(e.relatedTarget)) languages.open = false;
});

// The normal destination stays a local fragment, e.g. #greetings-midnight.
// A language change also carries a transient viewport offset and open questions.
// Only the clean fragment remains in history. Nothing is written to storage.
const header = document.querySelector('.mast');
document.documentElement.classList.add('fixed-nav');
const overview = header.querySelector('nav a');
const cardLink = header.querySelector('.cards-link');
const shelf = document.getElementById('greetings');
const buttons = [...document.querySelectorAll('.card-picker button')];
const questions = [...document.querySelectorAll('details.faq')];
const links = [...languages.querySelectorAll('a')];
const destinations = new Map(links.map(link => [link, link.href]));
const readingLine = () => Math.min(innerHeight * 0.32, 285);
const currentPrint = () => buttons.find(b => b.getAttribute('aria-pressed') === 'true')?.getAttribute('aria-controls').slice(6);

function selectPrint(key) {
  if (!buttons.some(b => b.getAttribute('aria-controls') === 'print-' + key)) return;
  for (const button of buttons) {
    const target = button.getAttribute('aria-controls');
    const active = target === 'print-' + key;
    button.setAttribute('aria-pressed', String(active));
    document.getElementById(target).hidden = !active;
  }
}

if (shelf) {
  const today = new Date();
  const day = (today.getMonth() + 1) * 100 + today.getDate();
  const seasonal = day >= 1215 && day <= 1225 ? 'gift'
    : day >= 1226 || day <= 105 ? 'midnight' : 'birthday';
  const preview = document.querySelector('.postcards img:last-child');
  if (preview) preview.src = document.getElementById('print-' + seasonal).src;
  selectPrint(seasonal);
  shelf.querySelector('.greetings').classList.add('interactive');
  shelf.querySelector('.card-picker').classList.remove('enhanced');
  for (const button of buttons) {
    button.addEventListener('click', () => {
      const key = button.getAttribute('aria-controls').slice(6);
      selectPrint(key);
      history.replaceState(history.state, '', '#greetings-' + key);
    });
  }
}

function updateHeader() {
  header.classList.toggle('compact', scrollY > 32);
  if (!shelf) return;
  const box = shelf.getBoundingClientRect();
  const active = box.top <= readingLine() && box.bottom > readingLine();
  if (active === cardLink.hasAttribute('aria-current')) return;
  const [current, other] = active ? [cardLink, overview] : [overview, cardLink];
  other.removeAttribute('aria-current');
  current.setAttribute('aria-current', active ? 'location' : 'page');
}

// Anchor to the section or question being read, not an absolute document height.
function readingPosition() {
  const line = readingLine();
  const blocks = document.querySelectorAll('main > section[id], article section[id], .faq, #featured, #seal-prints, #editions');
  let target = document.getElementById('main');
  for (const block of blocks) {
    if (block.getBoundingClientRect().top > line) continue;
    // Prefer a visible section heading over the artwork just below it.
    if (block.matches('#seal-prints, #editions') && block.closest('section').getBoundingClientRect().top >= 0) continue;
    target = block;
  }
  let anchor = target.id;
  let pin = 'section';
  if (target === shelf) {
    anchor = 'greetings-' + currentPrint();
    if (target.getBoundingClientRect().top < -28) {
      for (const name of ['card-prints', 'card-picker']) {
        const part = shelf.querySelector('.' + name);
        if (part.getBoundingClientRect().top <= line) {
          target = part;
          pin = name;
        }
      }
    }
  }
  // Avoid rounding drift across repeated switches at the header boundary.
  const top = target.getBoundingClientRect().top;
  const inset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
  const offset = Math.round(Math.abs(top - inset) < 4 ? inset : top);
  const expanded = questions.filter(q => q.open).map(q => q.id).join('.');
  const atTop = scrollY < 2;
  const hash = atTop ? '' : '#' + anchor;
  const state = [atTop ? 'top' : anchor, pin, offset, expanded, currentPrint()].join('~');
  return {hash, state, atTop};
}

function prepareLinks() {
  const {hash} = readingPosition();
  for (const link of links) link.href = destinations.get(link) + hash;
}
languages.addEventListener('toggle', () => { if (languages.open) prepareLinks(); });
languages.addEventListener('pointerdown', prepareLinks);
languages.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.button !== 0) return;
  if (link.hasAttribute('aria-current') && !document.querySelector('.absent')) {
    event.preventDefault();
    languages.open = false;
    languages.querySelector('summary').focus({preventScroll:true});
    return;
  }
  const {state, atTop} = readingPosition();
  const preserve = !atTop || questions.some(q => q.open) || location.hash.startsWith('#greetings-');
  link.href = destinations.get(link) + (preserve ? '#' + state : '');
  languages.open = false;
});

function restoreReading() {
  const [anchor, pin, y, expanded, selected] = location.hash.slice(1).split('~');
  const element = document.getElementById(anchor);
  if (!element) return;
  if (element.matches('.card-marker')) selectPrint(anchor.slice('greetings-'.length));
  if (!pin) {
    const answer = anchor === 'pro' ? element.querySelector('.faq') : element;
    if (answer?.matches('.faq')) answer.open = true;
    return;
  }
  if (!['section', 'card-prints', 'card-picker'].includes(pin) || !/^-?\d{1,6}$/.test(y)) return;
  const target = pin === 'section' ? element : shelf?.querySelector('.' + pin);
  if (!target || (element.id !== 'top' && !element.closest('main'))) return;
  const open = new Set((expanded || '').split('.'));
  for (const item of questions) item.open = open.has(item.id);
  if (selected) selectPrint(selected);
  const clean = element.matches('details:not([open])') ? element.closest('section').id : anchor;
  const incoming = location.hash;
  const offset = anchor === 'top' ? 0 : Math.min(innerHeight, Math.max(-10000, Number(y)));
  const jump = () => scrollTo({top:scrollY + target.getBoundingClientRect().top - offset, behavior:'instant'});
  jump();
  // Allow the browser to finish its initial fragment navigation before replacing
  // the temporary fragment. Otherwise it snaps to the start of the new anchor.
  const events = new AbortController();
  const cancel = () => events.abort();
  for (const type of ['wheel','touchstart','pointerdown','keydown']) {
    window.addEventListener(type, cancel, {passive:true, signal:events.signal});
  }
  const finish = () => requestAnimationFrame(() => {
    if (location.hash === incoming) {
      if (!events.signal.aborted) jump();
      history.replaceState(history.state, '', clean === 'top' ? location.pathname + location.search : '#' + clean);
    }
    cancel();
  });
  if (document.readyState === 'complete') finish();
  else window.addEventListener('load', finish, {once:true});
}
restoreReading();
updateHeader();
window.addEventListener('hashchange', restoreReading);
window.addEventListener('scroll', updateHeader, {passive:true});
window.addEventListener('resize', updateHeader);
window.addEventListener('pageshow', () => { languages.open = false; updateHeader(); });

const copy = document.querySelector('.copy');
if (copy && navigator.clipboard?.writeText) {
  const label = copy.querySelector('span');
  const text = label.textContent;
  let timer;
  copy.classList.remove('enhanced');
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(document.querySelector('.mail').textContent);
      label.textContent = copy.dataset.done;
    } catch {
      label.textContent = copy.dataset.failed;
    }
    clearTimeout(timer);
    timer = setTimeout(() => { label.textContent = text; }, 3500);
  });
}

function setupComparison(dialog) {
  const open = document.querySelector('.compare');
  const photo = dialog.querySelector('.photo');
  const result = dialog.querySelector('.result');
  const slider = dialog.querySelector('input');
  const compare = dialog.querySelector('.comparison');
  const levels = [...dialog.querySelectorAll('[data-level]')];
  function reveal(value) {
    slider.value = value;
    compare.style.setProperty('--split', value + '%');
    if (slider.value === '0' || slider.value === '100') compare.dataset.edge = value;
    else delete compare.dataset.edge;
    for (const btn of levels) btn.setAttribute('aria-pressed', String(btn.dataset.level === slider.value));
  }
  slider.addEventListener('input', () => reveal(slider.value));
  levels.forEach(btn => btn.addEventListener('click', () => reveal(btn.dataset.level)));
  open.addEventListener('click', () => {
    photo.src = photo.dataset.src;
    result.src = open.parentElement.querySelector('img').src;
    reveal(38);
    dialog.showModal();
    slider.focus({preventScroll:true});
  });
  dialog.querySelector('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  open.classList.remove('enhanced');
}

const viewer = document.querySelector('dialog');
if (viewer?.showModal) setupComparison(viewer);
