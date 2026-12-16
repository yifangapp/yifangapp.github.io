// Run from the repository root after generating the HTML.
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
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
    if (page === 'index.html') {
      const prints = JSON.parse(html.match(/id="catalog">(.+?)<\/script>/)[1]);
      assert.equal(new Set(prints.map(it=>it.key)).size, 7);
      for (const p of prints) resource(p.photo,file);
    } else {
      assert.ok(html.includes('mailto:yifangyin.support@proton.me'));
      if (page === 'support.html') {
        assert.equal(html.match(/class="faq"/g)?.length,10);
        const comparison = html.match(/<dl class="plan-details">([\s\S]*?)<\/dl>/)?.[1];
        assert.ok(comparison, file);
        const parts = [...comparison.matchAll(/<dt>([^<]+)<\/dt><dd>([^<]+)<\/dd>/g)];
        assert.equal(parts.length, 4, file);
        assert.deepEqual(parts[0][2].match(/\d+/g).sort(), ['1', '10', '1080', '3', '5', '6'], file);
        for (const [i, terms] of [['PNG'], ['Pro', '2160'], ['2–9', '2048', 'PNG'], ['Pro']].entries()) {
          for (const term of terms) assert.ok(parts[i][0].includes(term), file + ' · ' + term);
        }
      }
    }
  }
}
check('404.html');
for (const [, path] of read('assets/style.css').matchAll(/url\("(.+?)"\)/g)) {
  assert.ok(existsSync(posix.join('assets',path)), path);
}
console.log('Checked 12 localized routes, 404, sitemap, contacts and local assets.');
