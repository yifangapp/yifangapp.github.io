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
