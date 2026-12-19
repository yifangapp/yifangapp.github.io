// Render all public routes to standalone HTML. No client-side localization or build service.
import { writeFileSync, mkdirSync } from 'node:fs';
import { en, zh, tw } from './copy.mjs';

const site = 'https://yifangapp.github.io/';
const email = 'yifangyin.support@proton.me';
const pages = ['index.html', 'support.html', 'privacy.html'];
const locales = [[en, ''], [zh, 'zh-hans/'], [tw, 'zh-hant/']];
const localizedArt = ['book', 'fold', 'arch'];
const premium = new Set([...localizedArt, 'winter', 'temple']);
const photos = {book:'reading', fold:'river', arch:'lane', field:'forest', moon:'bamboo', daybook:'morning', winter:'wintertea', ginkgo:'ginkgo', octagon:'wintertower', temple:'wintertower'};
const icons = {
  left:'<path d="M20 12H4m7-7-7 7 7 7"/>', right:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
  down:'<path d="M12 3v17m-7-7 7 7 7-7"/>', up:'<path d="M12 21V4m-7 7 7-7 7 7"/>',
  ext:'<path d="M5 19 19 5M6 5h13v13"/>', more:'<path d="m6 9 6 6 6-6"/>',
  globe:'<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.3" ry="9.5"/><path d="M2.5 12h19"/>',
  check:'<path d="m5 12 4 4L19 6"/>', close:'<path d="M5 5l14 14M19 5 5 19"/>',
  mobile:'<rect x="5.4" y="2" width="13.2" height="20" rx="3"/><path d="M11 18.6h2"/>',
  compare:'<path d="m7 8-4 4 4 4m10 0 4-4-4-4M12 4v16"/>',
  copy:'<rect x="8" y="8" height="13" width="13" rx="2"/><path d="M15 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v9a1 1 0 0 0 1 1h1"/>',
};
const icon = key => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[key]}</svg>`;
const link = (url, text) => `<a class="inklink" href="${url}">${text} ${icon('ext')}</a>`;
const pad = n => String(n).padStart(2,'0');
const mail = `<a class="mail" href="mailto:${email}">${email}</a>`;
const join = (arr, render) => arr.map(render).join('\n');
const route = (dir, page) => site + dir + (page === 'index.html' ? '' : page);

function pageHTML(c, directory, page) {
  const pageNo = pages.indexOf(page);
  const root = pageNo === -1 ? '/' : directory ? '../' : '';
  const canonical = route(directory === 'en/' ? '' : directory, page);
  const title = [c.title, c.help + ' · ' + c.name, c.privacy + ' · ' + c.name][pageNo] || c.missing;
  const desc = [c.desc, c.helpIntro, c.privacyIntro][pageNo] || c.missing;
  const logo = `<a class="wordmark" href="${root}${directory}index.html"><img src="${root}assets/icon.png" alt="" width="42" height="42">${c.name}</a>`;
  const language = `<details class="languages">
    <summary aria-label="${c.languages} · ${c.switch}">${icon('globe')}${c.switch}${icon('more')}</summary>
    <div>${join(locales, ([loc, dir]) => `<a href="${root}${dir}${pageNo < 0 ? 'index.html' : page}" lang="${loc.lang}" hreflang="${loc.lang}"${loc === c ? ' aria-current="true"' : ''}>${loc.switch}${loc === c ? icon('check') : ''}</a>`)}</div>
  </details>`;
  const body = pageNo === 0 ? overview(c, root) : pageNo > 0 ? reading(c, root, pageNo === 1) :
      `<main class="wrap absent" id="main"><span class="kicker">404</span><h1>${c.missing}</h1><a class="primary" href="/">${icon('left')} ${c.home}</a></main>`;
  return `<!doctype html>
