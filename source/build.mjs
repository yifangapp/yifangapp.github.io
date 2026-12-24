// Render all public routes to standalone HTML. No client-side localization or build service.
import { writeFileSync, mkdirSync } from 'node:fs';
import { en, zh, tw } from './copy.mjs';

const site = 'https://yifangapp.github.io/';
const appId = '6845913704';
const storeUrl = `https://apps.apple.com/app/id${appId}`;
const email = 'yifangyin.support@proton.me';
const pages = ['index.html', 'support.html', 'privacy.html'];
const locales = [[en, ''], [zh, 'zh-hans/'], [tw, 'zh-hant/']];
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
const envelope = '<svg aria-hidden="true" width="21" height="19" viewBox="0 0 24 20" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><rect x="1.7" y="2.5" width="20.6" height="15.2" rx="1.7"/><path d="m2.9 4 9.1 6.7L21.1 4M2.8 16.8l6.3-6.2M21.2 16.8l-6.3-6.2"/><circle cx="12" cy="10.7" r="2.55" fill="currentColor" stroke="none"/></svg>';
const link = (url, text) => `<a class="inklink" href="${url}">${text} ${icon('ext')}</a>`;
const mail = `<a class="mail" href="mailto:${email}">${email}</a>`;
const join = (arr, render) => arr.map(render).join('\n');
// Keep /en/ working for older links, but always send new visitors to the root English pages.
const path = (dir, page) => (dir === 'en/' ? '' : dir) + (page === 'index.html' ? '' : page);
const route = (dir, page) => site + path(dir, page);

function overviewMetadata(c, directory, canonical) {
  const languages = locales.map(([loc]) => loc.lang);
  const graph = [];
  // Google uses one site name for the whole host. Include it on the duplicate English home too.
  if (c === en) graph.push({
    '@type': 'WebSite', name: en.name, alternateName: zh.name, url: site, inLanguage: languages
  });
  graph.push({
    '@type': 'SoftwareApplication', '@id': site + '#app',
    name: c.name, alternateName: c === en ? zh.name : en.name,
    url: canonical, description: c.desc, image: site + 'assets/icon.png',
    applicationCategory: 'MultimediaApplication', operatingSystem: 'iOS 17 or later',
    inLanguage: languages, downloadUrl: storeUrl, softwareVersion: '1.0.1',
    // Free download, optional Pro purchase. No public reviews or ratings on the site.
    offers: {'@type': 'Offer', price: 0, url: storeUrl}
  });
  const schema = JSON.stringify({'@context': 'https://schema.org', '@graph': graph}, null, 2)
    .replaceAll('<', '\\u003c');
  const verification = directory === ''
    ? '<meta name="google-site-verification" content="KBwzMplqeQCXjtBs9cP5wZp1hxdmgKxuiivMbnTKyXQ">\n' : '';
  return `${verification}<meta name="apple-itunes-app" content="app-id=${appId}">
<script type="application/ld+json">
${schema}
</script>
`;
}

function pageHTML(c, directory, page) {
  const pageNo = pages.indexOf(page);
  const root = pageNo === -1 ? '/' : directory ? '../' : '';
  const canonical = route(directory, page);
  const href = (target, dir = directory) => root + path(dir, target) || './';
  const title = [c.title, c.helpTitle, c.privacy + ' · ' + c.name][pageNo] || c.missing;
  const desc = [c.desc, c.helpDesc, c.privacyDesc][pageNo] || c.missing;
  const logo = `<a class="wordmark" href="${href('index.html')}"><img src="${root}assets/icon.png" alt="" width="42" height="42">${c.name}</a>`;
  const language = `<details class="languages">
    <summary aria-label="${c.languages} · ${c.switch}">${icon('globe')}${c.switch}${icon('more')}</summary>
    <div>${join(locales, ([loc, dir]) => `<a href="${href(pageNo < 0 ? 'index.html' : page, dir)}" lang="${loc.lang}" hreflang="${loc.lang}"${loc === c ? ' aria-current="true"' : ''}>${loc.switch}${loc === c ? icon('check') : ''}</a>`)}</div>
  </details>`;
  const cardsUrl = (pageNo === 0 ? '' : href('index.html')) + '#greetings';
  const cardsNav = c === en
    ? `${envelope}<span class="long-label">${c.cards.label}</span><span class="short-label">${c.cards.nav}</span>`
    : c.cards.nav;
  const body = pageNo === 0 ? overview(c, root, href('support.html')) : pageNo > 0 ? reading(c, root, pageNo === 1) :
      `<main class="wrap absent" id="main"><span class="kicker">404</span><h1>${c.missing}</h1><a class="primary" href="/">${icon('left')} ${c.home}</a></main>`;
  return `<!doctype html>
<html lang="${c.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta name="theme-color" content="#f8f5ed">
${pageNo === 0 ? overviewMetadata(c, directory, canonical) : ''}${pageNo < 0 ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${canonical}">
${join(locales, ([loc, dir]) => `<link rel="alternate" hreflang="${loc.lang}" href="${route(dir,page)}">`)}
<link rel="alternate" hreflang="x-default" href="${route('',page)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${en.name}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${site}assets/share-${c.lang}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">`}
<link rel="icon" href="${root}assets/icon.png" type="image/png">
<link rel="apple-touch-icon" href="${root}assets/icon.png">
<link rel="stylesheet" href="${root}assets/style.css?v=9">
<script defer src="${root}assets/site.js?v=8"></script>
</head>
<body id="top">
<a class="skip" href="#main">${c.skip}</a>
<header class="wrap mast">
  ${logo}
  <nav aria-label="${c.menu}">${join(pages,(p,i) => `<a href="${href(p)}"${pageNo === i ? ' aria-current="page"' : ''}>${c.nav[i]}</a>` +
    (i === 0 ? `<a class="cards-link" href="${cardsUrl}">${cardsNav}</a>` : ''))}</nav>
  ${language}
