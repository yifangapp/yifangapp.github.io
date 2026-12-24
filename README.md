# Yifang · 一方印

The public website for [Yifang for iPhone](https://yifangapp.github.io/). GitHub Pages serves the committed static files from the root of `main`. Keep `.nojekyll` in place.

## Pages

| Language | Overview | Support | Privacy |
| --- | --- | --- | --- |
| English | [Home](https://yifangapp.github.io/) | [Support](/support.html) | [Privacy](/privacy.html) |
| 简体中文 | [首页](https://yifangapp.github.io/zh-hans/) | [技术支持](/zh-hans/support.html) | [隐私政策](/zh-hans/privacy.html) |
| 繁體中文 | [首頁](https://yifangapp.github.io/zh-hant/) | [技術支援](/zh-hant/support.html) | [隱私權政策](/zh-hant/privacy.html) |

The original `/en/` addresses also serve English. Their canonical URLs point to the corresponding root pages. The three language versions work without JavaScript. The optional script adds a photo comparison for Moon Gate, a greeting card picker and email copying on the support page. It also opens the linked answer for `support.html#greeting`, `support.html#materials` and `support.html#pro`.

The [App Store listing](https://apps.apple.com/app/id6845913704) uses a storefront-neutral URL. The two download links and Safari Smart App Banner on each overview page use the same numeric Apple ID in `source/build.mjs`. Keep prices and limited-time offers in the store so visitors see the price for their region.

## Editing

Edit translations in `source/copy.mjs` and shared markup in `source/build.mjs`. Update styles in `assets/style.css` and interactions in `assets/site.js`. From the repository root, run the following with Node.js 20 and Python 3.

```sh
node source/build.mjs
node source/check.mjs
python3 -m http.server 8000 --bind 127.0.0.1
```

Visit [the local preview](http://127.0.0.1:8000/). Check the language switcher on each page, the gallery slider with touch and keyboard, support contact details, and the privacy effective date. Commit the generated pages, robots.txt and sitemap with their sources. The deployment itself needs no package manager or build service.

## Google Search · P1-11A

Use the [Search Console URL-prefix property](https://search.google.com/search-console?resource_id=https%3A%2F%2Fyifangapp.github.io%2F) for the HTTPS root. Preserve the public verification meta tag in the root homepage generator. This tag loads no scripts and requires no visitor tracking.

* Link to the directory URLs above for campaigns. Keep the three legacy English pages and explicit `index.html` addresses accessible. Their canonical links point to the preferred URLs.
* [robots.txt](https://yifangapp.github.io/robots.txt) points to the [sitemap](https://yifangapp.github.io/sitemap.xml). Submit `sitemap.xml` once in Search Console. It lists nine canonical URLs. Each page links to the equivalent English, Simplified Chinese and Traditional Chinese pages, with English as the fallback.
* After a deployment, check the three homepages in URL Inspection. Compare the indexed version and Google's selected canonical with the live page. Request indexing after significant changes if needed. Review impressions, clicks and queries by language once reports populate.
* The English root and its copy share one site name. The app metadata describes a free iPhone download with optional Pro. The site publishes no app reviews, so the app is ineligible for [Google's software app rich result](https://developers.google.com/search/docs/appearance/structured-data/software-app). Keep ratings out of the markup until genuine reviews are visible on the page.

## Checking the gallery

The opening print is Field Note in English and Major Snow in Chinese. Moon Gate uses a Chinese inscription in every locale. Ex Libris follows the selected language. Only Moon Gate, a free layout, offers a photo comparison. The adjacent type samples show a name seal in white and two art names in red.

Use web previews from the native renderer in `assets/prints/`. Render the first print at 768 px wide, the two smaller prints at 648 px, and seal impressions at 216 px. For the comparison, keep only a scaled 648 px copy of the bamboo photo. Keep all other source images and unselected pieces outside the public repository. The checker flags unused prints. Update the three 1200 × 630 sharing cards with the headline and featured print when those change.

The `#greetings` section uses four localized 864 px wide WebP previews rendered with YinKit. Christmas, New Year and Reunion use the Gift, GreetingNewYear and GreetingReunion photos. Birthday uses the strawberry cake from the design sample set. The thumbnail buttons reuse the same files. The initial example follows the visitor’s local date, showing Christmas from December 15 through 25, fireworks from December 26 through January 5, and Birthday otherwise. The four prints are available year-round and appear together without JavaScript.

Version 1.0.1 has 24 layouts per studio, including 22 shared designs and 26 distinct layouts. Six Chinese layouts and seven English layouts have free standard export. Before changing these counts or the free export lists, verify them against the app catalog. Keep the JSON-LD software version in sync with the public release. Run the route checks again after regenerating the site.

## Language switching and greeting card links

On English homepages the envelope link and the two-print preview jump to `#greetings`. The navigation label shortens to “Cards” on narrow screens. Test both the root and the legacy `/en/` address. Share a specific example using `#greetings-gift`, `#greetings-midnight`, `#greetings-reunion` or `#greetings-birthday`. A direct link takes precedence over the seasonal default.

Use the same question IDs across all translations in `source/copy.mjs`. The language switcher carries the current section, reading offset, selected print and expanded questions in a temporary URL fragment. After the translated page loads, only a readable anchor remains. There is no cookie or browser storage. With scripts disabled, language links still open the corresponding page and all prints are visible.

After changes, switch from Simplified Chinese to English to Traditional Chinese on a partially scrolled card and in an open support answer. Check the result with keyboard navigation and on narrow screens. Reload a shared link to confirm that the same card is selected.

## Credits

Digital prints, sample images, paper, app icon and seal impressions come from Yifang. Some sample scenes and textures are AI-generated. The site serves Latin subsets of [Newsreader](https://github.com/productiontype/Newsreader) and [DM Sans](https://github.com/googlefonts/dm-fonts) locally under the SIL Open Font License. See the [Newsreader license](assets/fonts/newsreader-OFL.txt) and [DM Sans license](assets/fonts/dmsans-OFL.txt).
