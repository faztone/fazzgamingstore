const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

function setup() {
  const elements = new Map();
  function element(id) {
    const classes = new Set();
    const attributes = new Map();
    const listeners = new Map();
    return {
      value: '', hidden: true, validity: { valid: true }, dataset: {},
      classList: {
        toggle(name, force) { if (force) classes.add(name); else classes.delete(name); },
        contains(name) { return classes.has(name); },
        add(name) { classes.add(name); }
      },
      setAttribute(name, value) { attributes.set(name, value); },
      getAttribute(name) { return attributes.get(name); },
      removeAttribute(name) { attributes.delete(name); },
      addEventListener(name, fn) { listeners.set(name, fn); },
      emit(name) { listeners.get(name)?.(); },
      querySelector() { return badge; },
      getBoundingClientRect() { return { top: 1000 }; },
      focus() { document.activeElement = this; },
      blur() { document.activeElement = null; }
    };
  }
  const badge = { hidden: true, textContent: '' };
  for (const id of ['mobileSearchToggle', 'searchInput', 'mobileFiltersToggle', 'advancedFilters',
    'mobileSearchSubmit', 'clearSearchBtn', 'filterMinPrice', 'filterMaxPrice', 'filterSpec',
    'wishlistDrawer', 'orderHistoryModal', 'katalogSection', 'caraOrderSection']) elements.set(id, element(id));
  elements.get('wishlistDrawer').classList.add('hidden');
  elements.get('orderHistoryModal').classList.add('hidden');
  const header = element('header');
  const document = {
    readyState: 'complete', activeElement: null,
    getElementById: (id) => elements.get(id),
    querySelector: () => header,
    querySelectorAll: () => []
  };
  const scrolls = [];
  const context = {
    document, window: { matchMedia: () => ({ matches: true }), addEventListener() {} },
    MutationObserver: class { observe() {} }, requestAnimationFrame: (fn) => fn(),
    queueMicrotask: (fn) => fn(), scrollToSection: (id) => scrolls.push(id)
  };
  vm.runInNewContext(fs.readFileSync('js/mobile-compact.js', 'utf8'), context);
  return { elements, header, document, badge, scrolls, context };
}

test('mobile search opens, focuses, and submits to the catalog', () => {
  const { elements, header, document, scrolls } = setup();
  elements.get('mobileSearchToggle').emit('click');
  assert.equal(header.classList.contains('is-search-open'), true);
  assert.equal(document.activeElement, elements.get('searchInput'));
  elements.get('mobileSearchSubmit').emit('click');
  assert.equal(header.classList.contains('is-search-open'), false);
  assert.deepEqual(scrolls, ['katalogSection']);
});

test('mobile filters expand and summarize applied values', () => {
  const { elements, badge } = setup();
  elements.get('mobileFiltersToggle').emit('click');
  assert.equal(elements.get('advancedFilters').classList.contains('is-open'), true);
  elements.get('filterMinPrice').value = '100000';
  elements.get('advancedFilters').emit('submit');
  assert.equal(badge.textContent, '1 aktif');
  assert.equal(badge.hidden, false);
  assert.equal(elements.get('advancedFilters').classList.contains('is-open'), false);
});

test('payment methods appear after the catalog and order guide on mobile', () => {
  const html = fs.readFileSync('index.html', 'utf8');
  const css = fs.readFileSync('css/mobile-compact.css', 'utf8');
  assert.match(html, /<section id="paymentMethodsSection" aria-label="Metode Pembayaran"/);
  const mobile = css.slice(css.indexOf('@media (max-width: 767px)'));
  const order = (id) => Number(mobile.match(new RegExp('#' + id + '\\s*\\{\\s*order:\\s*(\\d+)'))?.[1]);
  assert.ok(order('paymentMethodsSection') > order('caraOrderSection'));
  assert.ok(order('paymentMethodsSection') > order('katalogSection'));
});
