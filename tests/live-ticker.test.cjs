const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const app = fs.readFileSync('js/app.js', 'utf8');
const start = app.indexOf('function selectTickerEntry(');
const end = app.indexOf('\nfunction initLivePurchaseTicker()', start);
const select = vm.runInNewContext('(' + app.slice(start, end).trim() + ')');

test('completed orders take priority over stock', () => {
  const entry = select([{kind:'completed', postId:'a'}], [{id:'b',status:'READY'}], 0, true);
  assert.equal(entry.type, 'completed');
  assert.equal(entry.item.postId, 'a');
});
test('only live ready stock is shown when there are no completed orders', () => {
  const posts = [{id:'a',status:'SOLD'}, {id:'b',status:'READY'}, {id:'c',status:'READY'}];
  assert.equal(select([], posts, 1, true).item.id, 'c');
  assert.equal(select([], posts, 0, false), null);
  assert.equal(select([], posts.slice(0, 1), 0, true), null);
});
test('unrelated activity cannot be presented as a sale', () => {
  assert.equal(select([{kind:'pending',postId:'a'}], [], 0, true), null);
});
