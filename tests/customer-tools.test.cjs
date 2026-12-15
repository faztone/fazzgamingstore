const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

function setup() {
  const storage = new Map();
  const context = vm.createContext({
    window: {}, document: { addEventListener() {}, getElementById() { return null; } },
    crypto: require('node:crypto').webcrypto,
    localStorage: { getItem: (key) => storage.get(key), setItem: (key, value) => storage.set(key, value) },
    console, Date, Map, Set
  });
  for (const path of ['js/app.js', 'js/customer-tools.js']) vm.runInContext(fs.readFileSync(path, 'utf8'), context);
  return { context, run: (code) => vm.runInContext(code, context) };
}

test('price and specification filters combine', () => {
  const { run } = setup();
  const ids = run(`state.posts = [
    { id: 'a', price: 100, specs: ['Rank Mythic'] },
    { id: 'b', price: 200, specs: ['Rank Epic'] },
    { id: 'c', price: 300, specs: ['Rank Mythic'] }
  ]; state.filters.minPrice = 90; state.filters.maxPrice = 250;
  state.filters.spec = 'rank mythic'; getFilteredPosts().map(p => p.id).join(',');`);
  assert.equal(ids, 'a');
});

test('tracking tokens are random, valid and stored without duplicates', () => {
  const { context } = setup();
  const first = context.makeTrackingToken();
  const second = context.makeTrackingToken();
  assert.match(first, /^[a-f0-9]{64}$/);
  assert.notEqual(first, second);
  context.rememberOrderToken(first);
  context.rememberOrderToken(first);
  context.rememberOrderToken(second);
  assert.equal(context.getSavedOrderTokens().length, 2);
});

test('monthly statistics use Jakarta time', () => {
  const { context } = setup();
  assert.equal(context.jakartaMonth(new Date('2026-01-31T18:00:00Z')), '2026-02');
});
