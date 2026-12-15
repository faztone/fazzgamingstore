/* ==========================================================================
   FAZZ GAMING STORE — APPLICATION LOGIC (DUAL ENGINE: FIREBASE + LOCAL DEMO)
   ========================================================================== */

const STORAGE_KEYS = {
  POSTS: 'fazz_store_posts_v1',
  POSTS_BACKUP: 'fazz_store_posts_backup_v1',
  SETTINGS: 'fazz_store_settings_v1',
  WISHLIST: 'fazz_store_wishlist_v1',
  COMMENTS: 'fazz_store_comments_v1',
  DEMO_USER: 'fazz_store_demo_user_v1'
};

// SVG Poster Generator so game posters look sharp offline without broken external image URLs
function makeGamePosterSvg(title, publisher, c1, c2, badgeText) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 480">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="100%" stop-color="${c2}"/>
      </linearGradient>
      <linearGradient id="fade" x1="0" y1="0.35" x2="0" y2="1">
        <stop offset="0%" stop-color="#0b0f17" stop-opacity="0"/>
        <stop offset="100%" stop-color="#0b0f17" stop-opacity="0.96"/>
      </linearGradient>
    </defs>
    <rect width="360" height="480" fill="url(#bg)"/>
    <circle cx="290" cy="80" r="130" fill="#ffffff" fill-opacity="0.08"/>
    <circle cx="60" cy="180" r="95" fill="#000000" fill-opacity="0.18"/>
    <polygon points="0,330 360,270 360,480 0,480" fill="#090d16" fill-opacity="0.45"/>
    <rect x="24" y="24" rx="8" width="124" height="30" fill="#000000" fill-opacity="0.45"/>
    <text x="86" y="44" font-family="sans-serif" font-size="13" font-weight="800" fill="#ffffff" text-anchor="middle" letter-spacing="1">${badgeText}</text>
    <rect width="360" height="480" fill="url(#fade)"/>
  </svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

function makeAccountThumbSvg(game, subtitle, c1, c2) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="100%" stop-color="${c2}"/>
      </linearGradient>
    </defs>
    <rect width="800" height="450" fill="url(#g)"/>
    <polygon points="520,0 800,0 800,450 380,450" fill="#0b101b" fill-opacity="0.45"/>
    <rect x="44" y="44" rx="10" width="210" height="36" fill="#1D6CE0"/>
    <text x="149" y="67" font-family="sans-serif" font-size="16" font-weight="800" fill="#ffffff" text-anchor="middle">FAZZ GAMING STORE</text>
    <text x="44" y="225" font-family="sans-serif" font-size="44" font-weight="900" fill="#ffffff">${game}</text>
    <text x="44" y="275" font-family="sans-serif" font-size="24" font-weight="600" fill="#cbd5e1">${subtitle}</text>
    <text x="44" y="395" font-family="monospace" font-size="18" font-weight="700" fill="#38bdf8">VERIFIED ACCOUNT • FULL GARANSI</text>
  </svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

const GAME_CATALOG_META = [
  { name: 'Mobile Legends', publisher: 'Moonton', platform: 'Mobile Game', c1: '#2563eb', c2: '#7c3aed', tag: 'MOBA' },
  { name: 'Clash of Clans', publisher: 'Supercell', platform: 'Mobile Game', c1: '#d97706', c2: '#7c2d12', tag: 'STRATEGY' },
  { name: 'Free Fire', publisher: 'Garena', platform: 'Mobile Game', c1: '#dc2626', c2: '#1e1b4b', tag: 'BATTLE ROYALE' },
  { name: 'PUBG Mobile', publisher: 'Tencent', platform: 'Mobile Game', c1: '#b45309', c2: '#1e293b', tag: 'FPS / BR' },
  { name: 'Genshin Impact', publisher: 'HoYoverse', platform: 'PC Game', c1: '#0891b2', c2: '#312e81', tag: 'OPEN WORLD' },
  { name: 'Valorant', publisher: 'Riot Games', platform: 'PC Game', c1: '#e11d48', c2: '#0f172a', tag: 'TACTICAL FPS' }
];

const HERO_SLIDES = [
  {
    tag: 'GAME SPOTLIGHT',
    title: 'Mobile Legends',
    subtitle: 'Jelajahi akun Mobile Legends, cek koleksi skin dan rank sebelum memilih.',
    ribbon: 'MOBA',
    game: 'Mobile Legends',
  },
  {
    tag: 'GAME SPOTLIGHT',
    title: 'Genshin Impact',
    subtitle: 'Temukan akun dengan karakter dan progres yang sesuai pilihanmu.',
    ribbon: 'OPEN WORLD',
    game: 'Genshin Impact',
  },
  {
    tag: 'GAME SPOTLIGHT',
    title: 'Clash of Clans',
    subtitle: 'Cek Town Hall, hero, dan detail akun yang tersedia di katalog.',
    ribbon: 'STRATEGY',
    game: 'Clash of Clans',
  }
];

const DEFAULT_SAMPLE_POSTS = [
  {
    id: 'FZZ-101',
    title: 'MLBB Mythical Immortal 115★ | 428 Skin | Collector Ling, Gusion & Legend Saber',
    game: 'Mobile Legends',
    platform: 'Mobile Game',
    price: 850000,
    oldPrice: 1100000,
    status: 'READY',
    isSultan: true,
    views: 342,
    createdAt: Date.now() - 3600 * 1000 * 2,
    specs: ['Mythical Immortal 115★', '428 Total Skin', '3 Collector + 2 Legend', 'Emblem Max Semua', 'Monsep Take All'],
    images: [
      makeAccountThumbSvg('MOBILE LEGENDS', 'Mythical Immortal • 428 Skin • Collector & Legend', '#1d4ed8', '#6d28d9'),
      makeAccountThumbSvg('SKIN PROFILE', 'Ling Collector • Gusion Collector • KOF Chou', '#0f172a', '#1e40af')
    ],
    desc: 'Akun pribadi terawat siap push rank tinggi.\n- Login Moonton sepaket Gmail (bisa ganti email langsung)\n- Total 428 Skin: Collector Ling, Gusion, Benedetta, Legend Saber & Gord, KOF Chou & Karina\n- Winrate keseluruhan 64.8% (Hero Assassin & Jungler GG)\n- Aman 100% anti nabrak, bergaransi penuh dari Fazz Gaming Store.'
  },
  {
    id: 'FZZ-102',
    title: 'Clash of Clans TH 16 Rata Kanan | Hero 95/95/70/45 | 12 Scenery & Skin Lengkap',
    game: 'Clash of Clans',
    platform: 'Mobile Game',
    price: 650000,
    oldPrice: 800000,
    status: 'READY',
    isSultan: true,
    views: 289,
    createdAt: Date.now() - 3600 * 1000 * 6,
    specs: ['Town Hall 16 Max', 'Hero Full Max', '12 Scenery Latar', '6 Tukang Aktif', 'Supercell ID'],
    images: [
      makeAccountThumbSvg('CLASH OF CLANS', 'TH 16 Max Defense • Hero 95/95/70/45', '#b45309', '#78350f'),
      makeAccountThumbSvg('HERO & SCENERY', '12 Latar Scenery + Skin Hero Set Lengkap', '#1e293b', '#92400e')
    ],
    desc: 'Spesifikasi Clash of Clans siap war liga:\n- Town Hall 16 defense & dinding rata max\n- Barbarian King 95, Archer Queen 95, Grand Warden 70, Royal Champion 45\n- Equipment Epic Gauntlet, Frozen Arrow, Fireball sudah level tinggi\n- Login Supercell ID bisa langsung ubah ke email pembeli.'
  },
  {
    id: 'FZZ-103',
    title: 'Free Fire Old Sultan | SG2 Rapper Underworld, AK Draco Lv.7 & Bundle Season Lama',
    game: 'Free Fire',
    platform: 'Mobile Game',
    price: 320000,
    oldPrice: 420000,
    status: 'READY',
    isSultan: false,
    views: 215,
    createdAt: Date.now() - 3600 * 1000 * 14,
    specs: ['SG2 Rapper Underworld', 'Evo Gun AK Draco Max', 'Vault 450+ Set', 'Login Google Kosong'],
    images: [
      makeAccountThumbSvg('FREE FIRE', 'SG2 Rapper Underworld • AK Draco Lv.7', '#b91c1c', '#1e1b4b')
    ],
    desc: 'Akun Free Fire spek turnamen & koleksi old:\n- Shotgun M1887 Rapper Underworld & Tropical Parrot\n- Evo Gun AK Blue Flame Draco Lv.7 & Scar Megalodon Lv.6\n- Login Google aman 100%, data bersih siap pindah tangan.'
  },
  {
    id: 'FZZ-104',
    title: 'PUBG Mobile Conqueror S19 | M416 Glacier Lv.5 On-Hit + X-Suit Blood Raven',
    game: 'PUBG Mobile',
    platform: 'Mobile Game',
    price: 950000,
    oldPrice: 1250000,
    status: 'READY',
    isSultan: true,
    views: 410,
    createdAt: Date.now() - 3600 * 1000 * 24,
    specs: ['M416 Glacier Lv.5', 'X-Suit Blood Raven', 'Title Conqueror', 'Single Login Twitter'],
    images: [
      makeAccountThumbSvg('PUBG MOBILE', 'M416 Glacier Lv.5 • X-Suit Blood Raven', '#92400e', '#0f172a')
    ],
    desc: 'Akun PUBG Mobile sultan koleksi mewah:\n- M416 Glacier Level 5 (Elimination Broadcast + On-Hit Effect)\n- Arcane Jester X-Suit & Blood Raven X-Suit\n- Mobil Dacia & Coupe RB skin kolaborasi\n- Single login, link kosong semua siap amankan.'
  },
  {
    id: 'FZZ-105',
    title: 'Genshin Impact AR 60 Asia | Neuvillette C1+Sign, Furina C2, Arlecchino+Sign',
    game: 'Genshin Impact',
    platform: 'PC Game',
    price: 750000,
    oldPrice: 900000,
    status: 'READY',
    isSultan: true,
    views: 198,
    createdAt: Date.now() - 3600 * 1000 * 36,
    specs: ['Server Asia AR 60', 'Furina C2 + Neuvillette C1', '26 Karakter B5', 'Spiral Abyss 36★'],
    images: [
      makeAccountThumbSvg('GENSHIN IMPACT', 'AR 60 Asia • Furina C2 • Neuvillette C1+Sign', '#0e7490', '#312e81')
    ],
    desc: 'Akun Genshin Impact end-game siap libas Spiral Abyss & Imaginarium Theater:\n- Server Asia, Adventure Rank 60\n- Karakter B5: Furina C2, Neuvillette C1 + Tome, Arlecchino + Crimson Moon, Nahida, Kazuha, Raiden Shogun\n- Email bisa langsung diganti ke email pembeli tanpa kendala.'
  },
  {
    id: 'FZZ-106',
    title: 'Valorant Ascendant 2 AP | Kuronami Vandal, Champions 2023, RGX Butterfly',
    game: 'Valorant',
    platform: 'PC Game',
    price: 580000,
    oldPrice: 700000,
    status: 'SOLD',
    isSultan: false,
    views: 312,
    createdAt: Date.now() - 3600 * 1000 * 48,
    specs: ['Rank Ascendant 2', 'Kuronami Vandal', 'Champions 2023', 'Email Verified Pertama'],
    images: [
      makeAccountThumbSvg('VALORANT', 'Ascendant 2 • Kuronami & Champions Bundle', '#be123c', '#0f172a')
    ],
    desc: 'Akun Valorant region Indonesia / Asia Pacific:\n- Rank Ascendant 2 MMR bagus\n- Skin Premium: Kuronami Vandal, Prelude to Chaos Vandal, Champions 2023 Vandal, RGX 11z Pro Butterfly Knife\n- Status: TERJUAL ke buyer Jakarta.'
  }
];