</header>
${body}
<footer>
  <div class="wrap foot">
    ${logo}
    <span>© 2026 Yifang</span>
    <a href="${href('support.html')}">${c.help}</a>
    <a href="${href('privacy.html')}">${c.privacy}</a>
    <a class="to-top" aria-label="${c.top}" href="#top">${icon('up')}</a>
  </div>
</footer>
</body>
</html>
`.replace(/^ +$\n/gm, "");
}

function greetings(c, art, supportUrl) {
  const cards = c.cards;
  const occasions = ['gift', 'midnight', 'reunion', 'birthday'];
  const src = key => `${art}${key}-${c.lang}.webp`;
  return `<section id="greetings" aria-labelledby="greeting-title">
    ${join(occasions, key => `<span id="greetings-${key}" class="card-marker" aria-hidden="true"></span>`)}
    <div class="wrap greetings">
      <div class="greeting-copy">
        <p class="kicker">${cards.label} · ${c.exportLabels[0]}</p>
        <h2 id="greeting-title">${cards.heading[0]}${c === en ? ' ' : ''}<em>${cards.heading[1]}</em></h2>
        <p>${Array.isArray(cards.text) ? cards.text.join('<br class="phone-break">') : cards.text}</p>
      </div>
      <div class="card-prints" aria-live="polite" aria-atomic="true">
        ${join(occasions, key => `<img id="print-${key}" src="${src(key)}" width="864" height="${key === 'birthday' ? 1080 : 880}" loading="lazy" alt="${cards[key][1]}">`)}
      </div>
      <div class="card-picker enhanced" role="group" aria-label="${cards.choose}">
        ${join(occasions, key => `<button type="button" aria-controls="print-${key}"><span><img class="card-thumb" loading="lazy" src="${src(key)}" width="864" height="${key === 'birthday' ? 1080 : 880}" alt=""></span>${cards[key][0]}</button>`)}
      </div>
      <a class="inklink" href="${supportUrl}#greeting">${cards.help} ${icon('right')}</a>
    </div>
  </section>`;
}

function cardFeature(art) {
  return `<a class="feature-link" href="#greetings">
  <span class="postcards" aria-hidden="true"><img class="card-mini" width="54" height="55" src="${art}reunion-en.webp" alt=""><img class="card-mini" width="54" height="55" src="${art}gift-en.webp" alt=""></span>
  <span class="prompt"><span>${en.cards.feature}</span><small>${en.cards.examples}</small></span>
  <svg width="36" height="36" viewBox="0 0 36 36" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="18" cy="18" r="17.3" opacity=".48"/><path d="M18 10.8v14.4m-6.2-6.3 6.2 6.3 6.2-6.3" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
