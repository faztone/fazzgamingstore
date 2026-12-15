const ORDER_HISTORY_KEY = 'fazz_order_tracking_v1';
const TRACKING_TOKEN_PATTERN = /^[a-f0-9]{64}$/;
let statsUnsubscribe = null;
let statsOrders = null;
let historyRenderVersion = 0;

function applyAdvancedFilters(event) {
  event.preventDefault();
  const min = document.getElementById('filterMinPrice').value;
  const max = document.getElementById('filterMaxPrice').value;
  const maxInput = document.getElementById('filterMaxPrice');
  if (min !== '' && max !== '' && Number(min) > Number(max)) {
    maxInput.setCustomValidity('Harga maksimum harus lebih besar dari harga minimum.');
    maxInput.reportValidity();
    return;
  }
  maxInput.setCustomValidity('');
  state.filters.minPrice = min === '' ? null : Number(min);
  state.filters.maxPrice = max === '' ? null : Number(max);
  state.filters.spec = document.getElementById('filterSpec').value.toLowerCase();
  renderAllCatalogViews();
}

function resetAdvancedFilters() {
  document.getElementById('advancedFilters').reset();
  document.getElementById('filterMaxPrice').setCustomValidity('');
  delete state.filters.minPrice;
  delete state.filters.maxPrice;
  delete state.filters.spec;
  renderAllCatalogViews();
}

function refreshSpecOptions() {
  const select = document.getElementById('filterSpec');
  if (!select) return;
  const specs = new Map();
  for (const post of state.posts) {
    for (const value of Array.isArray(post.specs) ? post.specs : []) {
      const label = String(value).trim();
      if (label) specs.set(label.toLowerCase(), label);
    }
  }
  const selected = state.filters.spec || '';
  const signature = JSON.stringify([...specs.entries()].sort((a, b) => a[1].localeCompare(b[1])));
  if (select.dataset.signature === signature) return;
  select.dataset.signature = signature;
  select.innerHTML = '<option value="">Semua spesifikasi</option>' +
    JSON.parse(signature).map(([key, label]) => `<option value="${escapeHtml(key)}">${escapeHtml(label)}</option>`).join('');
  select.value = specs.has(selected) ? selected : '';
  if (selected && !specs.has(selected)) delete state.filters.spec;
}

