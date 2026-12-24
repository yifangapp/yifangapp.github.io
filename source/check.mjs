// Run from the repository root after generating the HTML.
import assert from 'node:assert/strict';
import {existsSync, readFileSync, readdirSync} from 'node:fs';
import {posix} from 'node:path';

const read = file => readFileSync(file, 'utf8');
const base = 'https://yifangapp.github.io/';
const map = read('sitemap.xml');
const store = 'https://apps.apple.com/app/id6845913704';
const urls = [...map.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
assert.equal(urls.length, 9, 'Only the three canonical pages per language belong in the sitemap');
assert.equal(read('robots.txt').trim(), `User-agent: *\nAllow: /\n\nSitemap: ${base}sitemap.xml`);
const resource = (path, file) => {
  const url = new URL(path, base + file);
  if (url.origin !== new URL(base).origin) return;
  const target = url.pathname.slice(1) + (url.pathname.endsWith('/') ? 'index.html' : '');
  assert.ok(existsSync(target), file + ' → ' + target);
  if (url.hash) assert.ok(read(target).includes('id="' + url.hash.slice(1) + '"'), url.href);
};
const locales = {'':'en', 'en/':'en', 'zh-hans/':'zh-Hans', 'zh-hant/':'zh-Hant'};
const used = new Set();
const titles = new Set();
const descriptions = new Set();
const greeting = {en: 'Greeting Card', 'zh-Hans':'祝笺', 'zh-Hant':'祝箋'};

function checkSearch(html, file, language, canonical) {
  const head = html.split('</head>')[0];
  const one = pattern => {
    const matches = [...head.matchAll(pattern)];
    assert.equal(matches.length, 1, file + ' · ' + pattern);
    assert.ok(matches[0][1].trim(), file);
    return matches[0][1];
  };
  const title = one(/<title>([^<]+)<\/title>/g);
  const description = one(/<meta name="description" content="([^"]+)">/g);
  assert.equal(one(/<link rel="canonical" href="([^"]+)">/g), canonical, file);
  assert.equal(one(/<meta property="og:url" content="([^"]+)">/g), canonical, file);
  assert.doesNotMatch(head, /noindex|nofollow/i, file);
  assert.ok(urls.includes(canonical), file);
  if (!file.startsWith('en/')) {
    titles.add(title);
    descriptions.add(description);
  }
  const slug = canonical.split('/').pop();
  const alternates = {en: base + slug, 'zh-Hans': base + 'zh-hans/' + slug,
    'zh-Hant': base + 'zh-hant/' + slug, 'x-default': base + slug};
  const links = [...head.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)];
  assert.equal(links.length, 4, file);
  assert.deepEqual(Object.fromEntries(links.map(m => m.slice(1))), alternates, file);
  const switches = [...html.matchAll(/<a href="([^"]+)" lang="([^"]+)" hreflang="([^"]+)"/g)];
  assert.equal(switches.length, 3, file);
  for (const [, path, lang, target] of switches) {
    assert.equal(lang, target, file);
    assert.equal(new URL(path, base + file).href, alternates[lang], file);
  }
  const verify = [...head.matchAll(/<meta name="google-site-verification" content="[A-Za-z0-9_-]+">/g)];
  assert.equal(verify.length, file === 'index.html' ? 1 : 0, file);
  const schemas = [...head.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  assert.equal(schemas.length, slug ? 0 : 1, file);
  if (slug) return;
  const data = JSON.parse(schemas[0][1]);
  assert.equal(data['@context'], 'https://schema.org');
  const website = data['@graph'].find(item => item['@type'] === 'WebSite');
  assert.equal(Boolean(website), language === 'en', file);
  if (website) {
    assert.equal(website.url, base);
    assert.equal(website.name, 'Yifang');
    assert.equal(website.alternateName, '一方印');
  }
  const app = data['@graph'].find(item => item['@type'] === 'SoftwareApplication');
  assert.ok(app, file);
  assert.equal(app.name, language === 'en' ? 'Yifang' : '一方印');
  assert.equal(app.url, canonical);
  assert.equal(app.description, description);
  assert.equal(app.softwareVersion, '1.0.1');
  assert.ok(description.toLowerCase().includes(greeting[language].toLowerCase()), file);
  assert.equal(app.downloadUrl, store);
  assert.deepEqual(app.offers, {'@type': 'Offer', price: 0, url: store});
  assert.ok(!('aggregateRating' in app || 'review' in app), 'Only publish reviews visible on the page');
  resource(app.image, file);
  resource(app['@id'], file);
}