// Global State
let state = {
  posts: [],
  settings: {
    whatsapp: '6281234567890',
    storeName: 'FAZZ GAMING',
    ordersEnabled: false,
    statusText: 'Buka • Fast Respon 24 Jam'
  },
  wishlist: [],
  comments: {},
  filters: {
    platformTab: 'ALL',
    game: 'ALL',
    status: 'ALL',
    search: '',
    sort: 'newest'
  },
  viewMode: 'grid', // 'grid' | 'blogger'
  heroSlideIndex: 0,
  activeDetailId: null,
  uploadedImagesBuffer: [],
  isFirebaseLive: false,
  currentUser: null
};

let qrisPayment = null;

function hasActiveQris(payment) {
  return payment?.enabled === true && typeof payment.merchantName === 'string' &&
    typeof payment.imageData === 'string' && /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(payment.imageData);
}

function readQrisFile(file) {
  return new Promise((resolve, reject) => {
    if (!file || !['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 650 * 1024 || !file.size) {
      reject(new Error('Pilih gambar PNG, JPEG, atau WebP maksimal 650 KB.'));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Gambar gagal dibaca.'));
    reader.readAsDataURL(file);
  });
}

function renderQrisSettings() {
  const merchant = document.getElementById('qrisMerchantInput');
  const enabled = document.getElementById('qrisEnabledInput');
  const preview = document.getElementById('qrisPreview');
  if (!merchant || !enabled || !preview) return;
  merchant.value = qrisPayment?.merchantName || 'Faza Gaming Store';
  enabled.checked = qrisPayment?.enabled === true;
  if (qrisPayment?.imageData) {
    preview.src = qrisPayment.imageData;
    preview.classList.remove('hidden');
  } else {
    preview.removeAttribute('src');
    preview.classList.add('hidden');
  }
}

async function previewQrisFile() {
  const file = document.getElementById('qrisFileInput').files[0];
  const feedback = document.getElementById('qrisSettingsFeedback');
  if (!file) { renderQrisSettings(); return; }
  try {
    const image = await readQrisFile(file);
    const preview = document.getElementById('qrisPreview');
    preview.src = image;
    preview.classList.remove('hidden');
    feedback.textContent = 'Periksa pratinjau dan pastikan QRIS benar sebelum menyimpan.';
  } catch (error) {
    feedback.textContent = error.message;
    document.getElementById('qrisFileInput').value = '';
    renderQrisSettings();
  }
}

async function saveQrisSettings(event) {
  event.preventDefault();
  const feedback = document.getElementById('qrisSettingsFeedback');
  if (!fbDb || !state.currentUser) { feedback.textContent = 'Login admin diperlukan.'; return; }
  const merchantName = document.getElementById('qrisMerchantInput').value.trim();
  const enabled = document.getElementById('qrisEnabledInput').checked;
  const input = document.getElementById('qrisFileInput');
  const button = event.submitter;
  if (!merchantName || merchantName.length > 80) { feedback.textContent = 'Isi nama merchant yang valid.'; return; }
  if (button) button.disabled = true;
  try {
    const imageData = input.files[0] ? await readQrisFile(input.files[0]) : qrisPayment?.imageData;
    if (!imageData) throw new Error('Unggah gambar QRIS terlebih dahulu.');
    await fbDb.collection('payment_methods').doc('qris').set({
      merchantName, imageData, enabled, updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    });
    input.value = '';
    feedback.textContent = 'Pengaturan QRIS berhasil disimpan.';
  } catch (error) {
    feedback.textContent = error.message || 'QRIS gagal disimpan.';
  } finally {
    if (button) button.disabled = false;
  }
}

function showOrderQris(payment, price) {
  if (!hasActiveQris(payment)) return;
  document.getElementById('orderQrisImage').src = payment.imageData;
  document.getElementById('orderQrisDownload').href = payment.imageData;
  document.getElementById('orderQrisAmount').textContent = `Nominal ${formatRupiah(price)}`;
  document.getElementById('orderQrisMerchant').textContent = `Merchant: ${payment.merchantName}`;
  document.getElementById('orderQrisPanel').classList.remove('hidden');
}

let fbAuth = null;
let fbDb = null;
let adminAuthMessage = '';
let adminAuthVersion = 0;
let commentsClient = null;
const commentLoadVersions = new Map();
let localPostBackup = [];
let catalogLoadState = 'loading';
const selectedRecoveryIds = new Set();
const importedRecoveryIds = new Set();

async function verifyAdminAccess(user) {
  if (!fbDb || !user) return false;
  const snapshot = await fbDb.collection('admins').doc(user.uid).get({ source: 'server' });
  return snapshot.exists && snapshot.data().enabled === true && snapshot.data().policyVersion === 2;
}

function isLocalDemoHost() {
  return ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname) || window.location.protocol === 'file:';
}

function getCommentsClient() {
  const config = window.FAZZ_SUPABASE_CONFIG;
  if (!commentsClient && config?.url && config?.anonKey && window.supabase?.createClient) {
    commentsClient = window.supabase.createClient(config.url, config.anonKey);
  }
  return commentsClient;
}

function setCommentFeedback(message, isError = false) {
  const feedback = document.getElementById('commentFeedback');
  feedback.textContent = message;
  feedback.classList.toggle('hidden', !message);
  feedback.classList.toggle('text-rose-400', isError);
  feedback.classList.toggle('text-slate-400', !isError);
}

function describeCommentError(error) {
  const code = String(error?.code || '');
  const message = String(error?.message || '');
  if (code === '42P01' || code === 'PGRST205') {
    return 'Tabel customer_comments belum tersedia. Jalankan SQL di proyek Supabase yang sesuai.';
  }
  if (code === '42501' || /row.level security|permission denied/i.test(message)) {
    return 'Supabase menolak izin komentar. Periksa aturan RLS dan GRANT pada customer_comments.';
  }
  if (/api.?key|jwt|unauthorized|invalid key/i.test(message) || code === '401') {
    return 'Koneksi ditolak. Periksa Project URL dan publishable key Supabase.';
  }
  if (/fetch|network|failed to load/i.test(message)) {
    return 'Tidak bisa menghubungi Supabase. Periksa koneksi dan Project URL.';
  }
  return `Komentar gagal dikirim${code ? ` (${code})` : ''}. Periksa konfigurasi Supabase.`;
}

async function loadPostComments(postId) {
  const version = (commentLoadVersions.get(postId) || 0) + 1;
  commentLoadVersions.set(postId, version);
  const isCurrent = () => commentLoadVersions.get(postId) === version;
  try {
    const client = getCommentsClient();
    if (!client) throw new Error('Supabase belum dikonfigurasi');
    const { data, error } = await client.from('customer_comments')
      .select('author, body, created_at')
      .eq('post_id', postId)
      .order('created_at', { ascending: false })
      .limit(100);
    if (error) throw error;
    if (!isCurrent()) return false;
    state.comments[postId] = (data || []).reverse().map((row) => ({
      author: row.author,
      text: row.body,
      time: formatRelativeDate(Date.parse(row.created_at))
    }));
    if (state.activeDetailId === postId) {
      renderDetailComments(postId);
      setCommentFeedback('');
    }
    return true;
  } catch (error) {
    console.error('Gagal memuat komentar Supabase:', error);
    if (isCurrent() && state.activeDetailId === postId) {
      setCommentFeedback('Komentar gagal dimuat. Coba buka kembali detail akun.', true);
    }
    return false;
  }
}

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
  loadLocalState();
  initFirebaseIfConfigured();
  if (document.documentElement.classList.contains('admin-page')) {
    handleAdminNavClick();
  }
  renderGamePosters();
  renderAllCatalogViews();
  updateWishlistBadges();
  initStoreNavigation();
  startHeroAutoSlide();
  if (window.lucide) lucide.createIcons();
});

function loadLocalState() {
  try {
    const savedPosts = localStorage.getItem(STORAGE_KEYS.POSTS);
    const parsedPosts = savedPosts ? JSON.parse(savedPosts) : [];
    const savedBackup = localStorage.getItem(STORAGE_KEYS.POSTS_BACKUP);
    const parsedBackup = savedBackup ? JSON.parse(savedBackup) : [];
    localPostBackup = Array.isArray(parsedBackup) ? [...parsedBackup] : [];
    if (Array.isArray(parsedPosts)) {
      const backedUpIds = new Set(localPostBackup.map((post) => post?.id));
      for (const post of parsedPosts) {
        if (post && !backedUpIds.has(post.id)) {
          localPostBackup.push(post);
          backedUpIds.add(post.id);
        }
      }
    }
    if (localPostBackup.length) {
      try {
        localStorage.setItem(STORAGE_KEYS.POSTS_BACKUP, JSON.stringify(localPostBackup));
      } catch (error) {
        console.warn('Browser backup storage is full:', error);
      }
    }
    const localDemo = isLocalDemoHost() && !window.FAZZ_FIREBASE_CONFIG;
    state.posts = localDemo ? (localPostBackup.length ? [...localPostBackup] : [...DEFAULT_SAMPLE_POSTS]) : [];
    if (localDemo) {
      catalogLoadState = 'local';
      if (!savedPosts) localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(state.posts));
    }

    const savedSettings = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (savedSettings) {
      state.settings = { ...state.settings, ...JSON.parse(savedSettings) };
    }

    const savedWishlist = localStorage.getItem(STORAGE_KEYS.WISHLIST);
    state.wishlist = savedWishlist ? JSON.parse(savedWishlist) : [];

    state.comments = {};

    const savedDemoUser = localStorage.getItem(STORAGE_KEYS.DEMO_USER);
    if (savedDemoUser && isLocalDemoHost() && !window.FAZZ_FIREBASE_CONFIG) {
      state.currentUser = JSON.parse(savedDemoUser);
    }
  } catch (err) {
    console.error('Error loading local state:', err);
    state.posts = isLocalDemoHost() && !window.FAZZ_FIREBASE_CONFIG ? [...DEFAULT_SAMPLE_POSTS] : [];
  }
  applyStoreSettingsToUI();
  updateAdminNavUI();
}

function initFirebaseIfConfigured() {
  const cfg = window.FAZZ_FIREBASE_CONFIG;
  const isConfigured =
    cfg &&
    cfg.apiKey &&
    !cfg.apiKey.includes('PASTE_') &&
    cfg.projectId &&
    window.firebase;

  const modeBadge = document.getElementById('engineModeBadge');
  const demoBox = document.getElementById('demoQuickLoginBox');

  if (!isConfigured) {
    state.isFirebaseLive = false;
    if (demoBox && isLocalDemoHost()) demoBox.classList.remove('hidden');
    if (modeBadge) {
      modeBadge.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-amber-400"></span><span>Local Demo Mode</span>';
    }
    return;
  }

  try {
    if (!firebase.apps.length) {
      firebase.initializeApp(cfg);
    }
    fbAuth = firebase.auth();
    fbDb = firebase.firestore();
    state.isFirebaseLive = true;
    catalogLoadState = 'loading';

    if (modeBadge) {
      modeBadge.className = 'text-[11px] font-semibold px-2.5 py-1 rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5';
      modeBadge.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span><span>Firebase Cloud Live</span>';
    }
    if (demoBox) demoBox.classList.add('hidden');

    fbAuth.onAuthStateChanged(async (user) => {
      const version = ++adminAuthVersion;
      let allowed = false;
      try {
        allowed = user ? await verifyAdminAccess(user) : false;
      } catch (error) {
        console.error('Admin authorization unavailable:', error);
        adminAuthMessage = 'Izin admin belum dapat diperiksa. Periksa koneksi lalu coba lagi.';
      }
      if (version !== adminAuthVersion) return;
      state.currentUser = allowed ? { email: user.email, uid: user.uid } : null;
      if (user && !allowed) {
        if (!adminAuthMessage) adminAuthMessage = 'Akun ini tidak memiliki akses admin.';
        await fbAuth.signOut();
        return;
      }
      updateAdminNavUI();
      if (document.documentElement.classList.contains('admin-page')) {
        if (user) {
          closeLoginModal();
          openAdminModal();
        } else {
          closeAdminModal();
          openLoginModal();
        }
      }
    });

    // Listen to Firestore posts in real-time
    fbDb.collection('accounts').onSnapshot({ includeMetadataChanges: true }, (snap) => {
      catalogLoadState = snap.metadata.fromCache ? 'loading' : 'ready';
      state.posts = snap.docs.map((doc) => ({ ...doc.data(), id: doc.id }))
        .sort((a, b) => postTimestamp(b.createdAt) - postTimestamp(a.createdAt));
      renderAllCatalogViews();
      if (!document.getElementById('adminModal').classList.contains('hidden')) {
        renderAdminPostsList();
      }
    }, (error) => {
      console.error('Account catalog unavailable:', error);
      catalogLoadState = 'error';
      state.posts = [];
      renderAllCatalogViews();
      renderAdminPostsList();
    });

    // Listen to store settings
    fbDb.collection('settings').doc('store').onSnapshot((doc) => {
      if (doc.exists) {
        state.settings = { ...state.settings, ...doc.data() };
        applyStoreSettingsToUI();
      }
    });
    fbDb.collection('payment_methods').doc('qris').onSnapshot((doc) => {
      qrisPayment = doc.exists ? doc.data() : null;
      const fileInput = document.getElementById('qrisFileInput');
      const settingsTab = document.getElementById('adminTabSettings');
      if (fileInput && settingsTab && !settingsTab.classList.contains('hidden') && !fileInput.files.length) renderQrisSettings();
    }, () => { qrisPayment = null; });
    fbDb.collection('public_activity').orderBy('createdAt', 'desc').limit(12).onSnapshot((snap) => {
      publicActivity = snap.docs.map((doc) => doc.data()).filter((event) =>
        event.kind === 'completed' && postTimestamp(event.createdAt) > 0);
    }, () => {
      publicActivity = [];
    });
  } catch (e) {
    console.warn('Firebase fallback to Local Demo Mode:', e);
    state.isFirebaseLive = false;
  }
}