function makeTrackingToken() {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

async function createTrackedOrder(data) {
  const token = makeTrackingToken();
  const orderRef = fbDb.collection('orders').doc();
  const timestamp = firebase.firestore.FieldValue.serverTimestamp();
  const batch = fbDb.batch();
  batch.set(orderRef, { ...data, trackingToken: token });
  batch.set(fbDb.collection('order_tracking').doc(token), {
    orderId: orderRef.id, postId: data.postId, postTitle: data.postTitle,
    game: data.game, price: data.price, status: 'new', createdAt: timestamp, updatedAt: timestamp
  });
  await batch.commit();
  return { id: orderRef.id, token };
}

function getSavedOrderTokens() {
  try {
    const parsed = JSON.parse(localStorage.getItem(ORDER_HISTORY_KEY) || '[]');
    return Array.isArray(parsed) ? [...new Set(parsed.filter((t) => typeof t === 'string' && TRACKING_TOKEN_PATTERN.test(t)))].slice(0, 50) : [];
  } catch { return []; }
}

function rememberOrderToken(token) {
  if (!TRACKING_TOKEN_PATTERN.test(token)) return;
  try {
    localStorage.setItem(ORDER_HISTORY_KEY, JSON.stringify([token, ...getSavedOrderTokens().filter((t) => t !== token)].slice(0, 50)));
  } catch { /* A private browser may block local storage. */ }
}

function importTrackingLink() {
  const match = location.hash.match(/^#track=([a-f0-9]{64})$/);
  if (!match) return;
  rememberOrderToken(match[1]);
  history.replaceState(null, '', location.pathname + location.search);
  void openOrderHistory();
}

function closeOrderHistory() {
  historyRenderVersion++;
  document.getElementById('orderHistoryModal').classList.add('hidden');
}

async function openOrderHistory() {
  const modal = document.getElementById('orderHistoryModal');
  const list = document.getElementById('orderHistoryList');
  modal.classList.remove('hidden');
  const version = ++historyRenderVersion;
  const tokens = getSavedOrderTokens();
  if (!tokens.length) { list.textContent = 'Belum ada order tersimpan di perangkat ini.'; return; }
  if (!fbDb) { list.textContent = 'Koneksi order belum tersedia.'; return; }
  list.textContent = 'Memuat riwayat order...';
  try {
    const results = await Promise.all(tokens.map(async (token) => {
      const snap = await fbDb.collection('order_tracking').doc(token).get({ source: 'server' });
      if (!snap.exists) return null;
      const data = snap.data();
      let reviewed = false;
      if (data.status === 'completed') {
        const review = await fbDb.collection('review_claims').doc(token).get({ source: 'server' });
        reviewed = review.exists;
      }
      return { token, ...data, reviewed };
    }));
    if (version !== historyRenderVersion) return;
    const orders = results.filter(Boolean).sort((a, b) => postTimestamp(b.createdAt) - postTimestamp(a.createdAt));
    if (!orders.length) { list.textContent = 'Order tersimpan tidak ditemukan.'; return; }
    list.innerHTML = orders.map((order) => `<article class="history-order">
      <strong>${escapeHtml(order.postTitle)}</strong>
      <p>${escapeHtml(order.game)} · ${formatRupiah(order.price)}</p>
      <p>Status <b>${escapeHtml(ORDER_STATUS_LABELS[order.status] || order.status)}</b></p>
      <p>${escapeHtml(formatRelativeDate(order.createdAt))}</p>
      <button type="button" class="admin-secondary" data-token="${order.token}" onclick="copyTrackingLink(this.dataset.token)">Salin tautan pelacakan</button>
      ${order.status === 'completed' && !order.reviewed ? `<form class="buyer-review-form" data-token="${order.token}" data-order-id="${escapeHtml(order.orderId)}" data-post-id="${escapeHtml(order.postId)}" onsubmit="submitBuyerReview(event)">
        <label>Rating <select name="rating" required><option value="5">5 bintang</option><option value="4">4 bintang</option><option value="3">3 bintang</option><option value="2">2 bintang</option><option value="1">1 bintang</option></select></label>
        <label>Ulasan <textarea name="text" required maxlength="500" placeholder="Ceritakan pengalamanmu"></textarea></label>
        <button type="submit" class="admin-primary">Kirim ulasan</button><p role="status" class="review-feedback"></p>
      </form>` : order.reviewed ? '<p>Ulasan sudah dikirim.</p>' : ''}
    </article>`).join('');
  } catch {
    if (version === historyRenderVersion) list.textContent = 'Riwayat gagal dimuat. Periksa koneksi lalu coba lagi.';
  }
}

async function copyTrackingLink(token) {
  if (!TRACKING_TOKEN_PATTERN.test(token)) return;
  const url = location.origin + location.pathname + '#track=' + token;
  try { await navigator.clipboard.writeText(url); showToast('Tautan pelacakan disalin. Simpan secara pribadi.'); }
  catch { window.prompt('Salin tautan pribadi ini:', url); }
}

async function submitBuyerReview(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const { token, orderId, postId } = form.dataset;
  const rating = Number(form.elements.rating.value);
  const text = form.elements.text.value.trim();
  const feedback = form.querySelector('.review-feedback');
  if (!TRACKING_TOKEN_PATTERN.test(token) || !/^[A-Za-z0-9]{20}$/.test(orderId) ||
      !Number.isInteger(rating) || rating < 1 || rating > 5 || !text || text.length > 500 || !fbDb) {
    feedback.textContent = 'Isi rating dan ulasan yang valid.'; return;
  }
  const button = event.submitter;
  if (button) button.disabled = true;
  try {
    const timestamp = firebase.firestore.FieldValue.serverTimestamp();
    const batch = fbDb.batch();
    batch.set(fbDb.collection('review_claims').doc(token), { orderId, createdAt: timestamp });
    batch.set(fbDb.collection('reviews').doc(orderId), { postId, rating, text, createdAt: timestamp });
    await batch.commit();
    feedback.textContent = 'Ulasan berhasil dikirim.';
    await openOrderHistory();
  } catch {
    feedback.textContent = 'Ulasan gagal dikirim atau sudah pernah dikirim.';
  } finally { if (button) button.disabled = false; }
}

async function loadBuyerReviews(postId) {
  const container = document.getElementById('detailBuyerReviews');
  if (!container || !fbDb) return;
  container.textContent = 'Memuat ulasan...';
  try {
    const snap = await fbDb.collection('reviews').where('postId', '==', postId).limit(100).get();
    if (state.activeDetailId !== postId) return;
    const reviews = snap.docs.map((doc) => doc.data()).sort((a, b) => postTimestamp(b.createdAt) - postTimestamp(a.createdAt));
    if (!reviews.length) { container.textContent = 'Belum ada ulasan pembeli untuk akun ini.'; return; }
    const average = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    container.innerHTML = `<p class="review-average">★ ${average.toFixed(1)} / 5 · ${reviews.length} ulasan</p>` +
      reviews.map((r) => `<article class="buyer-review"><strong>${'★'.repeat(Math.max(1, Math.min(5, r.rating)))} · Pembeli terverifikasi</strong><p>${escapeHtml(r.text)}</p></article>`).join('');
  } catch {
    if (state.activeDetailId === postId) container.textContent = 'Ulasan belum dapat dimuat.';
  }
}

function stopAdminStats() {
  if (statsUnsubscribe) statsUnsubscribe();
  statsUnsubscribe = null;
  statsOrders = null;
}

function jakartaMonth(value) {
  const date = value instanceof Date ? value : new Date(postTimestamp(value));
  if (!Number.isFinite(date.getTime())) return '';
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit' }).formatToParts(date);
  return parts.find((p) => p.type === 'year').value + '-' + parts.find((p) => p.type === 'month').value;
}

function startAdminStats() {
  stopAdminStats();
  const container = document.getElementById('adminStatsContent');
  if (!fbDb || !state.currentUser) { container.textContent = 'Login admin diperlukan.'; return; }
  container.textContent = 'Memuat statistik...';
  statsUnsubscribe = fbDb.collection('orders').onSnapshot((snap) => {
    statsOrders = snap.docs.map((doc) => doc.data());
    renderAdminStats();
  }, () => { container.textContent = 'Statistik gagal dimuat.'; });
}

function renderAdminStats() {
  const container = document.getElementById('adminStatsContent');
  if (!container || !statsOrders) return;
  const completed = statsOrders.filter((o) => o.status === 'completed');
  const revenue = completed.reduce((sum, o) => sum + (Number(o.price) || 0), 0);
  const ready = state.posts.filter((p) => p.status === 'READY').length;
  const pending = statsOrders.filter((o) => o.status === 'new' || o.status === 'processing').length;
  const current = jakartaMonth(new Date()).split('-').map(Number);
  const totals = new Map();
  for (const order of completed) {
    const key = jakartaMonth(order.updatedAt || order.createdAt);
    totals.set(key, (totals.get(key) || 0) + (Number(order.price) || 0));
  }
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(Date.UTC(current[0], current[1] - 1 - i, 1));
    const key = d.toISOString().slice(0, 7);
    return { key, amount: totals.get(key) || 0 };
  }).reverse();
  const max = Math.max(1, ...months.map((m) => m.amount));
  container.innerHTML = `<div class="stats-grid">
    <div><span>Pendapatan tercatat</span><strong>${formatRupiah(revenue)}</strong></div>
    <div><span>Order selesai</span><strong>${completed.length}</strong></div>
    <div><span>Stok ready</span><strong>${ready}</strong></div>
    <div><span>Order berjalan</span><strong>${pending}</strong></div>
  </div><h3 class="stats-heading">Pendapatan 6 bulan terakhir</h3>
  <div class="stats-chart">${months.map((m) => `<div><span>${m.key}</span><i style="width:${Math.round(m.amount / max * 100)}%"></i><b>${formatRupiah(m.amount)}</b></div>`).join('')}</div>
  <p class="stats-note">Pendapatan dihitung dari order berstatus Selesai, berdasarkan bulan penyelesaian (WIB).</p>`;
}

