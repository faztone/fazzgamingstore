# Fazz Gaming Store — Website Katalog Jual Beli Akun Game

Website katalog jual beli akun game (Mobile Legends, Clash of Clans, Free Fire, PUBG Mobile, Genshin Impact, Valorant, dll.) bergaya Blogger modern dengan **Dashboard Admin ber-login**.

## Struktur Folder
```text
fazz-gaming-store/
├── index.html              # Halaman utama (Katalog Publik + Modal Detail + Dashboard Admin)
├── css/
│   └── style.css           # Styling Dark Slate-Navy, Banner Miring & Responsif Mobile
├── js/
│   ├── firebase-config.js  # Konfigurasi Firebase project fazz-gaming-store
│   └── app.js              # Logika katalog, filter, wishlist, komentar, order WA & Admin CRUD
├── assets/
│   └── logo.jpeg           # Logo resmi Fazz Gaming Store
├── .vscode/
│   └── settings.json       # Konfigurasi port Live Server VS Code
├── firebase.json           # Konfigurasi Firebase Hosting
└── .firebaserc             # Target project Firebase (fazz-gaming-store)
```

## Cara Menjalankan di Visual Studio Code (VS Code)
1. Ekstrak `fazz-gaming-store.zip`.
2. Buka **VS Code** > **File > Open Folder...** > pilih folder `fazz-gaming-store`.
3. Klik kanan `index.html` > pilih **Open with Live Server** (atau klik tombol **Go Live** di pojok kanan bawah VS Code).
4. Buka **/admin** untuk dashboard. Untuk demo lokal tanpa Firebase, gunakan **Masuk Instan (Mode Demo Lokal VS Code)** jika tersedia.

## Menghubungkan ke Firebase Online (`fazz-gaming-store`)
1. Buka Firebase Console (`fazz-gaming-store`) > **Project settings** > **Your apps**.
2. Salin `firebaseConfig` dan tempelkan ke file `js/firebase-config.js`.
3. Aktifkan **Authentication (Email/Password)** dan **Firestore Database**.
4. Push ke GitHub atau jalankan `firebase deploy` untuk online di `https://fazz-gaming-store.web.app`.

## Dashboard dan order

Buka `/admin` untuk mengelola postingan dan melihat komentar serta order. Pengajuan order online memerlukan pengaturan izin Firestore terlebih dahulu. Ikuti [panduan pengaturan admin](docs/ADMIN_SETUP.md).

## Komentar customer dengan Supabase

1. Buka proyek Supabase, lalu jalankan `supabase/customer_comments.sql` di **SQL Editor**.
2. Isi `url` dan `anonKey` di `js/supabase-config.js` dengan Project URL dasar dan publishable key (atau legacy anon key). Jangan gunakan secret key atau service role key di browser.
3. Buka detail akun, isi nama dan komentar, lalu kirim. Cek tabel `customer_comments` di **Table Editor**.

Komentar disimpan berdasarkan kode akun (`post_id`) dan dimuat ulang saat detail dibuka. Komentar lama di `localStorage` tidak dimigrasikan otomatis. Komentar dapat dibaca dan dikirim pengunjung tanpa login. Untuk situs publik, tambahkan moderasi dan pembatasan spam sebelum menerima trafik besar.