<html lang="${c.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta name="theme-color" content="#f8f5ed">
${pageNo < 0 ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${canonical}">
${join(locales, ([loc, dir]) => `<link rel="alternate" hreflang="${loc.lang}" href="${route(dir,page)}">`)}
<link rel="alternate" hreflang="x-default" href="${route('',page)}">
<meta property="og:type" content="website">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${site}assets/cover${c === en ? '' : '-'+c.lang.toLowerCase()}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">`}
<link rel="icon" href="${root}assets/icon.png" type="image/png">
<link rel="apple-touch-icon" href="${root}assets/icon.png">
<link rel="stylesheet" href="${root}assets/style.css">
<script defer src="${root}assets/site.js"></script>
</head>
<body id="top">
<a class="skip" href="#main">${c.skip}</a>
<header class="wrap mast">
  ${logo}
  <nav aria-label="${c.menu}">${join(pages,(p,i) => `<a href="${root}${directory}${p}"${pageNo === i ? ' aria-current="page"' : ''}>${c.nav[i]}</a>`)}</nav>
  ${language}
</header>
${body}
<footer>
  <div class="wrap foot">
    ${logo}
    <span>© 2026 Yifang</span>
    <a href="${root}${directory}support.html">${c.help}</a>
    <a href="${root}${directory}privacy.html">${c.privacy}</a>
    <a class="to-top" aria-label="${c.top}" href="#top">${icon('up')}</a>
  </div>
</footer>
</body>
</html>
`.replace(/^ +$\n/gm, "");
}

function overview(c, root) {
  const art = root + 'assets/art/';
  const first = c === en ? 'field' : 'winter';
  const keys = [first, 'fold', 'moon', 'arch', 'daybook', 'book', 'ginkgo', 'octagon', 'temple', first === 'winter' ? 'field' : 'winter'];
  const printURL = k => art + k + (localizedArt.includes(k) ? '-' + c.lang : '') + '.webp';
  const height = k => k === 'book' ? 1364 : ['daybook','field','octagon'].includes(k) ? 1350 : 1440;
  const access = k => {
    const english = localizedArt.includes(k) ? c === en : ['field', 'daybook', 'octagon'].includes(k);
    return c.studioLabels[english ? 0 : 1] + ' · ' + c.exportLabels[Number(premium.has(k))];
  };
  const initial = c.prints[first];
  const controls = (direction, label) => `<button type="button" class="round" data-dir="${direction}" aria-label="${label}">${icon(direction < 0 ? 'left' : 'right')}</button>`;
  const image = (k, hero=false) => `<img src="${printURL(k)}" ${hero ? 'fetchpriority="high"' : 'loading="lazy"'} alt="${c.prints[k][2]}" width="1080" height="${height(k)}">`;
  return `<main id="main">
  <section class="hero">
    <div class="wrap spread">
      <div class="pitch">
        <p class="kicker">${c.eyebrow}</p>
        <h1>${c.heading[0]}<br><em>${c.heading[1]}</em></h1>
        <p class="intro">${c.intro}</p>
        <div class="actions">
          <a class="primary" href="#gallery">${c.cta} ${icon('down')}</a>
          <span class="release">${icon('mobile')}${c.soon}</span>
        </div>
      </div>
      <div class="exhibit" role="group" aria-label="${c.gallery}">
        <div class="stack">
          <a class="feature" href="${printURL(first)}" data-view="${first}" aria-label="${c.enlarge} · ${initial[0]} · ${access(first)}">${image(first,true)}</a>
        </div>
        <div class="browse enhanced">
          ${controls(-1,c.previous)}
          <div class="folio" aria-live="polite" aria-atomic="true"><span id="num">01</span> <span>/</span> ${pad(keys.length)} <i></i><b id="print-name">${initial[0]}</b></div>
          ${controls(1,c.next)}
        </div>
        <small id="print-access" class="access" aria-live="polite">${access(first)}</small>
      </div>
    </div>
  </section>
  <section class="collection" id="gallery">
    <div class="wrap">
      <div class="section-top"><h2>${c.gallery}</h2><p class="enhanced">${c.galleryHint}</p></div>
      <div class="editions">
${join(keys.slice(1),(key,i) => `        <a class="edition" href="${printURL(key)}" data-view="${key}">
          <span class="mat">${image(key)}</span>
          <span class="caption"><span>${c.prints[key][0]}</span>${icon('ext')}</span>
          <small class="access">${access(key)}</small>
        </a>`)}
      </div>
      <p class="small">${c.galleryNote}</p>
    </div>
  </section>
  <section class="seals wrap">
    <div><h2>${c.sealTitle}</h2><p>${c.sealText}</p></div>
    <div class="marks">
      ${join(['清風','聽松','南窗'], (symbol,i) => `<figure><img src="${art}seal-${i}.webp" width="115" height="115" loading="lazy" alt="${symbol}"><figcaption>${c.stamps[i]}<small>${['Qīngfēng','Tīngsōng','Nánchuāng'][i]}</small></figcaption></figure>`)}
    </div>
  </section>
  <section class="plans">
    <div class="wrap">
      <div><h2>${c.plans}</h2><p class="small">${c.ios}</p><a class="inklink" href="support.html#pro">${c.more} ${icon('right')}</a></div>
      <div><h3>${c.free}</h3><p>${c.freeText}</p></div>
      <div><h3>${c.pro}</h3><p>${c.proText}</p></div>
    </div>
  </section>
  <dialog aria-labelledby="compare-title" data-label="${c.enlarge}">
    <div class="dialog-inner">
      <div class="dialog-top"><h2 id="compare-title"></h2><button class="round close" type="button" aria-label="${c.close}">${icon('close')}</button></div>
      <div class="comparison">
        <img class="photo" alt="${c.before}">
        <img class="result" alt="${c.after}">
        <span class="divider">${icon('compare')}</span>
        <input aria-label="${c.slider}" type="range" min="0" max="100" value="65">
      </div>
      <div class="switch-view"><button type="button" data-level="100">${c.before}</button><small>${c.compareHelp}</small><button type="button" data-level="0">${c.after}</button></div>
    </div>
  </dialog>
  <script type="application/json" id="catalog">${JSON.stringify(keys.map(k=>({key:k, name:c.prints[k][0], access:access(k), height:height(k), caption:c.prints[k][1], alt:c.prints[k][2], photo:art+photos[k]+'-photo.webp'})))}</script>
</main>`;
}

function reading(c, root, support) {
  const ids = support ? ['photos', 'seals', 'pro'] : ['photos','storage','backup','purchases','website','contact'];
  const items = support ? c.topics : c.policy;
  const answer = content => Array.isArray(content)
    ? `<dl class="plan-details">${join(content, ([label, text]) => `<dt>${label}</dt><dd>${text}</dd>`)}</dl>`
    : `<p>${content}</p>`;
  const topic = (group,i) => `<section id="${ids[i]}">
        <h2>${group[0]}</h2>
        ${join(group[1], ([q,a])=>`<details class="faq"><summary>${q}</summary>${answer(a)}</details>`)}
        ${i===2 ? `<div class="links">${link('https://support.apple.com/108096',c.restore)} ${link('https://support.apple.com/118223',c.refund)}</div>` : ''}
      </section>`;
  const policy = (group,i) => `<section id="${ids[i]}">
        <h2>${group[0]}</h2>
        ${join(group.slice(1), p=>`<p>${p}</p>`)}
        ${i === 4 ? `<div class="links">${link('https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement',c.github)} ${link('https://www.apple.com/legal/privacy/',c.apple)}</div>` : ''}
        ${i === 5 ? mail : ''}
      </section>`;
  return `<main class="reading" id="main">
  <div class="page-head">
    <div class="wrap">
      <p class="kicker">Yifang</p>
      <h1>${support ? c.help : c.privacy}</h1>
      <p class="intro">${support ? c.helpIntro : c.privacyIntro}</p>
      ${support ? mail : `<time datetime="2026-12-16">${c.date}</time>`}
    </div>
  </div>
  <div class="wrap columns">
    <aside>
      <p class="kicker">${support ? c.helpLabel : c.contents}</p>
      <nav aria-label="${support ? c.helpLabel : c.contents}">
        ${join(items, (it,i)=>`<a href="#${ids[i]}">${it[0]}</a>`)}
        ${support ? `<a href="#contact">${c.contact}</a>` : ''}
      </nav>
    </aside>
    <article class="${support ? 'support' : 'policy'}">
      ${join(items,support ? topic : policy)}
      ${support ? `<section id="contact">
        <h2>${c.mailHeading}</h2>
        <p>${c.mailText}</p>
        <div class="links">${mail}
          <button type="button" class="copy enhanced" data-done="${c.copied}" data-failed="${c.copyFail}">${icon('copy')} <span aria-live="polite">${c.copy}</span></button>
        </div>
      </section>` : ''}
    </article>
  </div>
</main>`;
}

for (const [c, dir] of [...locales, [en, 'en/']]) {
  if (dir) mkdirSync(dir, {recursive:true});
  for (const page of pages) writeFileSync(dir+page, pageHTML(c, dir, page));
}
writeFileSync('404.html',pageHTML(en,'','404.html'));
const xml = locales.flatMap(([,dir])=>pages.map(p=>`  <url><loc>${route(dir,p)}</loc></url>`)).join('\n');
writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${xml}
</urlset>
`);