async function loadAdminReviews() {
  const container = document.getElementById('adminReviewsList');
  if (!fbDb || !state.currentUser) { container.textContent = 'Login admin diperlukan.'; return; }
  container.textContent = 'Memuat ulasan...';
  try {
    const snap = await fbDb.collection('reviews').orderBy('createdAt', 'desc').limit(100).get();
    if (snap.empty) { container.textContent = 'Belum ada ulasan pembeli.'; return; }
    container.innerHTML = snap.docs.map((doc) => {
      const r = doc.data();
      return `<article class="admin-record"><strong>${escapeHtml(r.postId)} · ${r.rating}/5</strong>
        <p>${escapeHtml(r.text)}</p><button class="admin-secondary" type="button" data-id="${escapeHtml(doc.id)}" onclick="removeBuyerReview(this.dataset.id)">Hapus ulasan</button></article>`;
    }).join('');
  } catch { container.textContent = 'Ulasan gagal dimuat.'; }
}

async function removeBuyerReview(id) {
  if (!fbDb || !state.currentUser || !/^[A-Za-z0-9]{20}$/.test(id) || !confirm('Hapus ulasan ini?')) return;
  try {
    await fbDb.collection('reviews').doc(id).delete();
    await loadAdminReviews();
  } catch { showToast('Ulasan gagal dihapus.'); }
}

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('filterMaxPrice')?.addEventListener('input', (event) => event.target.setCustomValidity(''));
  document.getElementById('filterMinPrice')?.addEventListener('input', () => document.getElementById('filterMaxPrice').setCustomValidity(''));
  importTrackingLink();
});
