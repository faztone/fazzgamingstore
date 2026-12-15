const crypto = require('node:crypto');
const { initializeApp, applicationDefault } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');
const allowedHashes = new Set(require('../config/admin-email-sha256.json'));

initializeApp({ credential: applicationDefault(), projectId: 'fazz-gaming-store' });
const db = getFirestore();
const emailHash = (email) => crypto.createHash('sha256').update(email.trim().toLowerCase()).digest('hex');

async function bootstrap() {
  if (!allowedHashes.size) throw new Error('Admin allowlist is empty.');
  console.log('Checking Firebase Authentication users.');
  const found = new Map();
  let pageToken;
  do {
    const page = await getAuth().listUsers(1000, pageToken);
    for (const user of page.users) {
      if (user.email && !user.disabled && allowedHashes.has(emailHash(user.email))) {
        found.set(emailHash(user.email), user.uid);
      }
    }
    pageToken = page.pageToken;
  } while (pageToken && found.size < allowedHashes.size);
  if (found.size !== allowedHashes.size) {
    throw new Error('One or more authorized Firebase Auth accounts are missing or disabled. No rules were deployed.');
  }
  const expected = new Set(found.values());
  console.log('Checking Firestore admin records and collections.');
  const admins = await db.collection('admins').get();
  if (admins.docs.some((doc) => doc.data().enabled === true && doc.data().policyVersion === 2 && !expected.has(doc.id))) {
    throw new Error('An unexpected policy-version-2 admin exists. Review admin access before deployment.');
  }
  console.log('Checking existing Firestore collections.');
  const collections = await db.listCollections();
  const known = new Set(['accounts', 'settings', 'admins', 'orders', 'public_activity', 'payment_methods', 'order_tracking', 'review_claims', 'reviews']);
  if (collections.some((collection) => !known.has(collection.id))) {
    throw new Error('Other Firestore collections exist. Merge their rules before deploying.');
  }
  const batch = db.batch();
  for (const uid of expected) {
    batch.set(db.collection('admins').doc(uid), {
      role: 'admin', enabled: true, policyVersion: 2, updatedAt: FieldValue.serverTimestamp()
    }, { merge: true });
  }
  console.log('Writing authorized admin records.');
  await batch.commit();
  console.log(`Provisioned ${expected.size} authorized admin accounts.`);
}

async function activate() {
  const ref = db.collection('settings').doc('store');
  await db.runTransaction(async (tx) => {
    const snapshot = await tx.get(ref);
    if (snapshot.data()?.securityVersion === 2) return;
    tx.set(ref, { securityVersion: 2, ordersEnabled: true }, { merge: true });
  });
  console.log('Security policy active. Existing subsequent order settings are preserved.');
}

(process.argv.includes('--activate') ? activate() : bootstrap())
  .catch((error) => { console.error(error.message); process.exitCode = 1; })
  .finally(() => db.terminate());