function applyStoreSettingsToUI() {
  const nameEl = document.getElementById('storeBrandName');
  const statusEl = document.getElementById('storeStatusBadge');
  if (nameEl) nameEl.textContent = state.settings.storeName || 'FAZZ GAMING';
  if (statusEl) {
    statusEl.innerHTML = `<span class="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block"></span><span>${escapeHtml(state.settings.statusText)}</span>`;
  }
}

// ==========================================================================
// HERO SLIDER LOGIC
// ==========================================================================
let heroTimer = null;
let heroUserPaused = false;
const heroPauseReasons = new Set();
const HERO_INTERVAL = 7000;

function startHeroAutoSlide() {
  if (heroTimer) clearTimeout(heroTimer);
  heroTimer = null;
  if (document.documentElement.classList.contains('admin-page')) return;
  const hero = document.querySelector('.hero-section');
  if (!hero) return;
  hero.classList.remove('is-playing');
  const playing = !heroUserPaused && !heroPauseReasons.size && !document.hidden;
  if (playing) {
    void hero.offsetWidth;
    hero.classList.add('is-playing');
    heroTimer = setTimeout(() => {
      goToHeroSlide(state.heroSlideIndex + 1, false);
      startHeroAutoSlide();
    }, HERO_INTERVAL);
  }
  const button = document.getElementById('heroPauseBtn');
  if (button) {
    button.textContent = heroUserPaused ? 'Putar' : 'Jeda';
    button.setAttribute('aria-label', heroUserPaused ? 'Putar banner otomatis' : 'Jeda banner otomatis');
    button.setAttribute('aria-pressed', String(heroUserPaused));
  }
}

function goToHeroSlide(index, restart = true) {
  state.heroSlideIndex = (index + HERO_SLIDES.length) % HERO_SLIDES.length;
  const slide = HERO_SLIDES[state.heroSlideIndex];

  document.getElementById('heroSlideTag').textContent = slide.tag;
  document.getElementById('heroSlideTitle').textContent = slide.title;
  document.getElementById('heroSlideSubtitle').textContent = slide.subtitle;
  document.getElementById('heroRibbonLabel').textContent = slide.ribbon;
  const banner = document.getElementById('heroBanner');
  if (banner) {
    banner.dataset.slide = String(state.heroSlideIndex);
  }
  document.querySelectorAll('[data-slide-image]').forEach((image) => {
    image.classList.toggle('is-active', Number(image.dataset.slideImage) === state.heroSlideIndex);
  });
  document.getElementById('heroImageLink').setAttribute('aria-label', `Lihat stok ${slide.game}`);
  document.getElementById('heroCounter').textContent = `0${state.heroSlideIndex + 1} / 0${HERO_SLIDES.length}`;

  const dots = document.getElementById('heroDots').children;
  for (let i = 0; i < dots.length; i++) {
    dots[i].classList.toggle('is-active', i === state.heroSlideIndex);
    dots[i].setAttribute('aria-pressed', String(i === state.heroSlideIndex));
  }
  if (restart) startHeroAutoSlide();
}

function nextHeroSlide() {
  goToHeroSlide(state.heroSlideIndex + 1);
}

function prevHeroSlide() {
  goToHeroSlide(state.heroSlideIndex - 1);
}

function toggleHeroPlayback() {
  heroUserPaused = !heroUserPaused;
  if (!heroUserPaused) heroPauseReasons.delete('focus');
  startHeroAutoSlide();
}

function openHeroCatalog() {
  const game = HERO_SLIDES[state.heroSlideIndex].game;
  resetAllFilters();
  state.filters.game = game;
  renderAllCatalogViews();
  scrollToSection('katalogSection');
}

function initHeroInteractions() {
  if (document.documentElement.classList.contains('admin-page')) return;
  const hero = document.querySelector('.hero-section');
  const frame = document.querySelector('.hero-frame');
  if (!hero || !frame) return;
  heroUserPaused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pause = (reason) => { heroPauseReasons.add(reason); startHeroAutoSlide(); };
  const resume = (reason) => { heroPauseReasons.delete(reason); startHeroAutoSlide(); };
  frame.addEventListener('mouseenter', () => pause('hover'));
  frame.addEventListener('mouseleave', () => resume('hover'));
  hero.addEventListener('focusin', () => pause('focus'));
  hero.addEventListener('focusout', (event) => {
    if (!hero.contains(event.relatedTarget)) resume('focus');
  });
  hero.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      if (event.key === 'ArrowLeft') prevHeroSlide();
      else nextHeroSlide();
    }
  });
  let touchStart = null;
  frame.addEventListener('touchstart', (event) => {
    const touch = event.changedTouches[0];
    touchStart = { x: touch.clientX, y: touch.clientY };
    pause('touch');
  }, { passive: true });
  frame.addEventListener('touchend', (event) => {
    if (touchStart) {
      const touch = event.changedTouches[0];
      const dx = touch.clientX - touchStart.x;
      const dy = touch.clientY - touchStart.y;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        if (dx < 0) nextHeroSlide();
        else prevHeroSlide();
      }
    }
    touchStart = null;
    resume('touch');
  }, { passive: true });
  frame.addEventListener('touchcancel', () => { touchStart = null; resume('touch'); }, { passive: true });
  document.addEventListener('visibilitychange', startHeroAutoSlide);
}

// ==========================================================================
// 6 GAME POSTERS GRID & FILTERS
// ==========================================================================
function gameArtwork(name) {
  const slug = String(name || '').toLowerCase().replace(/\s+/g, '-');
  const known = GAME_CATALOG_META.some((game) => game.name === name);
  return known ? `./assets/logos/${slug}.webp` : './assets/fazz-mark.svg';
}

function postArtwork(post) {
  const image = post.images && post.images[0];
  if (image && !image.startsWith('data:image/svg+xml')) return image;
  return gameArtwork(post.game);
}

function renderGamePosters() {
  const container = document.getElementById('gamePostersGrid');
  if (!container) return;

  container.innerHTML = GAME_CATALOG_META.map((game) => {
    const active = state.filters.game === game.name;
    const count = state.posts.filter((post) => post.game === game.name && post.status === 'READY').length;
    return `
      <button onclick="toggleGamePosterFilter('${game.name}')" aria-pressed="${active}" data-game="${game.name.toLowerCase().replace(/\s+/g, '-')}"
        class="game-poster-card ${active ? 'active-poster' : ''}">
        <span class="game-art"><img src="${gameArtwork(game.name)}" alt="" loading="lazy" /></span>
        <span class="game-card-name">${escapeHtml(game.name)}</span>
        <span class="game-card-meta">${count} stok ready</span>
        <span class="game-card-action">Lihat stok ↗</span>
      </button>`;
  }).join('');
}

function renderFeaturedProducts() {
  const container = document.getElementById('featuredProducts');
  if (!container) return;
  const posts = state.posts.filter((post) => post.status === 'READY')
    .sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 4);
  if (!posts.length) {
    container.innerHTML = '<p class="featured-empty">Belum ada stok ready untuk ditampilkan.</p>';
    return;
  }
  const lead = posts[0];
  container.innerHTML = `
    <button class="featured-lead" data-feature-id="${escapeHtml(lead.id)}">
      <img src="${gameArtwork(lead.game)}" alt="" />
      <span class="featured-shade"></span>
      <span class="featured-content">
        <span class="featured-label"><i data-lucide="crown"></i> PILIHAN UTAMA</span>
        <strong>${escapeHtml(lead.title)}</strong>
        <span class="featured-price">${formatRupiah(lead.price)} <i data-lucide="arrow-up-right"></i></span>
      </span>
    </button>
    <div class="featured-list">
      ${posts.slice(1).map((post, index) => `
        <button class="featured-row" data-feature-id="${escapeHtml(post.id)}">
          <span class="featured-rank">#0${index + 2}</span>
          <img src="${gameArtwork(post.game)}" alt="" />
          <span class="featured-row-copy"><strong>${escapeHtml(post.game)}</strong><small>${formatRupiah(post.price)}</small></span>
          <i data-lucide="chevron-right"></i>
        </button>`).join('')}
    </div>`;
}

function initStoreNavigation() {
  initHeroInteractions();
  const featured = document.getElementById('featuredProducts');
  featured?.addEventListener('click', (event) => {
    const button = event.target.closest('[data-feature-id]');
    if (button) openDetailModal(button.dataset.featureId);
  });
  const links = [...document.querySelectorAll('[data-nav]')];
  const sections = links.map((link) => document.getElementById(link.dataset.nav));
  const update = () => {
    let current = 0;
    for (let i = 1; i < sections.length; i++) {
      if (sections[i] && sections[i].getBoundingClientRect().top <= 145) current = i;
    }
    links.forEach((link, i) => {
      link.classList.toggle('is-active', i === current);
      if (i === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  };
  window.addEventListener('scroll', update, { passive: true });
  update();
}

function toggleGamePosterFilter(gameName) {
  state.filters.game = state.filters.game === gameName ? 'ALL' : gameName;
  renderGamePosters();
  renderAllCatalogViews();
  scrollToSection('katalogSection');
}

function setPlatformTab(tabName) {
  state.filters.platformTab = tabName;
  document.querySelectorAll('.cat-tab').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === tabName);
  });
  renderAllCatalogViews();
}

function setStatusFilter(status) {
  state.filters.status = status;
  document.querySelectorAll('.status-filter-btn').forEach((btn) => {
    const active = btn.dataset.status === status;
    btn.className = active
      ? 'status-filter-btn px-2.5 py-1 rounded-md bg-[#1D6CE0] text-white transition-colors'
      : 'status-filter-btn px-2.5 py-1 rounded-md text-slate-400 hover:text-white transition-colors';
  });
  renderAllCatalogViews();
}

function handleSearch(val) {
  state.filters.search = val.trim().toLowerCase();
  const clearBtn = document.getElementById('clearSearchBtn');
  if (clearBtn) clearBtn.classList.toggle('hidden', !state.filters.search);
  renderAllCatalogViews();
}

function clearSearch() {
  const input = document.getElementById('searchInput');
  if (input) input.value = '';
  handleSearch('');
}

function handleSort(val) {
  state.filters.sort = val;
  renderAllCatalogViews();
}

