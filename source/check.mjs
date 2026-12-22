// Run from the repository root after generating the HTML.
import assert from 'node:assert/strict';
import {existsSync, readFileSync, readdirSync} from 'node:fs';
import {posix} from 'node:path';

const read = file => readFileSync(file, 'utf8');
const base = 'https://yifangapp.github.io/';
const map = read('sitemap.xml');
const resource = (path, file) => {
  const url = new URL(path, base + file);
  if (url.origin !== new URL(base).origin) return;
  const target = url.pathname.slice(1) + (url.pathname.endsWith('/') ? 'index.html' : '');
  assert.ok(existsSync(target), file + ' → ' + target);
  if (url.hash) assert.ok(read(target).includes('id="' + url.hash.slice(1) + '"'), url.href);
};
const locales = {'':'en', 'en/':'en', 'zh-hans/':'zh-Hans', 'zh-hant/':'zh-Hant'};
const used = new Set();
function check(file) {
  const html = read(file);
  assert.equal(html.match(/<h1>/g)?.length, 1, file);
  for (const [, path] of html.matchAll(/(?:src|href)="([^"]+)"/g)) resource(path, file);
  for (const [, path] of html.matchAll(/<(?:img|script) [^>]*?src="([^"]+)"/g)) {
    assert.equal(new URL(path, base + file).origin, new URL(base).origin);
  }
  assert.doesNotMatch(html, /undefined|yifangyin\.github\.io/);
  return html;
}
for (const [dir, language] of Object.entries(locales)) {
  for (const page of ['index.html','support.html','privacy.html']) {
    const file = dir + page;
    const html = check(file);
    assert.ok(html.includes('<html lang="' + language + '">'), file);
    const canonical = base + (dir === 'en/' ? '' : dir) + (page === 'index.html' ? '' : page);
    assert.ok(html.includes('rel="canonical" href="' + canonical + '"'));
    assert.ok(map.includes('<loc>' + canonical + '</loc>'));
    resource(html.match(/property="og:image" content="([^"]+)"/)[1], file);
    assert.doesNotMatch(html, /coming soon|即将登陆|即將登陸/i);
    assert.equal(html.includes('name="apple-itunes-app"'), page === 'index.html', file);
    if (page === 'index.html') {
      assert.ok(html.includes('name="apple-itunes-app" content="app-id=6845913704"'), file);
      for (const section of ['hero','plans']) {
        const area = html.split(`<section class="${section}">`)[1].split('</section>')[0];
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
      assert.match(html, /23/);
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
      for (const seal of ['沈若溪','清風','聽松']) assert.ok(html.includes('alt="' + seal + '"'), file);
      assert.ok(html.includes('href="support.html#pro"'),file);
      assert.ok(html.includes('href="support.html#materials"'),file);
      assert.doesNotMatch(html, /\bAI\b|artificial intelligence|人工智能|人工智慧/i);
      assert.ok(html.includes('content="' + base + 'assets/share-' + language + '.jpg"'),file);
    } else {
      assert.ok(html.includes('mailto:yifangyin.support@proton.me'));
      if (page === 'support.html') {
        assert.equal(html.match(/class="faq"/g)?.length,14);
        const materials = html.match(/<details class="faq" id="materials">([\s\S]*?)<\/details>/)?.[1];
        const origin = {en: 'artificial intelligence', 'zh-Hans': '人工智能', 'zh-Hant': '人工智慧'};
        assert.ok(materials?.includes(origin[language]), file);
        const comparison = html.match(/<dl class="plan-details">([\s\S]*?)<\/dl>/)?.[1];
        assert.ok(comparison, file);
        const parts = [...comparison.matchAll(/<dt>([^<]+)<\/dt><dd>([^<]+)<\/dd>/g)];
        assert.equal(parts.length, 4, file);
        for (const word of ['120','zhulu','21','25','Field Note','Deckled Paper','Daybook','Moon Gate','Octagonal Window','Postcard']) {
          assert.ok(html.includes(word), file + ' · ' + word);
        }
        assert.deepEqual(parts[0][2].match(/\d+/g).sort(), ['1', '1080', '23', '3', '5', '6'], file);
        for (const [i, terms] of [['PNG'], ['Pro', '2160'], ['2–9', '2048', 'PNG'], ['Pro']].entries()) {
          for (const term of terms) assert.ok(parts[i][0].includes(term), file + ' · ' + term);
        }
      }
    }
  }
}
check('404.html');
// Unlinked files in the Pages tree are still public. Keep only the samples we display.
assert.deepEqual(readdirSync('assets/prints').sort(), [...used].sort(), 'Unexpected or missing website artwork');
assert.ok(!existsSync('assets/art'), 'Remove the old full-size artwork directory');
assert.deepEqual(readdirSync('assets').filter(f=>f.endsWith('.jpg')).sort(),
  ['share-en.jpg','share-zh-Hans.jpg','share-zh-Hant.jpg']);
for (const [, path] of read('assets/style.css').matchAll(/url\("(.+?)"\)/g)) {
  assert.ok(existsSync(posix.join('assets',path)), path);
}
console.log('Checked 12 localized routes, 404, sitemap, contacts, 3 prints per page and one photo comparison.');
