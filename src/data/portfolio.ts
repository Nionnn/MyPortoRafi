import {
  FaGithub,
  FaInstagram,
  FaLinkedinIn,
  FaTiktok,
} from "react-icons/fa";

/* ---------- SOCIAL ---------- */

export const publicContact = {
  email: "rafirb2005@gmail.com",
  whatsapp: "6281393959153",
  phoneLabel: "+62 813-9395-9153",
  github: "https://github.com/Nionnn",
};
export const socialLinks = [
  {name:"GitHub",href:publicContact.github,icon:FaGithub},
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/in/rafi-ramadhana-b-696345344/",
    icon: FaLinkedinIn,
  },
  {
    name: "Instagram",
    href: "https://www.instagram.com/rafirb___/",
    icon: FaInstagram,
  },
  {
    name: "TikTok",
    href: "https://www.tiktok.com/@nionncool",
    icon: FaTiktok,
  },
];

export type GalleryItem = {
  image: string;
  title: string;
  caption: string;
  original?: string;
};

export type Project = {
  id: string;
  title: string;
  year: string;
  field: string;
  description: string;
  tags: string[];
  gallery: GalleryItem[];
  link?: string;
  en?: Partial<Pick<Project,"title"|"field"|"description">>;
};

function screen(folder: string, name: string, title: string, caption: string): GalleryItem {
  return { image: `/projects/${folder}/${name}`, title, caption };
}

export const projects: Project[] = [
  {
    id: "nugasspot",
    title: "NugasSpot",
    year: "2026",
    field: "Aplikasi mobile",
    description:
      "Lewat NugasSpot, mahasiswa bisa cek kecepatan internet, kebisingan, keramaian, dan ketersediaan stopkontak sebelum berangkat.",
    tags: ["Peta", "Skor lokasi", "Moderasi"],
    gallery: [
      screen("nugasspot", "daftar.png", "Daftar tempat", "Bandingkan skor tempat belajar, gunakan filter, atau beralih ke tampilan peta."),
      screen("nugasspot", "pencarian.png", "Pencarian lokasi", "Nama atau alamat membantu mempersempit hasil pencarian."),
      screen("nugasspot", "lokasi.png", "Rincian skor dan peta", "Setiap faktor memiliki bobot tersendiri. Pengguna juga bisa menyimpan tempat sebagai favorit."),
      screen("nugasspot", "pengukuran.png", "Hasil pengukuran", "Setelah data terkirim, pengguna melihat skor ketenangan dan kualitas internet."),
      screen("nugasspot", "moderasi.png", "Moderasi admin", "Admin meninjau tempat yang menunggu verifikasi, laporan, dan klaim."),
      { ...screen("nugasspot", "login-hd.png", "Masuk ke NugasSpot", "Ilustrasi HD dari layar masuk. Gunakan tombol unduh untuk melihat tangkapan layar asli."), original: "/projects/nugasspot/login.png" },
    ],
  },
  {
    id: "belibuku",
    title: "BeliBuku",
    year: "2025",
    field: "Pengembangan full-stack",
    description:
      "Saya membangun toko buku daring yang menghubungkan katalog, akun pelanggan, dan keranjang belanja dengan dasbor pengelolaan pesanan.",
    tags: ["PHP", "MySQL", "JavaScript"],
    gallery: [
      screen("belibuku", "beranda.jpeg", "Beranda toko", "Buku terlaris tampil di halaman depan dengan akses ke pencarian, promo, dan keranjang."),
      screen("belibuku", "katalog.jpeg", "Katalog buku", "Pengunjung dapat menyaring buku menurut kategori dan melihat informasi tiap judul."),
      screen("belibuku", "admin.jpeg", "Dasbor admin", "Admin melihat ringkasan penjualan, mengatur jadwal promo, serta mengelola buku dan pesanan."),
      screen("belibuku", "tim.jpeg", "Tim BeliBuku", "Halaman Tentang memperkenalkan anggota tim pengembang."),
    ],
  },
  {
    id: "theasianparent",
    title: "theAsianparent",
    year: "2025",
    field: "Desain ulang UI/UX",
    description:
      "Saya meninjau alur navigasi dan merancang ulang layar pendaftaran, pemilihan topik, serta beranda artikel untuk orang tua.",
    tags: ["Figma", "Wireframe", "High fidelity"],
    gallery: [
      screen("theasianparent", "studi-kasus.jpeg", "Studi desain aplikasi", "Rancangan beranda, pilihan topik, dan rekomendasi produk beserta palet warnanya."),
      { ...screen("theasianparent", "alur-hd.png", "Alur antarmuka • Ilustrasi HD", "Rekonstruksi delapan layar dengan teks contoh. Gambar desain asli tersedia lewat tombol unduh."), original: "/projects/theasianparent/alur.png" },
    ],
  },
];

