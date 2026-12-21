// Run after the production build. Every Pagefind request is served from dist/ in memory.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { createInstance } from '../dist/pagefind/pagefind.js';
import { searchExcerpt } from '../src/lib/search-excerpt.ts';
import { categories, chapters } from '../src/data/product.ts';
import { media, dimensions, batchSlots, rangeSelectPoster, propAiDemoPoster, umbrellaComparisonPoster, umbrellaCredit } from '../src/data/media.ts';

const origin = 'https://bearmon510.github.io';
const base = '/tairetsu-maker-info/';
const guideBase = base + 'guides/';
const guides = {
  stage: {
    slug: 'stage-basics', query: '横目盛り',
    files: ['stage-100-2d.webp', 'roster-board.webp', 'stage-100-3d.webp'],
  },
  batch: {
    slug: 'batch-placement', query: '動線最適',
    files: ['batch-placement.webp', 'batch-placement.mp4'],
  },
  mirror: {
    slug: 'mirror-and-swap', query: 'ミラー配置',
    files: ['mirror-placement.webp', 'swap-mode.webp'],
  },
  select: {
    slug: 'range-selection', query: '範囲選択',
    files: ['range-select-move.mp4', 'range-select-transform.webp'],
  },
  takes: {
    slug: 'choreo-assist-and-takes', query: '比較テイク',
    files: ['compare-takes.webp', 'compare-takes-2d.webp'],
  },
  parade: {
    slug: 'parade-mode', query: 'パレード',
    files: ['parade-60-2d.webp', 'parade-60-3d.webp'],
  },
  music: { slug: 'music-and-beat-sync', query: '拍解析', files: ['music-beats.webp'] },
  pencil: { slug: 'apple-pencil-drawing', query: 'マーカー', files: ['pencil-draw.webp'] },
  depth: {
    slug: 'stage-3d-view-and-edit', query: '重なり確認',
    files: ['stage-3d-edit.webp', 'hero-stage-3d.mp4', 'stage-3d-4cam.webp'],
  },
  props: {
    slug: 'prop-studio-and-ai-3d', query: '四隅補正',
    files: ['prop-ai-demo.mp4', 'prop-studio.webp', 'prop-studio-backdrop.webp'],
  },
  umbrella: {
    slug: 'wagasa-simulator', query: '和傘',
    files: ['umbrella-comparison.mp4', 'umbrella-36.webp'],
  },
  share: {
    slug: 'share-collab-and-sync', query: '閲覧リンク',
    files: ['viewer-iphone-2d.webp', 'viewer-iphone-3d.webp', 'collaboration.webp'],
  },
  export: {
    slug: 'export-roster-and-plans', query: 'ベクターPDF',
    files: ['export-pdf-preview.webp', 'roster-board.webp', 'export-share-sheet.webp', 'editor-iphone-2d.webp'],
  },
};
assert.equal(categories.length, 13);
assert.deepEqual(Object.keys(guides), categories.map(c => c.id));
const routes = categories.map(c => guideBase + guides[c.id].slug + '/');
const pages = new Map();
for (const name of readdirSync('dist', { recursive: true })) {
  if (!name.endsWith('index.html')) continue;
  const html = readFileSync(join('dist', name), 'utf8');
  const route = base + name.slice(0, -'index.html'.length);
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(ids.length, new Set(ids).size, 'Duplicate id in ' + route);
  assert.ok(html.includes('lang="ja"') && html.includes('href="' + origin + route + '"'), route);
  assert.match(html, /<meta name="theme-color" content="#ffffff"/);
  assert.match(html, /<meta name="color-scheme" content="light"/);
  assert.ok(html.includes('href="' + base + 'app-icon.png"') && html.includes('src="' + base + 'app-icon.webp"'));
  assert.doesNotMatch(html, /<canvas\b/);
  for (const [tag] of html.matchAll(/<video\b[^>]*>/g)) {
    for (const attr of ['controls', 'playsinline', 'poster=', 'preload="none"']) assert.ok(tag.includes(attr), tag);
    assert.ok(!tag.includes('autoplay'), tag);
  }
  pages.set(route, { html, ids });
}
const home = pages.get(base);
const hub = pages.get(guideBase);
assert.ok(home && hub);
const slots = [...home.html.matchAll(/data-media-slot="([^"]+)"/g)].map((m) => m[1]);
assert.deepEqual(
  slots,
  chapters.map((c) => c.mediaSlot),
);
assert.equal(new Set(slots).size, 16);
assert.deepEqual(new Set([...pages.keys()].filter(r => r.startsWith(guideBase) && r !== guideBase)), new Set(routes));
const cards = [...hub.html.matchAll(/<a href="([^"]+)">\s*<div class="recipe-cover">/g)];
assert.deepEqual(cards.map(m => m[1]), routes, 'Guide cards must follow the product category order');
const sections = new Map([...hub.html.matchAll(/<section id="category-([^"]+)">([\s\S]*?)<\/section>/g)]
  .map(([, id, body]) => [id, body]));