function resetAllFilters() {
  state.filters = {
    platformTab: 'ALL',
    game: 'ALL',
    status: 'ALL',
    search: '',
    sort: 'newest'
  };
  const input = document.getElementById('searchInput');
  document.getElementById('advancedFilters')?.reset?.();
  if (input) input.value = '';
  const clearBtn = document.getElementById('clearSearchBtn');
  if (clearBtn) clearBtn.classList.add('hidden');

  document.querySelectorAll('.cat-tab').forEach((b) => b.classList.toggle('active', b.dataset.tab === 'ALL'));
  setStatusFilter('ALL');
  renderGamePosters();
  renderAllCatalogViews();
}

function setViewMode(mode) {
  state.viewMode = mode;
  const gridBtn = document.getElementById('viewGridBtn');
  const blogBtn = document.getElementById('viewBloggerBtn');
  const gridContainer = document.getElementById('catalogGridContainer');
  const blogContainer = document.getElementById('catalogBloggerContainer');

  if (mode === 'grid') {
    gridBtn.className = 'px-2.5 py-1 rounded-md bg-[#1D6CE0] text-white text-xs font-bold flex items-center gap-1.5 transition-colors';
    blogBtn.className = 'px-2.5 py-1 rounded-md text-slate-400 hover:text-white text-xs font-bold flex items-center gap-1.5 transition-colors';
    gridContainer.classList.remove('hidden');
    blogContainer.classList.add('hidden');
    blogContainer.classList.remove('grid');
  } else {
    blogBtn.className = 'px-2.5 py-1 rounded-md bg-[#1D6CE0] text-white text-xs font-bold flex items-center gap-1.5 transition-colors';
    gridBtn.className = 'px-2.5 py-1 rounded-md text-slate-400 hover:text-white text-xs font-bold flex items-center gap-1.5 transition-colors';
    gridContainer.classList.add('hidden');
    blogContainer.classList.remove('hidden');
    blogContainer.classList.add('grid');
  }
  renderAllCatalogViews();
}

function getFilteredPosts() {
  let list = [...state.posts];
  if (Number.isFinite(state.filters.minPrice)) list = list.filter((p) => Number(p.price) >= state.filters.minPrice);
  if (Number.isFinite(state.filters.maxPrice)) list = list.filter((p) => Number(p.price) <= state.filters.maxPrice);
  if (state.filters.spec) list = list.filter((p) => (p.specs || []).some((s) => String(s).toLowerCase() === state.filters.spec));

  if (state.filters.platformTab === 'Mobile Game' || state.filters.platformTab === 'PC Game') {
    list = list.filter((p) => p.platform === state.filters.platformTab);
  } else if (state.filters.platformTab === 'SULTAN') {
    list = list.filter((p) => p.isSultan);
  } else if (state.filters.platformTab === 'READY') {
    list = list.filter((p) => p.status === 'READY');
  }

  if (state.filters.game !== 'ALL') {
    list = list.filter((p) => p.game === state.filters.game);
  }

  if (state.filters.status !== 'ALL') {
    list = list.filter((p) => p.status === state.filters.status);
  }

  if (state.filters.search) {
    const q = state.filters.search;
    list = list.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.game.toLowerCase().includes(q) ||
        p.desc.toLowerCase().includes(q) ||
        (p.specs && p.specs.some((s) => s.toLowerCase().includes(q)))
    );
  }

  if (state.filters.sort === 'price-asc') {
    list.sort((a, b) => a.price - b.price);
  } else if (state.filters.sort === 'price-desc') {
    list.sort((a, b) => b.price - a.price);
  } else if (state.filters.sort === 'popular') {
    list.sort((a, b) => (b.views || 0) - (a.views || 0));
  } else {
    list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  }

  return list;
}

// ==========================================================================
// RENDER CATALOG (GRID + BLOGGER FEED + SIDEBAR)
// ==========================================================================
function renderAllCatalogViews() {
  if (typeof refreshSpecOptions === 'function') refreshSpecOptions();
  if (typeof renderAdminStats === 'function') renderAdminStats();
  const filtered = getFilteredPosts();
  const countBadge = document.getElementById('postCountBadge');
  const filterChip = document.getElementById('activeFilterChip');
  const filterLabel = document.getElementById('activeFilterLabel');
  const emptyBox = document.getElementById('emptyStateBox');

  if (countBadge) countBadge.textContent = `${filtered.length} Akun`;

  if (filterChip && filterLabel) {
    if (state.filters.game !== 'ALL') {
      filterChip.classList.remove('hidden');
      filterChip.classList.add('inline-flex');
      filterLabel.textContent = state.filters.game;
    } else {
      filterChip.classList.add('hidden');
      filterChip.classList.remove('inline-flex');
    }
  }

  if (filtered.length === 0) {
    emptyBox.classList.remove('hidden');
    document.getElementById('catalogGridContainer').innerHTML = '';
    document.getElementById('bloggerPostsList').innerHTML = '';
  } else {
    emptyBox.classList.add('hidden');
    renderGridCards(filtered);
    renderBloggerPosts(filtered);
  }

  renderBloggerSidebar();
  renderGamePosters();
  renderFeaturedProducts();
  if (window.lucide) lucide.createIcons();
}

function renderGridCards(posts) {
  const container = document.getElementById('catalogGridContainer');
  if (!container) return;

  container.innerHTML = posts.map((post) => {
    const isReady = post.status === 'READY';
    const isSaved = state.wishlist.includes(post.id);
    const thumb = postArtwork(post);

    return `
      <article class="account-card rounded-2xl overflow-hidden flex flex-col justify-between group">
        <div>
          <!-- Image Header -->
          <div onclick="openDetailModal('${post.id}')" class="relative aspect-video bg-[#141821] overflow-hidden cursor-pointer ${thumb === gameArtwork(post.game) ? 'logo-thumbnail' : ''}">
            <img src="${thumb}" alt="${escapeHtml(post.title)}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ${!isReady ? 'opacity-55 grayscale-[40%]' : ''}" />
            <div class="absolute inset-0 bg-gradient-to-t from-[#222731] via-transparent to-black/30"></div>

            <!-- Status Badge -->
            <div class="absolute top-3 left-3 flex items-center gap-1.5">
              ${isReady
        ? '<span class="badge-ready-pulse px-2.5 py-1 rounded-md bg-emerald-500 text-[#052e16] text-[10px] font-black uppercase tracking-wider">READY</span>'
        : '<span class="px-2.5 py-1 rounded-md bg-rose-600 text-white text-[10px] font-black uppercase tracking-wider">TERJUAL</span>'
      }
              ${post.isSultan ? '<span class="px-2 py-1 rounded-md bg-amber-400 text-[#1c1917] text-[10px] font-black uppercase">SULTAN</span>' : ''}
            </div>

            <!-- Wishlist Heart -->
            <button
              onclick="event.stopPropagation(); toggleWishlist('${post.id}')"
              aria-label="Simpan Wishlist"
              class="absolute top-3 right-3 w-8 h-8 rounded-lg bg-black/50 hover:bg-black/80 backdrop-blur-sm flex items-center justify-center transition-colors ${isSaved ? 'text-rose-500' : 'text-white'}"
            >
              <i data-lucide="heart" class="w-4 h-4 ${isSaved ? 'fill-rose-500' : ''}"></i>
            </button>

            <!-- Game Tag -->
            <div class="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[11px]">
              <span class="font-bold text-cyan-300 bg-black/60 backdrop-blur-sm px-2 py-0.5 rounded">${escapeHtml(post.game)}</span>
              <span class="font-mono text-slate-300 bg-black/60 backdrop-blur-sm px-2 py-0.5 rounded">${escapeHtml(post.id)}</span>
            </div>
          </div>

          <!-- Body -->
          <div onclick="openDetailModal('${post.id}')" class="p-4 space-y-2.5 cursor-pointer">
            <h3 class="font-bold text-sm text-white leading-snug line-clamp-2 group-hover:text-cyan-300 transition-colors">
              ${escapeHtml(post.title)}
            </h3>

            <div class="flex flex-wrap gap-1.5">
              ${(post.specs || []).slice(0, 3).map((s) => `
                <span class="text-[10px] font-semibold px-2 py-0.5 rounded bg-[#161B24] text-slate-300 border border-white/5">${escapeHtml(s)}</span>
              `).join('')}
            </div>
          </div>
        </div>

        <!-- Footer Price & Action -->
        <div class="px-4 pb-4 pt-2 border-t border-white/[0.06] flex items-center justify-between gap-2">
          <div>
            ${post.oldPrice && post.oldPrice > post.price ? `<div class="text-[10px] text-slate-500 line-through">${formatRupiah(post.oldPrice)}</div>` : ''}
            <div class="text-base font-black text-cyan-400">${formatRupiah(post.price)}</div>
          </div>
          <button
            onclick="openDetailModal('${post.id}')"
            class="bg-[#1D6CE0] hover:bg-[#1759BD] text-white text-xs font-bold px-3.5 py-2 rounded-lg transition-colors"
          >
            Detail
          </button>
        </div>
      </article>
    `;
  }).join('');
}

function renderBloggerPosts(posts) {
  const container = document.getElementById('bloggerPostsList');
  if (!container) return;

  container.innerHTML = posts.map((post) => {
    const isReady = post.status === 'READY';
    const thumb = postArtwork(post);
    const commentCount = (state.comments[post.id] || []).length;

    return `
      <article class="account-card rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:gap-5">
        <div onclick="openDetailModal('${post.id}')" class="sm:w-64 aspect-video sm:aspect-[4/3] rounded-xl overflow-hidden bg-[#141821] relative shrink-0 cursor-pointer ${thumb === gameArtwork(post.game) ? 'logo-thumbnail' : ''}">
          <img src="${thumb}" alt="${escapeHtml(post.title)}" class="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
          <div class="absolute top-2.5 left-2.5">
            ${isReady
        ? '<span class="px-2 py-0.5 rounded bg-emerald-500 text-[#052e16] text-[10px] font-black uppercase">READY</span>'
        : '<span class="px-2 py-0.5 rounded bg-rose-600 text-white text-[10px] font-black uppercase">TERJUAL</span>'
      }
          </div>
        </div>

        <div class="flex-1 flex flex-col justify-between space-y-3">
          <div class="space-y-2">
            <div class="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
              <span class="font-bold text-blue-400 uppercase">${escapeHtml(post.game)}</span>
              <span>•</span>
              <span>${formatRelativeDate(post.createdAt)}</span>
              <span>•</span>
              <span>${post.views || 0}x dilihat</span>
              <span>•</span>
              <span>${commentCount} komentar</span>
            </div>

            <h3 onclick="openDetailModal('${post.id}')" class="text-base sm:text-lg font-extrabold text-white hover:text-cyan-300 transition-colors cursor-pointer leading-snug">
              ${escapeHtml(post.title)}
            </h3>

            <p class="text-xs text-slate-300 line-clamp-2 leading-relaxed">
              ${escapeHtml(post.desc)}
            </p>

            <div class="flex flex-wrap gap-1.5 pt-0.5">
              ${(post.specs || []).map((s) => `
                <span class="text-[10px] font-semibold px-2 py-0.5 rounded bg-[#161B24] text-slate-300 border border-white/5">${escapeHtml(s)}</span>
              `).join('')}
            </div>
          </div>

          <div class="pt-2 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-3">
            <div>
              <span class="text-[10px] uppercase text-slate-400 font-bold block">Harga Stok</span>
              <span class="text-lg font-black text-cyan-400">${formatRupiah(post.price)}</span>
            </div>
            <div class="flex items-center gap-2">
              <button onclick="openDetailModal('${post.id}')" class="bg-[#1D6CE0] hover:bg-[#1759BD] text-white text-xs font-bold px-4 py-2 rounded-lg">
                Baca Selengkapnya
              </button>
            </div>
          </div>
        </div>
      </article>
    `;
  }).join('');
}

