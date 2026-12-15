const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

function setup() {
  const elements = new Map();
  function element(id) {
    if (!elements.has(id)) elements.set(id, {
      value: '', textContent: '', innerHTML: '', disabled: false, dataset: {},
      classList: { add() {}, remove() {}, toggle() {} }
    });
    return elements.get(id);
  }
  const writes = [];
  const context = vm.createContext({
    window: {}, document: { addEventListener() {}, getElementById: element },
    crypto: require('node:crypto').webcrypto,
    firebase: { firestore: { FieldValue: { serverTimestamp: () => 'server-time' } } },
    console: { error() {}, warn() {} }, Date, Map, setTimeout, clearTimeout,
    db: {
      collection(name) { return { doc(id) { return { name, id: id || 'ABCDEFGHIJKLMNOPQRST' }; } }; },
      batch() { return {
        set(ref, data) { writes.push({ name: ref.name, data }); },
        async commit() {}
      }; }
    }
  });
  vm.runInContext(fs.readFileSync('js/app.js', 'utf8'), context);
  vm.runInContext(fs.readFileSync('js/customer-tools.js', 'utf8'), context);
  vm.runInContext(`
    fbDb = db; state.isFirebaseLive = true; state.activeDetailId = 'A1';
    state.posts = [{ id: 'A1', title: 'Akun', game: 'Free Fire', price: 100000, status: 'READY' }];
    showToast = () => {};
  `, context);
  return { context, element, writes, run: (code) => vm.runInContext(code, context) };
}

test('orders stay disabled until secure setup is enabled', async () => {
  const { context, element, writes } = setup();
  element('orderName').value = 'Rina';
  element('orderWhatsapp').value = '6281234567890';
  await context.submitCustomerOrder({ preventDefault() {} });
  assert.equal(writes.length, 0);
  assert.match(element('orderFeedback').textContent, /belum tersedia/);
});

test('submits a ready account order with a server timestamp', async () => {
  const { context, element, writes, run } = setup();
  run('state.settings.ordersEnabled = true; state.settings.securityVersion = 2');
  element('orderName').value = ' Rina ';
  element('orderWhatsapp').value = '6281234567890';
  await context.submitCustomerOrder({ preventDefault() {} });
  assert.equal(writes[0].name, 'orders');
  assert.equal(writes[0].data.customerName, 'Rina');
  assert.equal(writes[0].data.status, 'new');
  assert.equal(writes[0].data.createdAt, 'server-time');
  assert.match(element('orderFeedback').textContent, /berhasil/);
});

test('rejects sold accounts and invalid contact details', async () => {
  const { context, element, writes, run } = setup();
  run("state.settings.ordersEnabled = true; state.settings.securityVersion = 2; state.posts[0].status = 'SOLD'");
  await context.submitCustomerOrder({ preventDefault() {} });
  assert.match(element('orderFeedback').textContent, /tidak tersedia/);
  run("state.posts[0].status = 'READY'");
  element('orderName').value = 'Rina';
  element('orderWhatsapp').value = '123';
  await context.submitCustomerOrder({ preventDefault() {} });
  assert.equal(writes.length, 0);
  assert.match(element('orderFeedback').textContent, /awalan 62/);
});

test('records QRIS only when a configured image is enabled', async () => {
  const { context, element, writes, run } = setup();
  run(`state.settings.ordersEnabled = true; state.settings.securityVersion = 2;
    qrisPayment = { enabled: true, merchantName: 'Toko', imageData: 'data:image/png;base64,AAAA' };`);
  element('orderName').value = 'Rina';
  element('orderWhatsapp').value = '6281234567890';
  await context.submitCustomerOrder({ preventDefault() {} });
  assert.equal(writes[0].data.paymentMethod, 'qris');
  assert.equal(element('orderQrisImage').src, 'data:image/png;base64,AAAA');
  assert.match(element('orderQrisAmount').textContent, /100.000/);
  assert.equal(context.hasActiveQris({ enabled: true, imageData: 'data:image/svg+xml;base64,AAAA' }), false);
});
