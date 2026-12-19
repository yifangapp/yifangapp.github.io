# Yifang · 一方印

The public website for [Yifang for iPhone](https://yifangapp.github.io/). GitHub Pages serves the committed static files from the root of `main`. Keep `.nojekyll` in place.

## Pages

| Language | Overview | Support | Privacy |
| --- | --- | --- | --- |
| English | [Home](/index.html) | [Support](/support.html) | [Privacy](/privacy.html) |
| 简体中文 | [首页](/zh-hans/index.html) | [技术支持](/zh-hans/support.html) | [隐私政策](/zh-hans/privacy.html) |
| 繁體中文 | [首頁](/zh-hant/index.html) | [技術支援](/zh-hant/support.html) | [隱私權政策](/zh-hant/privacy.html) |

The original `/en/` addresses also serve English. Their canonical URLs point to the corresponding root pages. The three language versions work without JavaScript. The optional script adds print comparisons, browsing controls and email copying.

## Editing

Edit translations in `source/copy.mjs` and shared markup in `source/build.mjs`. Update styles in `assets/style.css` and interactions in `assets/site.js`. From the repository root, run the following with Node.js 20 and Python 3.

```sh
node source/build.mjs
node source/check.mjs
python3 -m http.server 8000 --bind 127.0.0.1
```

Visit [the local preview](http://127.0.0.1:8000/). Check the language switcher on each page, the gallery slider with touch and keyboard, support contact details, and the privacy effective date. Commit the generated pages and sitemap with their sources. The deployment itself needs no package manager or build service.

## Checking the gallery

The homepage highlights 10 examples. The studio and export label below each one describe the actual print shown. Folding Fan, Arched Window and Ex Libris use a distinct native sample for each locale. Keep the corresponding photo, translated caption and export label together when replacing an example. Check the comparison at mobile width and open `support.html#pro` directly.

The 1.0 gallery lists 23 layouts per studio, including 21 shared designs. There are 25 distinct layouts across both studios. Before changing these counts or the free export lists, verify them against the current app catalog. Run the route checks again after regenerating the site.

## Credits

Digital prints, sample images, paper, app icon and seal impressions come from Yifang. Some sample scenes and textures are AI-generated. The site serves Latin subsets of [Newsreader](https://github.com/productiontype/Newsreader) and [DM Sans](https://github.com/googlefonts/dm-fonts) locally under the SIL Open Font License. See the [Newsreader license](assets/fonts/newsreader-OFL.txt) and [DM Sans license](assets/fonts/dmsans-OFL.txt).