function renderBloggerSidebar() {
  const readyCount = state.posts.filter((p) => p.status === 'READY').length;
  const soldCount = state.posts.filter((p) => p.status === 'SOLD').length;

  const rEl = document.getElementById('sidebarReadyCount');
  const sEl = document.getElementById('sidebarSoldCount');
  if (rEl) rEl.textContent = readyCount;
  if (sEl) sEl.textContent = soldCount;

  const labelsContainer = document.getElementById('sidebarGameLabels');
  if (labelsContainer) {
    labelsContainer.innerHTML = GAME_CATALOG_META.map((g) => {
      const count = state.posts.filter((p) => p.game === g.name).length;
      const active = state.filters.game === g.name;
      return `
        <button
          onclick="toggleGamePosterFilter('${g.name}')"
          class="text-xs font-semibold px-3 py-1.5 rounded-lg border transition-colors ${active
          ? 'bg-[#1D6CE0] text-white border-blue-400'
          : 'bg-[#161B24] text-slate-300 border-white/10 hover:border-cyan-400/50'
        }"
        >
          ${g.name} <span class="text-[10px] opacity-75">(${count})</span>
        </button>
      `;
    }).join('');
  }

  const popularContainer = document.getElementById('sidebarPopularPosts');
  if (popularContainer) {
    const top3 = [...state.posts].sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 3);
    popularContainer.innerHTML = top3.map((p) => `
      <div onclick="openDetailModal('${p.id}')" class="flex items-center gap-3 p-2 rounded-lg bg-[#161B24]/70 hover:bg-[#161B24] cursor-pointer transition-colors">
        <img src="${(p.images && p.images[0]) || ''}" alt="" class="w-14 h-11 rounded-md object-cover shrink-0" />
        <div class="min-w-0">
          <h4 class="text-xs font-bold text-white truncate">${escapeHtml(p.title)}</h4>
          <div class="text-[11px] font-extrabold text-cyan-400 mt-0.5">${formatRupiah(p.price)}</div>
        </div>
      </div>
    `).join('');
  }
}

// ==========================================================================
// ACCOUNT DETAIL MODAL & COMMENTS
// ==========================================================================
function openDetailModal(postId) {
  const post = state.posts.find((p) => p.id === postId);
  if (!post) return;

  state.activeDetailId = postId;
  if (typeof loadBuyerReviews === 'function') void loadBuyerReviews(postId);
  post.views = (post.views || 0) + 1;
  persistLocalPosts();

  const isReady = post.status === 'READY';
  const images = post.images && post.images.length
    ? post.images
    : [makeAccountThumbSvg(post.game, post.title, '#1e3a8a', '#0f172a')];

  document.getElementById('detailGameBadge').textContent = post.game;
  document.getElementById('detailCodeBadge').textContent = `#${post.id}`;
  document.getElementById('detailDate').textContent = formatRelativeDate(post.createdAt);
  document.getElementById('detailViews').textContent = `${post.views}x dilihat`;
  document.getElementById('detailTitle').textContent = post.title;
  document.getElementById('detailPrice').textContent = formatRupiah(post.price);
  document.getElementById('detailMobilePrice').textContent = formatRupiah(post.price);

  const oldPriceEl = document.getElementById('detailOldPrice');
  if (post.oldPrice && post.oldPrice > post.price) {
    oldPriceEl.textContent = formatRupiah(post.oldPrice);
    oldPriceEl.classList.remove('hidden');
  } else {
    oldPriceEl.classList.add('hidden');
  }

  document.getElementById('detailStatusOverlay').innerHTML = isReady
    ? '<span class="px-3 py-1 rounded-lg bg-emerald-500 text-[#052e16] text-xs font-black uppercase shadow">STOK READY</span>'
    : '<span class="px-3 py-1 rounded-lg bg-rose-600 text-white text-xs font-black uppercase shadow">SUDAH TERJUAL</span>';

  document.getElementById('detailMainImg').src = images[0];
  document.getElementById('detailThumbs').innerHTML = images.map((src, idx) => `
    <button onclick="document.getElementById('detailMainImg').src='${src}'" class="aspect-video rounded-lg overflow-hidden border-2 ${idx === 0 ? 'border-cyan-400' : 'border-white/10'} hover:border-cyan-400">
      <img src="${src}" alt="Thumb ${idx + 1}" class="w-full h-full object-cover" />
    </button>
  `).join('');

  document.getElementById('detailSpecsList').innerHTML = (post.specs || []).map((s) => `
    <span class="text-xs font-semibold px-2.5 py-1 rounded-lg bg-[#222731] text-cyan-200 border border-white/10">${escapeHtml(s)}</span>
  `).join('');

  document.getElementById('detailDesc').textContent = post.desc;

  renderDetailComments(postId);
  setCommentFeedback('Memuat komentar...');
  void loadPostComments(postId);
  document.getElementById('detailModal').classList.remove('hidden');
  document.body.style.overflow = 'hidden';
  if (window.lucide) lucide.createIcons();
}

function buildOrderWhatsappUrl(post, orderId = '', useQris = false) {
  const waMsg = encodeURIComponent(
    `Halo Admin *${state.settings.storeName}*! Saya tertarik order akun berikut:\n\n` +
    `• *Kode Akun:* ${post.id}\n` +
    `• *Game:* ${post.game}\n` +
    `• *Judul:* ${post.title}\n` +
    `• *Harga:* ${formatRupiah(post.price)}\n` +
    (orderId ? `• *Referensi order:* ${orderId}\n` : '') +
    (useQris ? '• *Metode:* QRIS\n' : '') + '\n' +
    `Apakah stok ini masih tersedia?`
  );
  return `https://wa.me/${state.settings.whatsapp.replace(/[^0-9]/g, '')}?text=${waMsg}`;
}

function openOrderForm() {
  const post = state.posts.find((item) => item.id === state.activeDetailId);
  if (!post || post.status !== 'READY') {
    showToast('Stok ini sudah tidak tersedia.');
    return;
  }
  document.getElementById('customerOrderForm').reset();
  document.getElementById('customerOrderForm').classList.remove('hidden');
  document.getElementById('orderFeedback').textContent = '';
  document.getElementById('orderQrisPanel').classList.add('hidden');
  document.getElementById('orderHistoryButton').classList.add('hidden');
  document.getElementById('orderCopyTracking').classList.add('hidden');
  document.getElementById('orderPaymentNotice').classList.toggle('hidden', !hasActiveQris(qrisPayment));
  const link = document.getElementById('orderWhatsappLink');
  link.href = buildOrderWhatsappUrl(post);
  link.classList.remove('hidden');
  document.getElementById('orderPostSummary').textContent = `${post.title} · ${formatRupiah(post.price)}`;
  if (!state.isFirebaseLive || state.settings.ordersEnabled !== true || state.settings.securityVersion !== 2) {
    document.getElementById('customerOrderForm').classList.add('hidden');
    document.getElementById('orderFeedback').textContent = 'Pengajuan online belum diaktifkan. Hubungi admin lewat WhatsApp.';
  }
  document.getElementById('orderModal').classList.remove('hidden');
  document.getElementById('orderName').focus();
}

function closeOrderForm() {
  document.getElementById('orderModal').classList.add('hidden');
}

async function submitCustomerOrder(event) {
  event.preventDefault();
  const post = state.posts.find((item) => item.id === state.activeDetailId);
  const feedback = document.getElementById('orderFeedback');
  const button = document.getElementById('submitOrderBtn');
  const customerName = document.getElementById('orderName').value.trim();
  const whatsapp = document.getElementById('orderWhatsapp').value.replace(/[^0-9]/g, '');
  if (!post || post.status !== 'READY') {
    feedback.textContent = 'Stok sudah tidak tersedia.';
    return;
  }
  if (!customerName || !/^62[0-9]{8,13}$/.test(whatsapp)) {
    feedback.textContent = 'Isi nama dan nomor WhatsApp dengan awalan 62.';
    return;
  }
  if (!state.isFirebaseLive || !fbDb || state.settings.ordersEnabled !== true || state.settings.securityVersion !== 2) {
    feedback.textContent = 'Pengajuan online belum tersedia. Hubungi admin lewat WhatsApp.';
    return;
  }
  button.disabled = true;
  feedback.textContent = 'Mengirim pengajuan...';
  const selectedQris = hasActiveQris(qrisPayment) ? qrisPayment : null;
  try {
    const orderRef = await createTrackedOrder({
      postId: post.id, postTitle: post.title, game: post.game, price: post.price,
      customerName, whatsapp, status: 'new',
      ...(selectedQris ? { paymentMethod: 'qris' } : {}),
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });
    document.getElementById('customerOrderForm').classList.add('hidden');
    feedback.textContent = 'Pengajuan berhasil dikirim. Kamu bisa lanjut menghubungi admin lewat WhatsApp.';
    const whatsappLink = document.getElementById('orderWhatsappLink');
    whatsappLink.href = buildOrderWhatsappUrl(post, orderRef?.id || '', !!selectedQris);
    rememberOrderToken(orderRef.token);
    document.getElementById('orderHistoryButton').classList.remove('hidden');
    const copyTracking = document.getElementById('orderCopyTracking');
    copyTracking.dataset.token = orderRef.token;
    copyTracking.classList.remove('hidden');
    if (selectedQris) showOrderQris(selectedQris, post.price);
  } catch (error) {
    console.error('Order submission failed:', error);
    feedback.textContent = 'Pengajuan belum terkirim. Coba lagi atau hubungi admin lewat WhatsApp.';
  } finally {
    button.disabled = false;
  }
}

function closeDetailModal() {
  document.getElementById('detailModal').classList.add('hidden');
  document.body.style.overflow = '';
  state.activeDetailId = null;
  renderAllCatalogViews();
}

function renderDetailComments(postId) {
  const list = state.comments[postId] || [];
  document.getElementById('detailCommentCount').textContent = list.length;
  const container = document.getElementById('detailCommentsList');

  if (list.length === 0) {
    container.innerHTML = '<p class="text-xs text-slate-500 italic">Belum ada komentar. Jadilah yang pertama bertanya tentang akun ini!</p>';
    return;
  }

  container.innerHTML = list.map((c) => `
    <div class="bg-[#1C212C] border border-white/5 rounded-lg p-3 space-y-1">
      <div class="flex items-center justify-between text-[11px]">
        <span class="font-bold text-cyan-300">${escapeHtml(c.author)}</span>
        <span class="text-slate-500">${escapeHtml(c.time)}</span>
      </div>
      <p class="text-xs text-slate-200">${escapeHtml(c.text)}</p>
    </div>
  `).join('');
}

async function submitPostComment(e) {
  e.preventDefault();
  if (!state.activeDetailId) return;

  const postId = state.activeDetailId;
  const author = document.getElementById('commentAuthorInput').value.trim();
  const text = document.getElementById('commentTextInput').value.trim();
  if (!author || !text) return;
  const button = e.currentTarget.querySelector('button[type="submit"]');
  if (button.disabled) return;
  button.disabled = true;
  setCommentFeedback('Mengirim komentar...');
  try {
    const client = getCommentsClient();
    if (!client) throw new Error('Supabase belum dikonfigurasi');
    const { error } = await client.from('customer_comments').insert({
      post_id: postId,
      author,
      body: text
    });
    if (error) throw error;
    if (state.activeDetailId === postId) {
      document.getElementById('commentTextInput').value = '';
    }
    const loaded = await loadPostComments(postId);
    if (state.activeDetailId === postId) {
      showToast('Komentar berhasil dikirim!');
      if (!loaded) setCommentFeedback('Komentar terkirim, tetapi daftar gagal dimuat. Buka kembali detail akun.', true);
      else setCommentFeedback('Komentar berhasil disimpan ke Supabase.');
    }
  } catch (error) {
    console.error('Gagal mengirim komentar Supabase:', error);
    if (state.activeDetailId === postId) setCommentFeedback(describeCommentError(error), true);
  } finally {
    button.disabled = false;
  }
}

function copyPostLink() {
  const post = state.posts.find((p) => p.id === state.activeDetailId);
  if (!post) return;
  const text = `${post.title} (${post.game}) - ${formatRupiah(post.price)} | Cek di Fazz Gaming Store`;
  navigator.clipboard?.writeText(text);
  showToast('Info akun berhasil disalin!');
}

