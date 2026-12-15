const { test, before, after, beforeEach } = require('node:test');
const fs = require('node:fs');
const { initializeTestEnvironment, assertSucceeds, assertFails } = require('@firebase/rules-unit-testing');
const { doc, setDoc, getDoc, getDocs, collection, updateDoc, writeBatch, serverTimestamp } = require('firebase/firestore');

let env;
const projectId = 'demo-fazz-security';
const account = { title: 'Akun Uji', game: 'Free Fire', price: 100000, status: 'READY' };
const order = () => ({
  postId: 'A1', postTitle: account.title, game: account.game, price: account.price,
  customerName: 'Customer Uji', whatsapp: '6281234567890', status: 'new', createdAt: serverTimestamp()
});
const activity = () => ({
  postId: 'A1', postTitle: account.title, game: account.game, kind: 'completed', createdAt: serverTimestamp()
});

before(async () => {
  env = await initializeTestEnvironment({
    projectId, firestore: { rules: fs.readFileSync('firestore.rules', 'utf8') }
  });
});
beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, 'admins', 'admin'), { enabled: true, policyVersion: 2 });
    await setDoc(doc(db, 'accounts', 'A1'), account);
    await setDoc(doc(db, 'settings', 'store'), { ordersEnabled: true, securityVersion: 2 });
  });
});
after(async () => { if (env) await env.cleanup(); });

test('public catalog is readable while admin data and writes are protected', async () => {
  const guest = env.unauthenticatedContext().firestore();
  const stranger = env.authenticatedContext('stranger').firestore();
  await assertSucceeds(getDoc(doc(guest, 'accounts', 'A1')));
  await assertFails(setDoc(doc(stranger, 'admins', 'stranger'), { enabled: true, policyVersion: 2 }));
  await assertFails(updateDoc(doc(stranger, 'accounts', 'A1'), { price: 1 }));
  await assertFails(getDocs(collection(stranger, 'orders')));
});

test('guest can submit only a valid order and cannot read it', async () => {
  const guest = env.unauthenticatedContext().firestore();
  await assertSucceeds(setDoc(doc(guest, 'orders', 'O1'), order()));
  await assertFails(getDoc(doc(guest, 'orders', 'O1')));
  await assertFails(setDoc(doc(guest, 'orders', 'O2'), { ...order(), price: 1 }));
  await assertFails(setDoc(doc(guest, 'orders', 'O3'), { ...order(), status: 'completed' }));
  await assertFails(setDoc(doc(guest, 'orders', 'O4'), { ...order(), extra: 'private' }));
});

test('QRIS configuration is admin-only and orders require an enabled method', async () => {
  const admin = env.authenticatedContext('admin').firestore();
  const guest = env.unauthenticatedContext().firestore();
  const payment = {
    merchantName: 'Faza Gaming Store', imageData: 'data:image/png;base64,AAAA',
    enabled: true, updatedAt: serverTimestamp()
  };
  await assertFails(setDoc(doc(guest, 'payment_methods', 'qris'), payment));
  await assertFails(setDoc(doc(admin, 'payment_methods', 'qris'), { ...payment, imageData: 'data:image/svg+xml;base64,AAAA' }));
  await assertFails(setDoc(doc(guest, 'orders', 'Q1'), { ...order(), paymentMethod: 'qris' }));
  await assertSucceeds(setDoc(doc(admin, 'payment_methods', 'qris'), payment));
  await assertSucceeds(getDoc(doc(guest, 'payment_methods', 'qris')));
  await assertSucceeds(setDoc(doc(guest, 'orders', 'Q2'), { ...order(), paymentMethod: 'qris' }));
  await assertSucceeds(setDoc(doc(admin, 'payment_methods', 'qris'), { ...payment, enabled: false }));
  await assertFails(setDoc(doc(guest, 'orders', 'Q3'), { ...order(), paymentMethod: 'qris' }));
});

test('tracking stays private and a completed buyer can submit one review', async () => {
  const guest = env.unauthenticatedContext().firestore();
  const admin = env.authenticatedContext('admin').firestore();
  const token = 'a'.repeat(64);
  const id = 'ABCDEFGHIJKLMNOPQRST';
  const tracking = {
    orderId: id, postId: 'A1', postTitle: account.title, game: account.game, price: account.price,
    status: 'new', createdAt: serverTimestamp(), updatedAt: serverTimestamp()
  };
  const batch = writeBatch(guest);
  batch.set(doc(guest, 'orders', id), { ...order(), trackingToken: token });
  batch.set(doc(guest, 'order_tracking', token), tracking);
  await assertSucceeds(batch.commit());
  await assertSucceeds(getDoc(doc(guest, 'order_tracking', token)));
  await assertFails(getDocs(collection(guest, 'order_tracking')));
  await assertFails(getDoc(doc(guest, 'orders', id)));
  await assertFails(updateDoc(doc(guest, 'order_tracking', token), { status: 'completed' }));
  await assertFails(setDoc(doc(guest, 'reviews', id), { postId: 'A1', rating: 5, text: 'Bagus', createdAt: serverTimestamp() }));
  for (const status of ['processing', 'completed']) {
    const update = writeBatch(admin);
    update.update(doc(admin, 'orders', id), { status, updatedAt: serverTimestamp() });
    update.update(doc(admin, 'order_tracking', token), { status, updatedAt: serverTimestamp() });
    if (status === 'completed') {
      update.update(doc(admin, 'accounts', 'A1'), { status: 'SOLD' });
      update.set(doc(admin, 'public_activity', id), activity());
    }
    await assertSucceeds(update.commit());
  }
  const review = writeBatch(guest);
  review.set(doc(guest, 'review_claims', token), { orderId: id, createdAt: serverTimestamp() });
  review.set(doc(guest, 'reviews', id), { postId: 'A1', rating: 5, text: 'Bagus', createdAt: serverTimestamp() });
  await assertSucceeds(review.commit());
  await assertFails(setDoc(doc(guest, 'review_claims', token), { orderId: id, createdAt: serverTimestamp() }));
});

test('completion requires atomic stock and public activity updates without customer data', async () => {
  const admin = env.authenticatedContext('admin').firestore();
  const guest = env.unauthenticatedContext().firestore();
  await assertSucceeds(setDoc(doc(guest, 'orders', 'O1'), order()));
  const ref = doc(admin, 'orders', 'O1');
  await assertFails(updateDoc(ref, { status: 'completed', updatedAt: serverTimestamp() }));
  await assertSucceeds(updateDoc(ref, { status: 'processing', updatedAt: serverTimestamp() }));
  await assertFails(updateDoc(ref, { status: 'completed', updatedAt: serverTimestamp() }));
  await assertFails(setDoc(doc(guest, 'public_activity', 'O1'), activity()));
  const batch = writeBatch(admin);
  batch.update(ref, { status: 'completed', updatedAt: serverTimestamp() });
  batch.update(doc(admin, 'accounts', 'A1'), { status: 'SOLD' });
  batch.set(doc(admin, 'public_activity', 'O1'), activity());
  await assertSucceeds(batch.commit());
  const publicDoc = await assertSucceeds(getDoc(doc(guest, 'public_activity', 'O1')));
  if ('customerName' in publicDoc.data() || 'whatsapp' in publicDoc.data()) throw new Error('Private data leaked');
  await assertFails(getDoc(doc(guest, 'orders', 'O1')));
  await assertFails(setDoc(doc(admin, 'public_activity', 'fake'), { ...activity(), whatsapp: '6281234567890' }));
});
