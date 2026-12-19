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

// Open the comparison for visitors following a direct link to the Pro section.
function showPlans() {
  const plans = document.querySelector('#pro details');
  if (plans && location.hash === '#pro') plans.open = true;
}
showPlans();
window.addEventListener('hashchange', showPlans);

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

function setupPrints(dialog) {
  const collection = JSON.parse(document.getElementById('catalog').textContent);
  const links = [...document.querySelectorAll('[data-view]')];
  const [feature] = links;
  const paths = new Map(links.map(link => [link.dataset.view, link.href]));
  const sheet = feature.querySelector('img');
  const heading = dialog.querySelector('h2');
  const photo = dialog.querySelector('.photo');
  const result = dialog.querySelector('.result');
  const slider = dialog.querySelector('input');
  const compare = dialog.querySelector('.comparison');
  const levels = [...dialog.querySelectorAll('[data-level]')];
  let current = 0;

  function browse(offset) {
    current = (current + offset + collection.length) % collection.length;
    const print = collection[current];
    feature.dataset.view = print.key;
    feature.href = paths.get(print.key);
    feature.setAttribute('aria-label', dialog.dataset.label + ' · ' + print.name + ' · ' + print.access);
    document.getElementById('print-access').textContent = print.access;
    sheet.height = print.height;
    sheet.alt = print.alt;
    sheet.src = feature.href;
    document.getElementById('num').textContent = String(current+1).padStart(2, '0');
    document.getElementById('print-name').textContent = print.name;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      sheet.animate?.([{opacity:0.65, transform:'translateX(6px)'}, {opacity:1, transform:'translateX(0)'}], 260);
    }
  }
  document.querySelectorAll('[data-dir]').forEach(btn => {
    btn.addEventListener('click', () => browse(Number(btn.dataset.dir)));
  });
  document.querySelector('.exhibit').addEventListener('keydown', event => {
    if (['ArrowLeft','ArrowRight'].includes(event.key)) {
      event.preventDefault();
      browse(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  let start;
  feature.addEventListener('pointerdown', event => {
    if (event.pointerType === 'touch') start = event;
  });
  feature.addEventListener('pointercancel', () => { start = null; });
  feature.addEventListener('pointerup', event => {
    if (start && event.pointerId === start.pointerId) {
      const dx = event.clientX - start.clientX;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(event.clientY - start.clientY)) {
        start = null;
        browse(dx > 0 ? -1 : 1);
        // Discard only the synthetic click belonging to this swipe.
        const stop = click => { click.preventDefault(); };
        feature.addEventListener('click', stop, { capture:true, once:true });
        setTimeout(() => feature.removeEventListener('click', stop, true), 350);
      }
    }
    start = null;
  });
  function reveal(value) {
    slider.value = value;
    compare.style.setProperty('--split', value + '%');
    if (slider.value === '0' || slider.value === '100') compare.dataset.edge = value;
    else delete compare.dataset.edge;
    for (const btn of levels) btn.setAttribute('aria-pressed', String(btn.dataset.level === slider.value));
  }
  slider.addEventListener('input', () => reveal(slider.value));
  levels.forEach(btn => btn.addEventListener('click', () => reveal(btn.dataset.level)));
  links.forEach(link => link.addEventListener('click', event => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const print = collection.find(p => p.key === link.dataset.view);
    heading.textContent = print.caption;
    photo.src = print.photo;
    result.src = link.href;
    result.alt = print.alt;
    compare.style.setProperty('--ratio', 1080 / print.height);
    reveal(38);
    dialog.showModal();
    slider.focus({preventScroll:true});
  }));
  dialog.querySelector('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  document.querySelectorAll('.enhanced').forEach(x => x.classList.remove('enhanced'));
}

const viewer = document.querySelector('dialog');
if (viewer?.showModal) setupPrints(viewer);