// ==========================================================================
// WISHLIST DRAWER
// ==========================================================================
function toggleWishlist(postId) {
  const idx = state.wishlist.indexOf(postId);
  if (idx >= 0) {
    state.wishlist.splice(idx, 1);
    showToast('Dihapus dari Wishlist');
  } else {
    state.wishlist.push(postId);
    showToast('Disimpan ke Wishlist!');
  }
  localStorage.setItem(STORAGE_KEYS.WISHLIST, JSON.stringify(state.wishlist));
  updateWishlistBadges();
  renderAllCatalogViews();
}

function toggleDetailWishlist() {
  if (state.activeDetailId) {
    toggleWishlist(state.activeDetailId);
  }
}

function updateWishlistBadges() {
  const count = state.wishlist.length;
  const navBadge = document.getElementById('navWishlistCount');
  const mobBadge = document.getElementById('mobileWishlistBadge');
  if (navBadge) navBadge.textContent = count;
  if (mobBadge) {
    mobBadge.textContent = count;
    mobBadge.classList.toggle('hidden', count === 0);
  }
}

function openWishlistDrawer() {
  const container = document.getElementById('wishlistItemsContainer');
  const savedPosts = state.posts.filter((p) => state.wishlist.includes(p.id));

  if (savedPosts.length === 0) {
    container.innerHTML = `
      <div class="text-center py-12 space-y-2">
        <p class="text-sm font-bold text-slate-300">Wishlist Masih Kosong</p>
        <p class="text-xs text-slate-500">Klik ikon hati pada kartu akun untuk menyimpannya di sini.</p>
      </div>
    `;
  } else {
    container.innerHTML = savedPosts.map((p) => `
      <div class="bg-[#222731] border border-white/10 rounded-xl p-3 flex items-center gap-3">
        <img src="${(p.images && p.images[0]) || ''}" alt="" class="w-16 h-12 rounded-lg object-cover shrink-0" />
        <div class="flex-1 min-w-0">
          <h4 onclick="closeWishlistDrawer(); openDetailModal('${p.id}')" class="text-xs font-bold text-white truncate cursor-pointer hover:text-cyan-300">${escapeHtml(p.title)}</h4>
          <div class="text-xs font-black text-cyan-400 mt-0.5">${formatRupiah(p.price)}</div>
        </div>
        <button onclick="toggleWishlist('${p.id}'); openWishlistDrawer();" class="text-slate-400 hover:text-rose-400 p-1.5" title="Hapus">
          <i data-lucide="trash-2" class="w-4 h-4"></i>
        </button>
      </div>
    `).join('');
  }

  document.getElementById('wishlistDrawer').classList.remove('hidden');
  if (window.lucide) lucide.createIcons();
}

function closeWishlistDrawer() {
  document.getElementById('wishlistDrawer').classList.add('hidden');
}

// ==========================================================================
// ADMIN AUTHENTICATION & DASHBOARD CRUD
// ==========================================================================
function updateAdminNavUI() {
  const btnText = document.getElementById('adminActionBtnText');
  const mobLabel = document.getElementById('mobileAdminLabel');
  const emailLabel = document.getElementById('adminUserEmailLabel');

  if (state.currentUser) {
    if (btnText) btnText.textContent = 'DASHBOARD ADMIN';
    if (mobLabel) mobLabel.textContent = 'Dashboard';
    if (emailLabel) emailLabel.textContent = state.currentUser.email || 'Admin';
  } else {
    if (btnText) btnText.textContent = 'ADMIN LOGIN';
    if (mobLabel) mobLabel.textContent = 'Admin';
  }
}

function handleAdminNavClick() {
  if (state.currentUser) {
    openAdminModal();
  } else {
    openLoginModal();
  }
}

function openLoginModal() {
  const error = document.getElementById('loginErrorMsg');
  error.textContent = adminAuthMessage;
  error.classList.toggle('hidden', !adminAuthMessage);
  document.getElementById('loginModal').classList.remove('hidden');
  if (window.lucide) lucide.createIcons();
}

function closeLoginModal() {
  document.getElementById('loginModal').classList.add('hidden');
}

async function handleAdminLoginSubmit(e) {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;
  const errEl = document.getElementById('loginErrorMsg');
  errEl.classList.add('hidden');
  adminAuthMessage = '';

  if (state.isFirebaseLive && fbAuth) {
    try {
      const cred = await fbAuth.signInWithEmailAndPassword(email, password);
      if (!await verifyAdminAccess(cred.user)) {
        adminAuthMessage = 'Akun ini tidak memiliki akses admin.';
        await fbAuth.signOut();
        throw new Error(adminAuthMessage);
      }
      state.currentUser = { email: cred.user.email, uid: cred.user.uid };
      updateAdminNavUI();
      closeLoginModal();
      openAdminModal();
      showToast('Login Firebase berhasil!');
    } catch (err) {
      errEl.textContent = 'Login gagal: ' + (err.message || 'Periksa email & password.');
      errEl.classList.remove('hidden');
    }
  } else {
    errEl.textContent = 'Firebase belum terhubung. Demo tersedia hanya di server lokal.';
    errEl.classList.remove('hidden');
  }
}

function instantDemoLogin() {
  if (!isLocalDemoHost() || state.isFirebaseLive) return;
  state.currentUser = { email: 'Demo Lokal', uid: 'local-admin' };
  localStorage.setItem(STORAGE_KEYS.DEMO_USER, JSON.stringify(state.currentUser));
  updateAdminNavUI();
  closeLoginModal();
  openAdminModal();
  showToast('Berhasil masuk ke Dashboard Admin!');
}

async function adminLogout() {
  adminAuthMessage = '';
  if (state.isFirebaseLive && fbAuth) {
    await fbAuth.signOut();
  }
  state.currentUser = null;
  localStorage.removeItem(STORAGE_KEYS.DEMO_USER);
  updateAdminNavUI();
  closeAdminModal();
  if (document.documentElement.classList.contains('admin-page')) openLoginModal();
  showToast('Berhasil keluar dari akun Admin.');
}

function exitAdminPage() {
  window.location.assign('/');
}

function openAdminModal() {
  if (!state.currentUser) {
    openLoginModal();
    return;
  }
  document.getElementById('adminTabStockCount').textContent = state.posts.length;
  document.getElementById('settingWaInput').value = state.settings.whatsapp;
  document.getElementById('settingNameInput').value = state.settings.storeName;
  document.getElementById('settingStatusInput').value = state.settings.statusText;

  renderAdminPostsList();
  document.getElementById('adminModal').classList.remove('hidden');
  if (!document.documentElement.classList.contains('admin-page')) document.body.style.overflow = 'hidden';
  switchAdminTab('manage');
  if (window.lucide) lucide.createIcons();
}

function closeAdminModal() {
  stopAdminOrders();
  if (typeof stopAdminStats === 'function') stopAdminStats();
  document.getElementById('adminModal').classList.add('hidden');
  document.body.style.overflow = '';
}

function switchAdminTab(tab) {
  const tabs = ['create', 'manage', 'comments', 'orders', 'settings', 'stats', 'reviews'];
  if (!tabs.includes(tab)) return;
  if (tab !== 'orders') stopAdminOrders();
  if (tab !== 'stats' && typeof stopAdminStats === 'function') stopAdminStats();
  document.querySelectorAll('.admin-tab-btn').forEach((btn) => {
    const active = btn.dataset.adminTab === tab;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });

  tabs.forEach((name) => {
    const id = 'adminTab' + name.charAt(0).toUpperCase() + name.slice(1);
    document.getElementById(id).classList.toggle('hidden', tab !== name);
  });

  if (tab === 'manage') renderAdminPostsList();
  if (tab === 'comments') void loadAdminComments();
  if (tab === 'orders') void loadAdminOrders();
  if (tab === 'settings') renderQrisSettings();
  if (tab === 'stats') startAdminStats();
  if (tab === 'reviews') void loadAdminReviews();
}

async function loadAdminComments() {
  const container = document.getElementById('adminCommentsList');
  container.textContent = 'Memuat komentar...';
  try {
    const client = getCommentsClient();
    if (!client || !state.currentUser) throw new Error('Koneksi tidak tersedia');
    const { data, error } = await client.from('customer_comments')
      .select('id, post_id, author, body, created_at')
      .order('created_at', { ascending: false }).limit(100);
    if (error) throw error;
    if (!data?.length) {
      container.textContent = 'Belum ada komentar customer.';
      return;
    }
    container.innerHTML = data.map((comment) => {
      const post = state.posts.find((item) => item.id === comment.post_id);
      return `<article class="admin-record">
        <div class="admin-record-meta">${escapeHtml(comment.author)} · ${escapeHtml(formatRelativeDate(Date.parse(comment.created_at)))}</div>
        <strong>${escapeHtml(post?.title || comment.post_id)}</strong>
        <p>${escapeHtml(comment.body)}</p>
      </article>`;
    }).join('');
  } catch (error) {
    console.error('Admin comments unavailable:', error);
    container.textContent = 'Komentar gagal dimuat. Periksa koneksi Supabase lalu muat ulang.';
  }
}

const ORDER_STATUS_LABELS = {
  new: 'Baru', processing: 'Diproses', completed: 'Selesai', cancelled: 'Dibatalkan'
};

const ORDER_TRANSITIONS = {
  new: ['processing', 'cancelled'], processing: ['completed', 'cancelled'], completed: [], cancelled: []
};
let adminOrdersUnsubscribe = null;

function stopAdminOrders() {
  if (adminOrdersUnsubscribe) adminOrdersUnsubscribe();
  adminOrdersUnsubscribe = null;
}

function loadAdminOrders() {
  stopAdminOrders();
  const container = document.getElementById('adminOrdersList');
  container.textContent = 'Memuat order...';
  if (state.settings.ordersEnabled !== true || state.settings.securityVersion !== 2) {
    container.textContent = 'Order online menunggu aktivasi keamanan Firestore.';
    return;
  }
  if (!fbDb || !state.currentUser) {
    container.textContent = 'Login admin diperlukan untuk melihat order.';
    return;
  }
  adminOrdersUnsubscribe = fbDb.collection('orders').orderBy('createdAt', 'desc').limit(100).onSnapshot((snap) => {
    if (snap.empty) {
      container.textContent = 'Belum ada pengajuan order.';
      return;
    }
    container.innerHTML = snap.docs.map((doc) => {
      const order = doc.data();
      const date = order.createdAt?.toDate ? order.createdAt.toDate().toLocaleString('id-ID') : 'Baru saja';
      const choices = [order.status, ...(ORDER_TRANSITIONS[order.status] || [])];
      const phone = String(order.whatsapp || '').replace(/[^0-9]/g, '');
      return `<article class="admin-record">
        <div class="admin-record-meta">${escapeHtml(date)} · ${escapeHtml(order.postId)}</div>
        <strong>${escapeHtml(order.postTitle)}</strong>
        <p>${escapeHtml(order.customerName)} · ${escapeHtml(order.whatsapp)} · ${formatRupiah(order.price)}</p>
        <p>Metode pembayaran · ${order.paymentMethod === 'qris' ? 'QRIS' : 'Belum ditentukan'}</p>
        ${/^62[0-9]{8,13}$/.test(phone) ? `<a class="admin-secondary" href="https://wa.me/${phone}" target="_blank" rel="noopener noreferrer">Hubungi WhatsApp</a>` : ''}
        <label class="admin-order-status">Status
          <select data-order-id="${escapeHtml(doc.id)}" onchange="updateAdminOrderStatus(this.dataset.orderId, this.value)">
            ${choices.map((key) =>
              `<option value="${key}" ${order.status === key ? 'selected' : ''}>${ORDER_STATUS_LABELS[key] || 'Status tidak dikenal'}</option>`).join('')}
          </select>
        </label>
      </article>`;
    }).join('');
  }, (error) => {
    console.error('Admin orders unavailable:', error);
    container.textContent = 'Order gagal dimuat. Periksa izin Firestore dan pengaturan admin.';
  });
}

