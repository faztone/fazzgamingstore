/**
 * KONFIGURASI FIREBASE — FAZZ GAMING STORE
 * Saat dijalankan secara lokal di VS Code sebelum mengisi config ini,
 * website otomatis berjalan di "Local Demo Mode" menggunakan localStorage
 * sehingga kamu bisa langsung mencoba posting, edit, hapus, & login admin.
 *
 * Untuk menghubungkan ke Firebase Cloud (fazz-gaming-store):
 * Ganti isi window.FAZZ_FIREBASE_CONFIG dengan config dari Firebase Console:
 * Project Settings > General > Your apps > SDK setup and configuration
 */

window.FAZZ_FIREBASE_CONFIG = {
  apiKey: "PASTE_API_KEY_KAMU_DI_SINI",
  authDomain: "fazz-gaming-store.firebaseapp.com",
  projectId: "fazz-gaming-store",
  storageBucket: "fazz-gaming-store.firebasestorage.app",
  messagingSenderId: "PASTE_SENDER_ID",
  appId: "PASTE_APP_ID"
};