export const additionalProjects = [
  {
    title: "Pengujian situs tiket.com",
    year: "2026",
    field: "Pengujian perangkat lunak",
    description: "Saya menyusun kasus uji fungsional dengan equivalence partitioning dan boundary value analysis. Untuk pengujian performa, saya menganalisis waktu respons, throughput, dan tingkat kesalahan.",
    tags: ["Black box", "k6"],
  },
  {
    title: "Implementasi ERP dengan Odoo",
    year: "2025",
    field: "Sistem informasi",
    description: "Saya memetakan proses bisnis sebuah studi kasus dan menghubungkan alur penjualan, perubahan persediaan, dan pencatatan keuangan di Odoo.",
    tags: ["Sales", "Inventory", "Accounting"],
  },
];

export const experienceLabels = {
  panitia: "Kepanitiaan",
  organisasi: "Organisasi",
  pelatihan: "Pelatihan",
  magang: "Magang",
  kerja: "Pekerjaan",
  lainnya: "Lainnya",
};
export type ExperienceType = keyof typeof experienceLabels;
export type Experience = {
  type: ExperienceType;
  title: string;
  organization: string;
  role: string;
  period: string;
  description: string;
  en?: Partial<Pick<Experience,"title"|"organization"|"role"|"period"|"description">>;
};

export const experiences: Experience[] = [
  {
    type: "panitia",
    title: "Engineering Faculty Sport Competition (EFASCO)",
    organization: "Fakultas Teknik, Universitas Negeri Surabaya",
    role: "Relawan seksi pertandingan",
    period: "2025",
    description: "Saya membantu mengatur jalannya pertandingan futsal dan berkoordinasi dengan panitia lain agar setiap pertandingan berlangsung sesuai jadwal.",
  },
  {
    type: "pelatihan",
    title: "Bimbingan pemrograman",
    organization: "BrightChamps",
    role: "Peserta",
    period: "2023",
    description: "Saya berlatih menyusun algoritma dan logika pemrograman melalui Thunkable, lalu mempelajari dasar HTML, CSS, dan JavaScript.",
  },
  {
    type: "pelatihan",
    title: "Pelatihan dasar kepemimpinan",
    organization: "AAL di SMA Negeri 1 Situbondo",
    role: "Peserta",
    period: "2023",
    description: "Saya mengikuti latihan kedisiplinan, komunikasi, dan kerja sama tim dengan penekanan pada tanggung jawab setiap anggota.",
  },
  {
    type: "organisasi",
    title: "Ekstrakurikuler E-Sport",
    organization: "SMA Negeri 1 Asembagus",
    role: "Ketua Divisi Mobile Legends",
    period: "2022",
    description: "Saya memimpin divisi selama satu periode, mengoordinasikan latihan anggota, dan menyiapkan tim untuk kegiatan ekstrakurikuler.",
  },
  {
    type: "panitia",
    title: "Turnamen Mobile Legends antar-SMP",
    organization: "",
    role: "Panitia acara dan pembawa acara",
    period: "2021",
    description: "Saya menyiapkan monitor dan proyektor untuk siaran pertandingan, menjelaskan aturan kepada peserta, dan membantu menjaga ketertiban acara.",
  },
];

export type Certificate = GalleryItem & { issuer: string; date: string; en?: {title?:string;issuer?:string;date?:string} };

function certificate(id: string, title: string, issuer: string, date: string, pdf = true): Certificate {
  const base = `/certificates/${id}`;
  return {
    title, issuer, date, caption: `${issuer} · ${date}`,
    image: base + (pdf ? ".jpg" : ".jpeg"),
    original: base + (pdf ? ".pdf" : ".jpeg"),
  };
}

const unesa = "Universitas Negeri Surabaya";
export const certificates: Certificate[] = [
  certificate("gemini", "Siswa Tersertifikasi Gemini", "Google for Education", "1 Oktober 2026"),
  certificate("dibimbing", "Web Development Series 15.0", "Dibimbing", "27–28 Maret 2026", false),
  certificate("cerdig", "CERDIG • Hacking untuk Kebaikan", "Dinas Komunikasi dan Informatika Provinsi Jawa Timur", "10 Februari 2026", false),
  certificate("frontend", "Front-End Development Introduction", "MySkill", "5 Februari 2025"),
  certificate("python", "Python Introduction for Data Analysis", "MySkill", "6 Januari 2025"),
  certificate("lkmm", "LKMM Pra-TD Informatika", `Fakultas Teknik, ${unesa}`, "14–15 Desember 2024"),
  certificate("ameliorer", "Ameliorer • Moralis et Academicus", `Fakultas Teknik, ${unesa}`, "22 September – 23 November 2024"),
  certificate("pkkmb", "Pengenalan Kehidupan Kampus Mahasiswa Baru (PKKMB)", unesa, "19–23 Agustus 2024"),
];