async function updateAdminOrderStatus(orderId, status) {
  if (!fbDb || !state.currentUser || !Object.hasOwn(ORDER_STATUS_LABELS, status)) return;
  if (status === 'completed' && !confirm('Pastikan pembayaran dan serah terima sudah selesai. Stok akan ditandai terjual. Lanjutkan?')) {
    loadAdminOrders();
    return;
  }
  if (status === 'cancelled' && !confirm('Batalkan order ini?')) {
    loadAdminOrders();
    return;
  }
  try {
    await fbDb.runTransaction(async (tx) => {
      const orderRef = fbDb.collection('orders').doc(orderId);
      const snapshot = await tx.get(orderRef);
      if (!snapshot.exists) throw new Error('Order tidak ditemukan.');
      const order = snapshot.data();
      if (!ORDER_TRANSITIONS[order.status]?.includes(status)) throw new Error('Perubahan status tidak diizinkan.');
      let accountRef;
      if (status === 'completed') {
        accountRef = fbDb.collection('accounts').doc(order.postId);
        const account = await tx.get(accountRef);
        if (!account.exists || account.data().status !== 'READY') {
          throw new Error('Stok sudah terjual atau tidak ditemukan.');
        }
      }
      const timestamp = firebase.firestore.FieldValue.serverTimestamp();
      tx.update(orderRef, { status, updatedAt: timestamp });
      if (order.trackingToken) {
        tx.update(fbDb.collection('order_tracking').doc(order.trackingToken), { status, updatedAt: timestamp });
      }
      if (status === 'completed') {
        tx.update(accountRef, { status: 'SOLD' });
        tx.set(fbDb.collection('public_activity').doc(orderId), {
          postId: order.postId, postTitle: order.postTitle, game: order.game,
          kind: 'completed', createdAt: timestamp
        });
      }
    });
    showToast('Status order diperbarui.');
  } catch (error) {
    console.error('Order update failed:', error);
    showToast(error.message || 'Status order gagal diperbarui.');
    loadAdminOrders();
  }
}

// Image Upload & Client-Side Compression
function handleImageFilesUpload(event) {
  const files = Array.from(event.target.files || []).slice(0, 4);
  if (!files.length) return;

  state.uploadedImagesBuffer = [];
  const previewGrid = document.getElementById('uploadPreviewGrid');
  previewGrid.innerHTML = '<div class="col-span-4 text-xs text-cyan-400">Mengompres gambar...</div>';

  Promise.all(files.map((file) => compressImageToDataUrl(file, 960, 0.78))).then((dataUrls) => {
    state.uploadedImagesBuffer = dataUrls;
    previewGrid.innerHTML = dataUrls.map((url) => `
      <div class="aspect-video rounded-lg overflow-hidden border border-white/15 bg-black">
        <img src="${url}" alt="Preview" class="w-full h-full object-cover" />
      </div>
    `).join('');
  });
}

function compressImageToDataUrl(file, maxWidth, quality) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const scale = Math.min(1, maxWidth / img.width);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

async function saveAccountPost(e) {
  e.preventDefault();
  if (!state.currentUser) return;

  const editId = document.getElementById('editPostId').value;
  const title = document.getElementById('postTitleInput').value.trim();
  const game = document.getElementById('postGameInput').value;
  const platform = document.getElementById('postPlatformInput').value;
  const status = document.getElementById('postStatusInput').value;
  const price = Number(document.getElementById('postPriceInput').value) || 0;
  const oldPrice = Number(document.getElementById('postOldPriceInput').value) || 0;
  const specs = document.getElementById('postSpecsInput').value
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const isSultan = document.getElementById('postSultanInput').checked;
  const desc = document.getElementById('postDescInput').value.trim();

  const existing = editId ? state.posts.find((p) => p.id === editId) : null;
  const images =
    state.uploadedImagesBuffer.length > 0
      ? state.uploadedImagesBuffer
      : existing && existing.images
        ? existing.images
        : [makeAccountThumbSvg(game, specs.slice(0, 2).join(' • '), '#1d4ed8', '#312e81')];

  const postPayload = {
    id: editId || `FZZ-${Math.floor(100 + Math.random() * 900)}`,
    title,
    game,
    platform,
    status,
    price,
    oldPrice,
    specs,
    isSultan,
    desc,
    images,
    views: existing ? existing.views || 0 : 1,
    createdAt: existing ? existing.createdAt : Date.now()
  };

  if (state.isFirebaseLive && fbDb) {
    await fbDb.collection('accounts').doc(postPayload.id).set(postPayload);
  } else {
    if (editId) {
      const idx = state.posts.findIndex((p) => p.id === editId);
      if (idx >= 0) state.posts[idx] = postPayload;
    } else {
      state.posts.unshift(postPayload);
    }
    persistLocalPosts();
  }

  resetPostForm();
  document.getElementById('adminTabStockCount').textContent = state.posts.length;
  renderAllCatalogViews();
  switchAdminTab('manage');
  showToast(editId ? 'Postingan akun diperbarui!' : 'Akun baru berhasil dipublikasikan!');
}

function resetPostForm() {
  document.getElementById('postEditorForm').reset();
  document.getElementById('editPostId').value = '';
  document.getElementById('adminFormTabTitle').textContent = 'Posting Akun Baru';
  document.getElementById('savePostBtnText').textContent = 'Publikasikan Postingan';
  document.getElementById('uploadPreviewGrid').innerHTML = '';
  state.uploadedImagesBuffer = [];
}

function editAccountPost(postId) {
  const post = state.posts.find((p) => p.id === postId);
  if (!post) return;

  document.getElementById('editPostId').value = post.id;
  document.getElementById('postTitleInput').value = post.title;
  document.getElementById('postGameInput').value = post.game;
  document.getElementById('postPlatformInput').value = post.platform || 'Mobile Game';
  document.getElementById('postStatusInput').value = post.status;
  document.getElementById('postPriceInput').value = post.price;
  document.getElementById('postOldPriceInput').value = post.oldPrice || '';
  document.getElementById('postSpecsInput').value = (post.specs || []).join(', ');
  document.getElementById('postSultanInput').checked = !!post.isSultan;
  document.getElementById('postDescInput').value = post.desc;

  document.getElementById('adminFormTabTitle').textContent = `Edit Akun #${post.id}`;
  document.getElementById('savePostBtnText').textContent = 'Simpan Perubahan';

  const previewGrid = document.getElementById('uploadPreviewGrid');
  previewGrid.innerHTML = (post.images || []).map((url) => `
    <div class="aspect-video rounded-lg overflow-hidden border border-white/15 bg-black">
      <img src="${url}" alt="Preview" class="w-full h-full object-cover" />
    </div>
  `).join('');

  switchAdminTab('create');
}

async function togglePostStatusQuick(postId) {
  const post = state.posts.find((p) => p.id === postId);
  if (!post) return;
  const nextStatus = post.status === 'READY' ? 'SOLD' : 'READY';

  if (state.isFirebaseLive && fbDb) {
    await fbDb.collection('accounts').doc(postId).update({ status: nextStatus });
  } else {
    post.status = nextStatus;
    persistLocalPosts();
  }

  renderAdminPostsList();
  renderAllCatalogViews();
  showToast(`Status #${postId} diubah menjadi ${nextStatus === 'READY' ? 'READY' : 'TERJUAL'}`);
}

async function deleteAccountPost(postId) {
  if (!confirm(`Hapus postingan akun #${postId} secara permanen?`)) return;

  if (state.isFirebaseLive && fbDb) {
    await fbDb.collection('accounts').doc(postId).delete();
  } else {
    state.posts = state.posts.filter((p) => p.id !== postId);
    persistLocalPosts();
  }

  document.getElementById('adminTabStockCount').textContent = state.posts.length;
  renderAdminPostsList();
  renderAllCatalogViews();
  showToast('Postingan berhasil dihapus.');
}

function renderAdminPostsList() {
  const container = document.getElementById('adminPostsList');
  if (!container) return;
  const count = document.getElementById('adminTabStockCount');
  if (count) count.textContent = state.posts.length;
  renderLocalPostRecovery();

  if (!state.posts.length && catalogLoadState === 'loading') {
    container.textContent = 'Memuat postingan dari Firestore...';
    return;
  }
  if (catalogLoadState === 'error') {
    container.textContent = 'Postingan gagal dimuat. Periksa koneksi dan izin Firestore.';
    return;
  }

  const q = (document.getElementById('adminManageSearch')?.value || '').trim().toLowerCase();
  const list = q
    ? state.posts.filter((p) => p.title.toLowerCase().includes(q) || p.game.toLowerCase().includes(q) || p.id.toLowerCase().includes(q))
    : state.posts;

  if (list.length === 0) {
    const message = q ? 'Tidak ada postingan yang cocok dengan pencarian.' :
      (catalogLoadState === 'ready'
        ? 'Firestore belum memiliki postingan. Jika data lama ada di browser lain, buka admin dari browser tersebut untuk memulihkannya.'
        : 'Belum ada postingan akun.');
    container.innerHTML = `<p class="text-xs text-slate-400 text-center py-8">${message}</p>`;
    return;
  }

  container.innerHTML = list.map((p) => {
    const isReady = p.status === 'READY';
    return `
      <div class="bg-[#222731] border border-white/10 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="flex items-center gap-3 min-w-0">
          <img src="${(p.images && p.images[0]) || ''}" alt="" class="w-16 h-12 rounded-lg object-cover shrink-0 bg-black" />
          <div class="min-w-0">
            <div class="flex items-center gap-2 text-[11px]">
              <span class="font-mono text-slate-400">${escapeHtml(p.id)}</span>
              <span class="font-bold text-blue-400">${escapeHtml(p.game)}</span>
            </div>
            <h4 class="text-xs sm:text-sm font-bold text-white truncate">${escapeHtml(p.title)}</h4>
            <div class="text-xs font-extrabold text-cyan-400">${formatRupiah(p.price)}</div>
          </div>
        </div>

        <div class="flex items-center gap-2 shrink-0 justify-end">
          <button
            onclick="togglePostStatusQuick('${p.id}')"
            class="px-3 py-1.5 rounded-lg text-[11px] font-black uppercase transition-colors ${isReady
        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30'
        : 'bg-rose-500/20 text-rose-300 border border-rose-500/40 hover:bg-rose-500/30'
      }"
          >
            ${isReady ? 'READY' : 'TERJUAL'}
          </button>
          <button onclick="editAccountPost('${p.id}')" class="px-3 py-1.5 rounded-lg bg-[#1D6CE0]/20 hover:bg-[#1D6CE0]/35 text-blue-300 text-xs font-bold">
            Edit
          </button>
          <button onclick="deleteAccountPost('${p.id}')" class="px-3 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 text-xs font-bold">
            Hapus
          </button>
        </div>
      </div>
    `;
  }).join('');
}

function getLocalRecoveryCandidates() {
  const existing = new Set(state.posts.map((post) => post.id));
  const seen = new Set();
  return localPostBackup.filter((post) => {
    if (!post || typeof post.id !== 'string' || !/^[A-Za-z0-9_-]{1,100}$/.test(post.id) ||
        typeof post.title !== 'string' || !post.title.trim() ||
        typeof post.game !== 'string' || !post.game.trim() ||
        !['READY', 'SOLD'].includes(post.status) ||
        !Number.isFinite(Number(post.price)) || Number(post.price) <= 0 ||
        existing.has(post.id) || seen.has(post.id) || importedRecoveryIds.has(post.id)) return false;
    seen.add(post.id);
    return true;
  });
}

function renderLocalPostRecovery() {
  const section = document.getElementById('adminLocalRecovery');
  const list = document.getElementById('adminRecoveryList');
  if (!section || !list) return;
  const candidates = getLocalRecoveryCandidates();
  const visible = state.isFirebaseLive && !!state.currentUser && candidates.length > 0;
  section.classList.toggle('hidden', !visible);
  if (!visible) return;
  list.innerHTML = candidates.map((post) => {
    const sample = DEFAULT_SAMPLE_POSTS.some((item) => item.id === post.id && item.title === post.title);
    return `<label class="admin-recovery-item">
      <input type="checkbox" value="${escapeHtml(post.id)}" ${selectedRecoveryIds.has(post.id) ? 'checked' : ''}
        onchange="selectRecoveryPost(this.value, this.checked)" />
      <span>${escapeHtml(post.title)} <small>${escapeHtml(post.id)} · ${formatRupiah(post.price)}${sample ? ' · Data contoh' : ''}</small></span>
    </label>`;
  }).join('');
  document.getElementById('importLocalPostsBtn').disabled = catalogLoadState !== 'ready';
}

