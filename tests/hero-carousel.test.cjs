const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

function setup() {
  const elements = new Map();
  function element(id) {
    if (!elements.has(id)) elements.set(id, {
      dataset: {}, attributes: {}, textContent: '',
      classList: { toggle() {}, add() {}, remove() {} },
      setAttribute(name, value) { this.attributes[name] = value; }
    });
    return elements.get(id);
  }
  element('heroDots').children = [0, 1, 2].map((i) => element('dot' + i));
  const images = [0, 1, 2].map((i) => {
    const image = element('image' + i);
    image.dataset.slideImage = String(i);
    return image;
  });
  const context = vm.createContext({
    window: {}, document: {
      addEventListener() {}, getElementById: element, querySelectorAll: () => images
    }, console, Date, Map, Set, setTimeout, clearTimeout
  });
  vm.runInContext(fs.readFileSync('js/app.js', 'utf8'), context);
  return { context, element, run: (code) => vm.runInContext(code, context) };
}

test('slide selection wraps and updates the game link and indicators', () => {
  const { context, element, run } = setup();
  context.goToHeroSlide(-1, false);
  assert.equal(run('state.heroSlideIndex'), 2);
  assert.equal(element('heroSlideTitle').textContent, 'Clash of Clans');
  assert.equal(element('heroImageLink').attributes['aria-label'], 'Lihat stok Clash of Clans');
  assert.equal(element('dot2').attributes['aria-pressed'], 'true');
  context.goToHeroSlide(3, false);
  assert.equal(run('state.heroSlideIndex'), 0);
});

test('banner artwork opens the selected game catalog', () => {
  const { context, run } = setup();
  run(`state.heroSlideIndex = 1; resetAllFilters = () => {}; renderAllCatalogViews = () => {};
    scrollToSection = (id) => { window.lastSection = id; };`);
  context.openHeroCatalog();
  assert.equal(run('state.filters.game'), 'Genshin Impact');
  assert.equal(context.window.lastSection, 'katalogSection');
});

test('all banner artwork is locally hosted', () => {
  for (const name of ['mobile-legends', 'genshin-impact', 'clash-of-clans']) {
    const data = fs.readFileSync('assets/hero/' + name + '.webp');
    assert.equal(data.toString('ascii', 8, 12), 'WEBP');
  }
});
