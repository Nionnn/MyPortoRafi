# Portofolio Rafi Ramadhana Bukaryo

## Buka di Mac

1. Ekstrak ZIP jika menjalankan dari paket unduhan.
2. Klik dua kali **Buka Portofolio.command**. Pintasan membuka panel admin di browser.
3. Pilih **Lihat situs** untuk membuka portofolio. Biarkan jendela Terminal terbuka selama situs lokal digunakan.

Pintasan memeriksa Node.js dan menyiapkan paket serta build saat pertama dibuka. Gunakan Node.js 24 atau lebih baru. Unduhan paket pertama memerlukan internet. Jika sesi admin berakhir, buka pintasan lagi.

## Kelola isi

Pada tab **Proyek**, **Pengalaman**, atau **Sertifikat**, pilih **Tambah**, isi formulir, lalu tekan **Terbitkan**. Perubahan tampil saat halaman situs dibuka kembali atau dimuat ulang. Gunakan tombol pensil untuk mengedit dan panah untuk mengubah urutan.

- **Proyek** menerima beberapa gambar, judul, deskripsi, kata kunci, dan tautan opsional. NugasSpot memakai tiga tangkapan layar asli untuk tampilan interaktif.
- **Sertifikat** menerima JPG, PNG, WebP, atau PDF. Halaman pertama PDF menjadi sampul dan file asli dapat diunduh dari galeri. Tiga sertifikat teratas tampil terlebih dahulu.
- **Tentang saya** menerima foto baru dan perubahan teks. Foto awal berasal dari CV yang diberikan Rafi.
- **Kotak masuk** menampilkan pesan pengunjung dan status penerusan emailnya.

Simpan salinan folder data `.private` ketika memindahkan proyek. Folder itu memuat database, materi unggahan, dan pengaturan admin. Salin folder tersebut ke penyimpanan privat.

## Hubungkan Gmail

Di admin, buka **Gmail** lalu ikuti petunjuk untuk Google. Gunakan alamat penerima dan [sandi aplikasi Google](https://support.google.com/accounts/answer/185833?hl=id) (memerlukan verifikasi dua langkah). Setelah koneksi berhasil, pesan baru otomatis masuk ke kotak admin dan Gmail. Tekan **Balas** di Gmail untuk menjawab pengunjung. Jika pengiriman gagal, pesan tetap tersedia di admin dengan pilihan untuk mencoba lagi.

Foto, sertifikat, dan isi proyek berasal dari materi Rafi. Dua ilustrasi HD dalam galeri merupakan rekonstruksi. Tombol unduh pada ilustrasi tersebut mengarah ke file sumber.

## Terbitkan di Vercel Hobby + Turso

Gunakan repo GitHub pribadi agar kode dan sumber dokumen hanya tersedia bagi pemilik repo. Situs hasil deploy bisa diakses publik melalui HTTPS di subdomain `vercel.app`.

1. Login ke [Vercel](https://vercel.com/login) melalui GitHub dan impor repo MyPortoRafi. Gunakan paket **Hobby**, framework Next.js, dan Node.js 24.
2. Pasang [Turso Cloud dari Marketplace Vercel](https://vercel.com/marketplace/tursocloud), buat database di paket gratis, lalu hubungkan ke proyek. Integrasi ini menyediakan `TURSO_DATABASE_URL` dan `TURSO_AUTH_TOKEN`. Database baru diisi otomatis dari konten awal saat situs pertama dibuka.
3. Atur variabel di **Settings → Environment Variables → Production**:

   | Variabel | Nilai |
   | --- | --- |
   | `SITE_ORIGIN` | Alamat HTTPS produksi, tanpa garis miring di akhir |
   | `ADMIN_PASSWORD` | Kata sandi unik minimal 24 karakter untuk `/admin` |
   | `MAIL_ENCRYPTION_KEY` | Kunci acak heksadesimal 64 karakter. Buat dengan `openssl rand -hex 32` dan simpan privat |
   | `CONTACT_EMAIL` | Opsional. Alamat awal untuk formulir pengaturan Gmail di admin |

4. Jalankan deploy produksi. Buka situs dan `/admin` melalui alamat yang ditetapkan di `SITE_ORIGIN`. Untuk mengaktifkan salinan pesan ke email, hubungkan Gmail dari admin.

Perubahan dari admin, unggahan, dan kotak masuk tersimpan di Turso dan tetap ada ketika Vercel membangun ulang situs. Pada Mac, data disimpan di SQLite lokal. Kedua lingkungan memakai penyimpanan terpisah. Batas unggahan dari admin adalah 3 MB per berkas agar permintaan tetap di bawah batas Vercel Functions.

Tombol **ID / EN** mengubah bahasa tampilan publik tanpa memuat ulang halaman. Entri bawaan memiliki terjemahan Inggris. Tambahkan terjemahan sendiri untuk entri yang diedit atau dibuat melalui bagian **Terjemahan Inggris** di formulir admin.