function selectRecoveryPost(id, checked) {
  if (checked) selectedRecoveryIds.add(id);
  else selectedRecoveryIds.delete(id);
}

function makeRecoveredPost(post) {
  const images = Array.isArray(post.images) ? post.images.filter((src) =>
    typeof src === 'string' && !/[\s"'<>]/.test(src) &&
    (/^https:\/\//i.test(src) || /^data:image\/(jpeg|png|webp);base64,/i.test(src))
  ).slice(0, 4) : [];
  return {
    id: post.id, title: post.title.trim(), game: post.game.trim(),
    platform: typeof post.platform === 'string' ? post.platform : 'Mobile Game',
    status: post.status, price: Number(post.price), oldPrice: Number(post.oldPrice) || 0,
    specs: Array.isArray(post.specs) ? post.specs.filter((value) => typeof value === 'string') : [],
    isSultan: !!post.isSultan, desc: typeof post.desc === 'string' ? post.desc : '',
    images, views: Number(post.views) || 0, createdAt: postTimestamp(post.createdAt) || Date.now()
  };
}

async function importLocalPosts() {
  const feedback = document.getElementById('adminRecoveryFeedback');
  const button = document.getElementById('importLocalPostsBtn');
  if (!state.currentUser || !fbDb || catalogLoadState !== 'ready') return;
  const posts = getLocalRecoveryCandidates().filter((post) => selectedRecoveryIds.has(post.id));
  if (!posts.length) {
    feedback.textContent = 'Pilih postingan yang ingin diimpor terlebih dahulu.';
    return;
  }
  button.disabled = true;
  let imported = 0;
  let skipped = 0;
  let failed = 0;
  for (const post of posts) {
    try {
      const ref = fbDb.collection('accounts').doc(post.id);
      const created = await fbDb.runTransaction(async (transaction) => {
        const snapshot = await transaction.get(ref);
        if (snapshot.exists) return false;
        transaction.set(ref, makeRecoveredPost(post));
        return true;
      });
      if (created) imported++;
      else skipped++;
      importedRecoveryIds.add(post.id);
      selectedRecoveryIds.delete(post.id);
    } catch (error) {
      console.error('Post recovery failed:', error);
      failed++;
    }
  }
  renderLocalPostRecovery();
  button.disabled = false;
  feedback.textContent = `Terimpor ${imported}, sudah ada ${skipped}, gagal ${failed}. Data browser tetap disimpan.`;
  showToast(`Impor selesai: ${imported} postingan.`);
}

async function saveStoreSettings(e) {
  e.preventDefault();
  state.settings.whatsapp = document.getElementById('settingWaInput').value.trim();
  state.settings.storeName = document.getElementById('settingNameInput').value.trim();
  state.settings.statusText = document.getElementById('settingStatusInput').value;

  if (state.isFirebaseLive && fbDb) {
    await fbDb.collection('settings').doc('store').set(state.settings, { merge: true });
  } else {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(state.settings));
  }

  applyStoreSettingsToUI();
  showToast('Pengaturan toko berhasil disimpan!');
}

function persistLocalPosts() {
  if (state.isFirebaseLive) return;
  try {
    localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(state.posts));
  } catch (err) {
    console.warn('LocalStorage quota warning:', err);
  }
}

// ==========================================================================
// HELPERS
// ==========================================================================
function formatRupiah(num) {
  return 'Rp ' + Number(num || 0).toLocaleString('id-ID');
}

function postTimestamp(value) {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  if (value && typeof value.toMillis === 'function') return value.toMillis();
  if (value && typeof value.seconds === 'number') return value.seconds * 1000;
  if (typeof value === 'string' && value.trim()) {
    const numeric = Number(value);
    return Number.isFinite(numeric) ? numeric : (Date.parse(value) || 0);
  }
  return 0;
}

function formatRelativeDate(ts) {
  const timestamp = postTimestamp(ts);
  if (!timestamp) return 'Tanggal belum tersedia';
  const diffMin = Math.floor((Date.now() - timestamp) / 60000);
  if (diffMin < 1) return 'Baru saja';
  if (diffMin < 60) return `${diffMin} menit lalu`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} jam lalu`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay} hari lalu`;
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function scrollToSection(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth' });
}

let toastTimer = null;
function showToast(msg) {
  const box = document.getElementById('toastBox');
  const msgEl = document.getElementById('toastMessage');
  if (!box || !msgEl) return;

  msgEl.textContent = msg;
  box.classList.remove('opacity-0', 'translate-y-3');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    box.classList.add('opacity-0', 'translate-y-3');
  }, 2800);
}
// ==========================================================================
// LIVE PURCHASE TICKER ENGINE
// ==========================================================================
const TICKER_CITIES = [
  'Jakarta', 'Bandung', 'Surabaya', 'Medan', 'Makassar',
  'Tangerang', 'Bekasi', 'Semarang', 'Yogyakarta', 'Denpasar'
];

const TICKER_ACTIONS = [
  { badge: 'BARU SAJA TERJUAL', verb: 'Dibeli buyer dari', color: 'text-emerald-400' },
  { badge: 'TRANSAKSI SUKSES', verb: 'Serah terima akun ke', color: 'text-cyan-400' },
  { badge: 'DIMINATI PEMBELI', verb: 'Disimpan ke wishlist oleh user', color: 'text-amber-400' },
  { badge: 'SEDANG DICEK', verb: 'Sedang ditanyakan via WA dari', color: 'text-blue-400' }
];

let tickerCurrentPostId = null;
let tickerDismissed = false;
let tickerLoopTimer = null;
let publicActivity = [];
let tickerSequence = 0;

function initLivePurchaseTicker() {
  if (document.documentElement.classList.contains('admin-page')) return;
  tickerLoopTimer = setTimeout(() => {
    if (!tickerDismissed) triggerNextTicker();
  }, 3500);
}

function triggerNextTicker() {
  if (tickerDismissed) return;
  if (!state.posts || state.posts.length === 0) {
    tickerLoopTimer = setTimeout(triggerNextTicker, 5000);
    return;
  }

  const card = document.getElementById('liveTickerCard');
  if (!card) return;

  const real = publicActivity.length && tickerSequence % 2 === 0
    ? publicActivity[Math.floor(tickerSequence / 2) % publicActivity.length] : null;
  tickerSequence++;
  const post = real || state.posts[Math.floor(Math.random() * state.posts.length)];

  tickerCurrentPostId = real ? real.postId : post.id;

  const thumbEl = document.getElementById('tickerThumbImg');
  const badgeEl = document.getElementById('tickerBadgeText');
  const mainEl = document.getElementById('tickerMainText');
  const subEl = document.getElementById('tickerSubText');
  const sourceEl = document.getElementById('tickerSourceText');

  if (thumbEl) thumbEl.src = real ? gameArtwork(post.game) : postArtwork(post);
  if (sourceEl) sourceEl.textContent = real ? 'Tercatat' : 'Simulasi';
  if (real) {
    if (badgeEl) { badgeEl.textContent = 'TRANSAKSI SELESAI'; badgeEl.className = 'text-emerald-400'; }
    if (mainEl) mainEl.textContent = `${post.game} · ${post.postTitle}`;
    if (subEl) subEl.textContent = `Selesai ${formatRelativeDate(post.createdAt)}`;
  } else {
    const action = TICKER_ACTIONS[Math.floor(Math.random() * TICKER_ACTIONS.length)];
    const city = TICKER_CITIES[Math.floor(Math.random() * TICKER_CITIES.length)];
    const minsAgo = Math.floor(1 + Math.random() * 14);
    if (badgeEl) { badgeEl.textContent = action.badge; badgeEl.className = action.color; }
    if (mainEl) mainEl.textContent = `${post.game} · ${post.title}`;
    if (subEl) subEl.textContent = `${action.verb} ${city} · ${minsAgo} menit lalu`;
  }

  // Tampilkan notifikasi
  card.classList.remove('ticker-hidden');
  card.classList.add('ticker-visible');

  // Sembunyikan otomatis setelah 5.5 detik, lalu jadwalkan notifikasi berikutnya
  tickerLoopTimer = setTimeout(() => {
    card.classList.remove('ticker-visible');
    card.classList.add('ticker-hidden');

    if (!tickerDismissed) tickerLoopTimer = setTimeout(() => {
      triggerNextTicker();
    }, 6500);
  }, 5500);
}

function openTickerTargetPost() {
  if (tickerCurrentPostId) {
    openDetailModal(tickerCurrentPostId);
  }
}

function dismissLiveTicker(e) {
  if (e) e.stopPropagation();
  tickerDismissed = true;
  if (tickerLoopTimer) clearTimeout(tickerLoopTimer);
  const card = document.getElementById('liveTickerCard');
  if (card) {
    card.classList.remove('ticker-visible');
    card.classList.add('ticker-hidden');
  }
}

// Jalankan otomatis saat DOM siap
document.addEventListener('DOMContentLoaded', initLivePurchaseTicker);
// ==========================================================================
// 3D CARD TILT & NEON SHIMMER ENGINE
// ==========================================================================
const TILT_MAX_ANGLE = 7.5; // derajat kemiringan maksimal
let tiltBound = false;

function refreshTiltCards() {
  const cards = document.querySelectorAll('.game-poster-card, .account-card');
  cards.forEach((card) => {
    card.classList.add('tilt-card');
  });

  if (tiltBound) return;
  tiltBound = true;

  const isDesktopPointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!isDesktopPointer) return;

  document.addEventListener('mousemove', (e) => {
    const card = e.target.closest('.tilt-card');

    document.querySelectorAll('.tilt-card.is-tilting').forEach((activeCard) => {
      if (activeCard !== card) {
        resetTiltCard(activeCard);
      }
    });

    if (!card) return;

    const rect = card.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const relX = (e.clientX - rect.left) / rect.width;
    const relY = (e.clientY - rect.top) / rect.height;

    const clampedX = Math.max(0, Math.min(1, relX));
    const clampedY = Math.max(0, Math.min(1, relY));

    const rotateY = (clampedX - 0.5) * (TILT_MAX_ANGLE * 2);
    const rotateX = (0.5 - clampedY) * (TILT_MAX_ANGLE * 2);

    card.style.setProperty('--tilt-rx', `${rotateX.toFixed(2)}deg`);
    card.style.setProperty('--tilt-ry', `${rotateY.toFixed(2)}deg`);
    card.style.setProperty('--shimmer-x', `${(clampedX * 100).toFixed(1)}%`);
    card.style.setProperty('--shimmer-y', `${(clampedY * 100).toFixed(1)}%`);
    card.style.setProperty('--shimmer-opacity', '1');
    card.classList.add('is-tilting');
  });

  document.addEventListener('mouseleave', () => {
    document.querySelectorAll('.tilt-card.is-tilting').forEach((card) => {
      resetTiltCard(card);
    });
  });
}

function resetTiltCard(card) {
  card.classList.remove('is-tilting');
  card.style.setProperty('--tilt-rx', '0deg');
  card.style.setProperty('--tilt-ry', '0deg');
  card.style.setProperty('--shimmer-opacity', '0');
}

// Sinkronkan setiap kali katalog atau poster game dirender ulang
const _origRenderAllCatalogViews = typeof renderAllCatalogViews === 'function' ? renderAllCatalogViews : null;
if (_origRenderAllCatalogViews) {
  renderAllCatalogViews = function (...args) {
    const res = _origRenderAllCatalogViews.apply(this, args);
    refreshTiltCards();
    return res;
  };
}

const _origRenderGamePosters = typeof renderGamePosters === 'function' ? renderGamePosters : null;
if (_origRenderGamePosters) {
  renderGamePosters = function (...args) {
    const res = _origRenderGamePosters.apply(this, args);
    refreshTiltCards();
    return res;
  };
}

document.addEventListener('DOMContentLoaded', refreshTiltCards);
