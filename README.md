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
4. Untuk login admin di mode lokal: klik **ADMIN LOGIN** di pojok kanan atas, lalu klik **Masuk Instan (Mode Demo Lokal VS Code)** atau login pakai `admin@fazzgaming.com` / `admin123`.

## Menghubungkan ke Firebase Online (`fazz-gaming-store`)
1. Buka Firebase Console (`fazz-gaming-store`) > **Project settings** > **Your apps**.
2. Salin `firebaseConfig` dan tempelkan ke file `js/firebase-config.js`.
3. Aktifkan **Authentication (Email/Password)** dan **Firestore Database**.
4. Push ke GitHub atau jalankan `firebase deploy` untuk online di `https://fazz-gaming-store.web.app`.