</a>`;
}

function overview(c, root, supportUrl) {
  const art = root + 'assets/prints/';
  const download = `<a class="primary download" href="${storeUrl}">${c.download} ${icon('ext')}</a>`;
  const first = c === en ? 'field' : 'winter';
  // Use a Chinese inscription for Moon Gate in every locale. Only this free print has a comparison.
  const moon = 'moon-' + (c === tw ? tw.lang : zh.lang);
  const file = {moon, book:'book-' + c.lang, [first]:first};
  const access = key => {
    const english = c === en && key !== 'moon';
    return c.studioLabels[english ? 0 : 1] + ' · ' + c.exportLabels[key === 'moon' || key === 'field' ? 0 : 1];
  };
  const image = (key, width, height) => `<img src="${art}${file[key]}.webp" ${key === first ? 'fetchpriority="high"' : 'loading="lazy"'} alt="${c.prints[key][1]}" width="${width}" height="${height}">`;
  const caption = key => `<figcaption><span class="caption">${c.prints[key][0]}</span><small class="access">${access(key)}</small></figcaption>`;
  return `<main id="main">
  <section class="hero">
    <div class="wrap spread">
      <div class="pitch">
        <p class="kicker">${c.eyebrow}</p>
        <h1>${c.heading[0]}<br><em>${c.heading[1]}</em></h1>
        <p class="intro">${c.intro}</p>
        <div class="actions">
          ${download}
          <a class="inklink" href="#seals">${c.cta} ${icon('down')}</a>
        </div>
        <p class="release">${icon('mobile')}${c.availability}</p>
        ${c === en ? cardFeature(art) : ''}
      </div>
      <figure class="exhibit" id="featured">
        <div class="stack">${image(first,768,first === 'field' ? 960 : 1024)}</div>
        ${caption(first)}
      </figure>
    </div>
  </section>
  <section class="seals wrap" id="seals">
    <div>
      <h2>${c.sealTitle}</h2>
      <p>${c.sealText}</p>
      <a class="inklink" href="#gallery">${c.viewPrints} ${icon('down')}</a>
    </div>
    <div class="marks" id="seal-prints">
      ${join(['owner','breeze','pines'], (key,i) => `<figure><img src="${art}seal-${key}.webp" width="216" height="216" loading="lazy" alt="${c.stamps[i][2]}"><figcaption>${c.stamps[i][0]}<small>${c.stamps[i][1]}</small></figcaption></figure>`)}
    </div>
  </section>
  <section class="collection" id="gallery">
    <div class="wrap">
      <h2>${c.gallery[0]} <em>${c.gallery[1]}</em></h2>
      <p class="story">${c.story}</p>
      <div class="editions" id="editions">
        <figure>
          <div class="mat">
            ${image('moon',648,864)}
            <button class="compare enhanced" aria-haspopup="dialog" aria-label="${c.prints.moon[0]} · ${c.compare}">${icon('compare')}${c.compare}</button>
          </div>
          ${caption('moon')}
        </figure>
        <figure>
          <div class="mat">${image('book',648,819)}</div>
          ${caption('book')}
        </figure>
      </div>
      <p class="invitation">${c.invitation}</p>
      <p class="small">${c.galleryNote} <a href="${supportUrl}#materials">${c.sources}</a></p>
    </div>
  </section>
  ${greetings(c, art, supportUrl)}
  <section class="plans" id="app">
    <div class="wrap">
      <div>
        <h2>${c.plans}</h2>
        <p class="small">${c.ios}</p>
        ${download}
        <div><a class="inklink" href="${supportUrl}#pro">${c.more} ${icon('right')}</a></div>
      </div>
      <div><h3>${c.free}</h3><p>${c.freeText}</p></div>
      <div><h3>${c.pro}</h3><p>${c.proText}</p></div>
    </div>
  </section>
  <dialog aria-labelledby="compare-title">
    <div class="dialog-inner">
      <div class="dialog-top"><h2 id="compare-title">${c.prints.moon[0]}</h2><button class="round close" type="button" aria-label="${c.close}">${icon('close')}</button></div>
      <div class="comparison">
        <img class="photo" data-src="${art}bamboo.webp" alt="${c.before}">
        <img class="result" alt="${c.prints.moon[1]}">
        <span class="divider">${icon('compare')}</span>
        <input aria-label="${c.slider}" type="range" min="0" max="100" value="38">
      </div>
      <div class="switch-view"><button type="button" data-level="100">${c.before}</button><small>${c.compareHelp}</small><button type="button" data-level="0">${c.after}</button></div>
    </div>
  </dialog>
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
        ${join(group[1], ([q,a,id])=>`<details class="faq" id="${id}"><summary>${q}</summary>${answer(a)}</details>`)}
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
writeFileSync('robots.txt', `User-agent: *
Allow: /

Sitemap: ${site}sitemap.xml
`);
const xml = locales.flatMap(([,dir])=>pages.map(p=>`  <url><loc>${route(dir,p)}</loc></url>`)).join('\n');
writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${xml}
</urlset>
`);
