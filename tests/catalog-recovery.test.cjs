const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

function setup(storage = {}) {
  const elements = new Map();
  const context = vm.createContext({
    window: { location: { hostname: 'fazz-gaming-store.web.app', protocol: 'https:' },
      FAZZ_FIREBASE_CONFIG: { projectId: 'fazz-gaming-store' } },
    localStorage: {
      getItem: (key) => storage[key] ?? null,
      setItem: (key, value) => { storage[key] = value; },
      removeItem: (key) => { delete storage[key]; }
    },
    document: { addEventListener() {}, getElementById(id) {
      if (!elements.has(id)) elements.set(id, {
        textContent: '', innerHTML: '', disabled: false,
        classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } }
      });
      return elements.get(id);
    } },
    console: { error() {}, warn() {} }, Date, Map, Set, setTimeout, clearTimeout
  });
  vm.runInContext(fs.readFileSync('js/app.js', 'utf8'), context);
  vm.runInContext('applyStoreSettingsToUI = () => {}; updateAdminNavUI = () => {}; showToast = () => {};', context);
  return { context, storage, run: (code) => vm.runInContext(code, context) };
}

test('production preserves browser posts for recovery without showing sample posts as live', () => {
  const post = { id: 'CUSTOM-1', title: 'Akun', game: 'Free Fire', price: 100000, status: 'READY' };
  const { run, storage } = setup({ fazz_store_posts_v1: JSON.stringify([post]) });
  run('loadLocalState()');
  assert.equal(run('state.posts.length'), 0);
  assert.equal(run('getLocalRecoveryCandidates()[0].id'), 'CUSTOM-1');
  assert.equal(JSON.parse(storage.fazz_store_posts_backup_v1)[0].id, 'CUSTOM-1');
});

test('recovery excludes existing IDs and normalizes legacy dates', () => {
  const { run } = setup();
  run(`localPostBackup = [
    { id: 'A', title: 'A', game: 'Free Fire', price: 1000, status: 'READY' },
    { id: 'B', title: 'B', game: 'Free Fire', price: 2000, status: 'READY', createdAt: { seconds: 123 } }
  ]; state.posts = [{ id: 'A' }];`);
  assert.equal(run('getLocalRecoveryCandidates().length'), 1);
  assert.equal(run('makeRecoveredPost(getLocalRecoveryCandidates()[0]).createdAt'), 123000);
  assert.equal(run('postTimestamp(undefined)'), 0);
});

test('catalog query includes documents without a createdAt field', () => {
  const source = fs.readFileSync('js/app.js', 'utf8');
  assert.match(source, /collection\('accounts'\)\.onSnapshot/);
  assert.doesNotMatch(source, /collection\('accounts'\)\.orderBy\('createdAt'/);
});

test('import only writes selected posts that do not already exist', async () => {
  const { context, run } = setup();
  const writes = [];
  context.db = {
    collection: () => ({ doc: (id) => ({ id }) }),
    runTransaction: async (callback) => callback({
      get: async (ref) => ({ exists: ref.id === 'EXISTS' }),
      set: (ref, data) => writes.push({ id: ref.id, data })
    })
  };
  run(`fbDb = db; catalogLoadState = 'ready'; state.currentUser = { uid: 'admin' };
    localPostBackup = ['NEW', 'EXISTS', 'UNSELECTED'].map(id =>
      ({ id, title: id, game: 'Free Fire', price: 1000, status: 'READY' }));
    selectRecoveryPost('NEW', true); selectRecoveryPost('EXISTS', true);`);
  await context.importLocalPosts();
  assert.equal(writes.length, 1);
  assert.equal(writes[0].id, 'NEW');
  assert.equal(writes[0].data.title, 'NEW');
});