function check(file) {
  const html = read(file);
  assert.equal(html.match(/<h1>/g)?.length, 1, file);
  for (const [, path] of html.matchAll(/(?:src|href)="([^"]+)"/g)) resource(path, file);
  for (const [, path] of html.matchAll(/<a [^>]*?href="([^"]+)"/g)) {
    if (path.startsWith('#')) continue;
    const url = new URL(path, base + file);
    url.hash = '';
    if (url.origin === new URL(base).origin) assert.ok(urls.includes(url.href), file + ' → ' + path);
  }
  for (const [image] of html.matchAll(/<img [^>]+>/g)) {
    // Thumbnails repeat the adjacent button labels and full print descriptions.
    const decorative = image.includes('assets/icon.png') || /class="card-(thumb|mini)"/.test(image);
    assert.match(image, decorative ? /alt=""/ : /alt="[^"]+"/, file);
  }
  for (const [, path] of html.matchAll(/<(?:img|script) [^>]*?src="([^"]+)"/g)) {
    assert.equal(new URL(path, base + file).origin, new URL(base).origin);
  }
  const ids = [...html.matchAll(/ id="([^"]+)"/g)].map(m => m[1]);
  assert.equal(new Set(ids).size, ids.length, file + ' · duplicate fragment');
  assert.match(html, /class="cards-link" href="[^"]*#greetings"/, file);
  assert.doesNotMatch(html, /preview\.(css|js)|~section~/, file);
  assert.doesNotMatch(html, /undefined|yifangyin\.github\.io/);
  return html;
}
for (const [dir, language] of Object.entries(locales)) {
  for (const page of ['index.html','support.html','privacy.html']) {
    const file = dir + page;
    const html = check(file);
    assert.ok(html.includes('<html lang="' + language + '">'), file);
    const canonical = base + (dir === 'en/' ? '' : dir) + (page === 'index.html' ? '' : page);
    checkSearch(html, file, language, canonical);
    assert.equal(html.includes('<span class="long-label">Greeting cards</span><span class="short-label">Cards</span>'), language === 'en', file);
    const featured = language === 'en' && page === 'index.html';
    assert.equal(html.includes('class="feature-link" href="#greetings"'), featured, file);
    assert.equal((html.match(/class="card-mini"/g) || []).length, featured ? 2 : 0, file);
    if (featured) assert.match(html, /Photo greeting cards<\/span><small>Explore four examples/, file);
    resource(html.match(/property="og:image" content="([^"]+)"/)[1], file);
    assert.doesNotMatch(html, /coming soon|即将登陆|即將登陸/i);
    assert.equal(html.includes('name="apple-itunes-app"'), page === 'index.html', file);
    if (page !== 'privacy.html') {
      assert.match(html, language === 'en' ? /24 layouts[^<]*7 English and 6 Chinese/ : /24 款[^<]*中文 6 款、英文 7 款/, file);
      assert.doesNotMatch(html, /23 (layouts|款)|21 (designs|款共用)|25 (distinct|款)/, file);
    }
    if (page === 'index.html') {
      assert.ok(html.includes('name="apple-itunes-app" content="app-id=6845913704"'), file);
      for (const section of ['hero','plans']) {
        const area = html.split(`<section class="${section}"`)[1].split('</section>')[0];
        assert.match(area, /href="https:\/\/apps\.apple\.com\/app\/id6845913704">[^<]*App Store/, file);
      }
      assert.ok(html.includes('href="#seals"'), file);
      const eng = language === 'en';
      const expected = [eng ? 'field' : 'winter', 'seal-owner', 'seal-breeze', 'seal-pines',
        'moon-' + (language === 'zh-Hant' ? 'zh-Hant' : 'zh-Hans'), 'book-' + language];
      const files = [...html.matchAll(/<img src="(?:\.\.\/)?assets\/prints\/([^"]+)\.webp"/g)];
      assert.deepEqual(files.map(m => m[1]), expected, file);
      for (const name of expected) used.add(name + '.webp');
      assert.ok(html.indexOf('id="seals"') < html.indexOf('id="gallery"'), file);
      assert.match(html, /120/);
      const cards = html.split('<section id="greetings"')[1].split('</section>')[0];
      assert.ok(html.includes('href="#greetings"'), file);
      assert.ok(cards.includes('18') && cards.includes('support.html#greeting'), file);
      const keys = ['gift','midnight','reunion','birthday'];
      assert.deepEqual([...cards.matchAll(/aria-controls="print-([^"]+)"/g)].map(m => m[1]), keys, file);
      for (const key of keys) {
        assert.ok(cards.includes(`id="greetings-${key}"`), file);
        const name = key + '-' + language + '.webp';
        assert.ok(cards.includes(`id="print-${key}" src="${dir ? '../' : ''}assets/prints/${name}"`), file);
        assert.equal(cards.split(name).length, 3, file);
        used.add(name);
      }
      assert.doesNotMatch(html, /data-view=|data-dir=|id="catalog"|assets\/art\//);
      assert.equal(html.match(/aria-haspopup="dialog"/g)?.length, 1, file);
      assert.match(html, /moon-[^"]+\.webp"[^>]*>\s*<button class="compare/);
      const photos = [...html.matchAll(/data-src="([^"]+)"/g)];
      assert.equal(photos.length, 1, file);
      assert.ok(photos[0][1].endsWith('assets/prints/bamboo.webp'));
      resource(photos[0][1],file);
      used.add('bamboo.webp');
      const access = [...html.matchAll(/<small class="access">([^<]+)<\/small>/g)].map(m=>m[1]);
      const cn = eng ? 'Chinese' : '中文';
      const studio = eng ? 'English' : cn;
      assert.deepEqual(access.map(s=>s.split(' · ')[0]), [studio, cn, studio], file);
      assert.deepEqual(access.map(s=>s.includes('Pro')), [!eng,false,true], file);
      assert.equal(html.match(/class="marks"/g)?.length,1);
      for (const seal of ['沈若溪印','清風','聽松']) assert.match(html, new RegExp('alt="[^"]*' + seal), file);
      for (const id of ['pro', 'materials', 'greeting']) {
        const path = html.match(new RegExp('href="([^"]*support.html#' + id + ')"'))?.[1];
        assert.equal(new URL(path, base + file).href, canonical + 'support.html#' + id, file);
      }
      assert.doesNotMatch(html, /\bAI\b|artificial intelligence|人工智能|人工智慧/i);
      assert.ok(html.includes('content="' + base + 'assets/share-' + language + '.jpg"'),file);
    } else {
      assert.ok(html.includes('mailto:yifangyin.support@proton.me'));
      if (page === 'support.html') {
        assert.equal(html.match(/class="faq"/g)?.length,16);
        const ids = [...html.matchAll(/<details class="faq" id="([^"]+)"/g)].map(m => m[1]);
        assert.deepEqual(ids, ['greeting','another-card','fit-photo','open-photo','save-photo','back-note','materials',
          'make-seal','keyboard','drafts','transfer','compare-plans','free-prints','pro-drafts','restore','price'], file);
        const guide = html.match(/<details class="faq" id="greeting">([\s\S]*?)<\/details>/)?.[1];
        assert.ok(guide?.includes(greeting[language]) && guide.includes('18') && guide.includes('1080'), file);
        assert.match(html, /Write another|再写一张|再寫一張/, file);
        const materials = html.match(/<details class="faq" id="materials">([\s\S]*?)<\/details>/)?.[1];
        const origin = {en: 'artificial intelligence', 'zh-Hans': '人工智能', 'zh-Hant': '人工智慧'};
        assert.ok(materials?.includes(origin[language]), file);
        const comparison = html.match(/<dl class="plan-details">([\s\S]*?)<\/dl>/)?.[1];
        assert.ok(comparison, file);
        const parts = [...comparison.matchAll(/<dt>([^<]+)<\/dt><dd>([^<]+)<\/dd>/g)];
        assert.equal(parts.length, 4, file);
        for (const word of ['120','zhulu','22','26','Field Note','Deckled Paper','Daybook','Moon Gate','Octagonal Window','Postcard','Greeting Card']) {
          assert.ok(html.includes(word), file + ' · ' + word);
        }
        assert.deepEqual(parts[0][2].match(/\d+/g).sort(), ['1', '1080', '24', '3', '6', '7'], file);
        for (const [i, terms] of [['PNG'], ['Pro', '2160'], ['2–9', '2048', 'PNG'], ['Pro']].entries()) {
          for (const term of terms) assert.ok(parts[i][0].includes(term), file + ' · ' + term);
        }
      }
    }
  }
}
assert.equal(titles.size, 9, 'Each canonical page needs a unique title');
assert.equal(descriptions.size, 9, 'Each canonical page needs a unique description');
const missing = check('404.html');
assert.match(missing, /<meta name="robots" content="noindex">/);
assert.doesNotMatch(missing, /rel="canonical"|google-site-verification|application\/ld\+json/);
// Unlinked files in the Pages tree are still public. Keep only the samples we display.
assert.deepEqual(readdirSync('assets/prints').sort(), [...used].sort(), 'Unexpected or missing website artwork');
assert.ok(!existsSync('assets/art'), 'Remove the old full-size artwork directory');
assert.deepEqual(readdirSync('assets').filter(f=>f.endsWith('.jpg')).sort(),
  ['share-en.jpg','share-zh-Hans.jpg','share-zh-Hant.jpg']);
for (const [, path] of read('assets/style.css').matchAll(/url\("(.+?)"\)/g)) {
  assert.ok(existsSync(posix.join('assets',path)), path);
}
console.log('Checked 9 canonical pages, 3 English aliases, 404, robots, sitemap, hreflang, metadata, JSON-LD, Google tag, contacts, App Store links and gallery.');
