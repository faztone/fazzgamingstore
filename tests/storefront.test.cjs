const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');

test('each catalog game has a locally hosted WebP logo', () => {
  for (const name of ['mobile-legends', 'clash-of-clans', 'free-fire', 'pubg-mobile', 'genshin-impact', 'valorant']) {
    const image = fs.readFileSync(path.join(__dirname, '..', 'assets', 'logos', name + '.webp'));
    assert.equal(image.toString('ascii', 0, 4), 'RIFF');
    assert.equal(image.toString('ascii', 8, 12), 'WEBP');
  }
  assert.match(read('js/app.js'), /assets\/logos\/\$\{slug\}\.webp/);
});

test('admin has a dedicated route without a storefront login button', () => {
  const html = read('index.html');
  const hosting = JSON.parse(read('firebase.json')).hosting;
  assert.ok(hosting.rewrites.some((rule) => rule.source === '/admin' && rule.destination === '/index.html'));
  assert.doesNotMatch(html, /onclick="handleAdminNavClick\(\)"/);
  assert.match(html, /classList\.add\('admin-page'\)/);
  assert.match(read('js/app.js'), /onAuthStateChanged/);
});

test('purchase notification clears the mobile navigation and dialogs', () => {
  const css = read('css/storefront.css');
  assert.match(css, /bottom: calc\(72px \+ env\(safe-area-inset-bottom\)\)/);
  assert.match(css, /body:has\(\.modal-backdrop:not\(\.hidden\)\) #liveTickerWrapper/);
});