const files = readdirSync('public/media').filter((name) => /\.(webp|mp4)$/.test(name));
const used = new Set([...home.html.matchAll(/(?:src|poster)="[^"]*\/media\/([^"]+)"/g)].map((m) => m[1]));
assert.deepEqual(used, new Set(files), 'All recordings must be used on the home page');
for (const file of files) {
  assert.deepEqual(readFileSync(join('dist/media', file)), readFileSync(join('public/media', file)), file);
}
for (const [, id] of home.html.matchAll(/aria-controls="([^"]+)"/g)) assert.ok(home.ids.includes(id), id);
const recordings = new Map([...Object.values(media).flat(), batchSlots, rangeSelectPoster, propAiDemoPoster, umbrellaComparisonPoster]
  .map(asset => [base + asset.src, asset]));
let figureCount = 0;
for (const [i, { id }] of categories.entries()) {
  const route = routes[i];
  const section = sections.get(id);
  assert.ok(section, 'Missing category ' + id);
  const published = [...section.matchAll(/href="([^"]+)"/g)].map(m => m[1]).filter(url => url.startsWith(guideBase));
  assert.deepEqual(published, [route], 'Expected one published guide for ' + id);
  const { html } = pages.get(route);
  assert.match(html, /<div data-pagefind-body>/);
  const sources = new Set();
  for (const [figure, device] of html.matchAll(/<figure class="capture (\w+)">[\s\S]*?<\/figure>/g)) {
    const tag = figure.match(/<(?:img|video)\b[^>]*>/)?.[0];
    const src = tag?.match(/\ssrc="([^"]+)"/)?.[1];
    const asset = recordings.get(src);
    assert.ok(asset && existsSync(join('dist', asset.src)), route + ' → ' + src);
    assert.equal(device, asset.device, src);
    const [width, height] = dimensions[device];
    assert.ok(tag.includes('width="' + width + '"') && tag.includes('height="' + height + '"'), src);
    if (asset.kind === 'video') {
      assert.ok(tag.startsWith('<video ') && tag.includes('poster="' + base + asset.poster + '"'), src);
      if (device === 'comparison') {
        assert.doesNotMatch(tag, /\smuted\b/);
        assert.ok(figure.includes('<span>' + umbrellaCredit + '</span>'), 'Missing comparison credit');
      }
    } else {
      assert.ok(tag.startsWith('<img ') && tag.includes('alt="' + asset.alt + '"'), src);
    }
    sources.add(src);
    figureCount++;
  }
  for (const file of guides[id].files) assert.ok(sources.has(base + 'media/' + file), route + ' → ' + file);
}
const readme = readFileSync('README.md', 'utf8');
const readmeGuides = [...readme.matchAll(/\]\((https:\/\/bearmon510\.github\.io\/tairetsu-maker-info\/guides\/[^/]+\/)\)/g)];
assert.deepEqual(readmeGuides.map(m => m[1]), routes.map(r => origin + r), 'README guide links');
const images = [...readme.matchAll(/(?:<img src="|!\[[^\]]*\]\()([^")]+)/g)].map((m) => m[1]);
for (const file of images) assert.ok(file.startsWith('assets/readme/') && existsSync(file), file);
assert.deepEqual(
  new Set(images),
  new Set(
    readdirSync('assets/readme')
      .filter((name) => /\.(png|gif)$/.test(name))
      .map((name) => 'assets/readme/' + name),
  ),
);
for (const chapter of chapters) assert.ok(readme.includes(origin + base + '#' + chapter.id), chapter.id);
console.log(files.length + ' recordings, ' + images.length + ' README images, ' + routes.length + ' guides, ' + figureCount + ' figures OK');
let checked = 0;
function checkLink(route, target) {
  const url = new URL(target, origin + route);
  if (url.origin !== origin) return;
  assert.ok(url.pathname.startsWith(base), route + ' → ' + target);
  const page = pages.get(url.pathname);
  if (url.hash) {
    assert.ok(page?.ids.includes(decodeURIComponent(url.hash.slice(1))), route + ' → ' + target);
  } else if (!page) {
    assert.ok(existsSync(join('dist', url.pathname.slice(base.length))), target);
  }
  checked++;
}
for (const [route, { html }] of pages) {
  for (const [, target] of html.matchAll(/\s(?:href|src|poster)="([^"]+)"/g)) {
    checkLink(route, target);
  }
}
for (const [url] of readme.matchAll(/https:\/\/bearmon510\.github\.io\/[^"\s)]+/g)) checkLink(base, url);
console.log(pages.size + ' pages, ' + slots.length + ' slots, ' + checked + ' internal references including README OK');
const meta = JSON.parse(readFileSync('dist/pagefind/pagefind-entry.json', 'utf8'));
assert.equal(meta.languages.ja.page_count, 13);
const basePath = base + 'pagefind/';
globalThis.fetch = async (resource) => {
  const { pathname } = new URL(resource, origin);
  assert.ok(pathname.startsWith(basePath), pathname);
  return new Response(readFileSync(join('dist', pathname.slice(base.length))));
};
const index = createInstance({ basePath, baseUrl: base, excerptLength: 32 });
for (const { query: term, slug } of Object.values(guides)) {
  const { results } = await index.search(term);
  const found = await Promise.all(results.map((r) => r.data()));
  const guide = found.find(hit => hit.url === guideBase + slug + '/');
  assert.ok(guide, term + ' → ' + slug);
  assert.ok(searchExcerpt(guide, term).includes('<mark>' + term + '</mark>'), term + ' highlight');
  for (const hit of found) assert.ok(pages.has(hit.url) && hit.meta.title && hit.excerpt, hit.url);
  console.log(term + ' → ' + slug + ' OK');
}
await index.destroy();
console.log('Pagefind ja: ' + meta.languages.ja.page_count + ' pages, ' + routes.length + ' queries OK');
