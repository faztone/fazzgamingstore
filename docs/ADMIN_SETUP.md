# Pengaturan order dan izin admin

Dashboard berada di /admin. Komentar dibaca dari Supabase yang sudah dipakai toko. Pengajuan order disimpan di Firestore setelah pengaturan berikut selesai. Sampai aktif, customer diarahkan ke WhatsApp.

## Siapkan akun admin

1. Buka Firebase Console untuk proyek fazz-gaming-store.
2. Buka Authentication → Users dan salin UID akun admin yang sudah ada. Jika belum ada, buat akun email/password di sana.
3. Buka Firestore Database → Data. Buat koleksi `admins`, lalu buat dokumen dengan ID persis UID tadi. Tambahkan field string `role` bernilai `admin`. Ulangi untuk admin lain yang dipercaya.
4. Periksa aturan Firestore yang sudah dipakai proyek. Gabungkan aturan koleksi lain bila ada. Aturan di `firestore.rules` mengizinkan pembacaan katalog publik dan membatasi perubahan katalog, pengaturan, serta akses order ke UID dalam koleksi admins.
5. Publikasikan aturan tersebut di Firestore Database → Rules, atau gunakan Firebase CLI yang sudah login dan punya izin proyek dengan perintah `firebase deploy --only firestore:rules --project fazz-gaming-store`.
6. Setelah aturan terpublikasi, buka dokumen `settings/store` di Firestore dan tambahkan field boolean `ordersEnabled` bernilai `true`. Jika dokumen belum ada, buat dokumen itu tanpa menghapus pengaturan toko yang sudah ada.
7. Masuk ke /admin, periksa tab Order, lalu uji satu pengajuan dari halaman toko. Pastikan akun tanpa dokumen admins tidak dapat membaca order.

Jangan aktifkan ordersEnabled sebelum aturan aman dipublikasikan. Order memuat nama dan nomor WhatsApp customer. Untuk menonaktifkan pengajuan baru, ubah ordersEnabled menjadi false. Aturan Firestore tidak ikut terpublikasi oleh workflow hosting yang ada.
