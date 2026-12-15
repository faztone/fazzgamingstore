# Akses admin dan order

Panel admin tersedia di `/admin`. Komentar tetap dikelola melalui integrasi Supabase yang sudah ada. Order disimpan di Firestore dan hanya dapat dibaca oleh admin yang terdaftar.

## Deploy keamanan

Workflow GitHub Actions pada branch `main` menjalankan tes, menyiapkan admin, menerbitkan aturan Firestore, mengaktifkan order, lalu menerbitkan Hosting. Workflow memakai secret `FIREBASE_SERVICE_ACCOUNT_FAZZ_GAMING_STORE`. Akun layanan perlu izin membaca Firebase Authentication, membaca dan menulis Firestore, serta menerbitkan Firebase Security Rules.

Jika muncul `PERMISSION_DENIED`, pemilik proyek dapat memeriksa akun layanan pada Google Cloud Console → IAM. Peran yang diperlukan untuk proses ini meliputi Firebase Authentication Viewer (`roles/firebaseauth.viewer`), Cloud Datastore User (`roles/datastore.user`), dan Firebase Rules Admin (`roles/firebaserules.admin`). Pertahankan izin Hosting yang sudah ada. Setelah perubahan IAM berlaku, jalankan ulang workflow yang gagal.

Nama akun layanan yang dipakai tercantum pada log langkah `Provision admins and deploy Firestore rules` dengan label `Deployment service account`. Jangan bagikan private key atau isi secret GitHub.

Kedua akun admin harus sudah terdaftar dan aktif di Firebase Authentication. Skrip mencocokkan hash email pada `config/admin-email-sha256.json`, lalu membuat dokumen `admins/{uid}` dengan `enabled: true` dan `policyVersion: 2`. Email dan kata sandi tidak disimpan di dokumen admin. Jika ada akun yang belum tersedia atau koleksi Firestore lain yang belum tercakup aturan, workflow berhenti sebelum menerbitkan aturan.

Untuk menjalankan secara manual, siapkan kredensial akun layanan melalui `GOOGLE_APPLICATION_CREDENTIALS`, kemudian jalankan perintah berikut dari direktori proyek.

```sh
npm install --no-package-lock
npm test
npx firebase emulators:exec --only firestore --project demo-fazz-security "npm run test:rules"
node scripts/bootstrap-security.cjs
npx firebase deploy --only firestore:rules --project fazz-gaming-store
node scripts/bootstrap-security.cjs --activate
```

Jangan mengunggah berkas kredensial ke GitHub. Untuk menonaktifkan order baru, ubah `settings/store.ordersEnabled` menjadi `false` di Firebase Console. Perubahan ini dipertahankan pada deploy berikutnya.

## Alur order

Customer mengirim nama dan WhatsApp untuk akun berstatus READY. Admin membuka tab Order dan mengubah status dari Baru ke Diproses, lalu Selesai atau Dibatalkan. Saat order diselesaikan, stok ditandai SOLD dan aktivitas publik dicatat dalam satu transaksi. Konfirmasi pembayaran tetap dilakukan admin secara manual.

Notifikasi transaksi tercatat tidak memuat nama atau nomor customer. Notifikasi acak tetap tampil dengan label Simulasi. Periksa tab Order dan uji akses dengan akun nonadmin setelah deploy berhasil.
