// Contoh rate card. Ganti harga, nama paket dan kata kunci dengan milik Anda.
// Harga dalam rupiah, `days` = hari kerja.
export const RATECARD = {
  packages: [
    {
      id: 'landing',
      name: 'Landing page',
      desc: 'Satu halaman panjang: profil usaha, layanan, testimoni, kontak.',
      price: 1_500_000,
      days: 5,
    },
    {
      id: 'company',
      name: 'Website profil usaha',
      desc: 'Hingga 5 halaman: Beranda, Tentang, Layanan atau Menu, Galeri, Kontak.',
      price: 3_000_000,
      days: 10,
    },
    {
      id: 'shop',
      name: 'Toko online',
      desc: 'Katalog, keranjang, checkout, ongkos kirim dan pembayaran online.',
      price: 6_000_000,
      days: 21,
      includes: ['catalog'],
    },
  ],

  // Urutan = prioritas. Saat total melewati budget, add-on paling bawah
  // dipindah ke tahap 2 lebih dulu.
  addons: [
    { id: 'domain', name: 'Domain .com + hosting 1 tahun', price: 450_000, days: 0, keywords: ['domain', 'hosting'] },
    { id: 'whatsapp', name: 'Tombol chat dan order WhatsApp', price: 0, days: 0, keywords: ['wa', 'whatsapp', 'chat'] },
    { id: 'catalog', name: 'Katalog produk atau menu dengan harga', price: 500_000, days: 2, keywords: ['katalog', 'menu', 'daftar harga', 'pricelist', 'price list', 'produk'] },
    { id: 'maps', name: 'Google Maps + Google Business Profile', price: 400_000, days: 2, keywords: ['maps', 'gmaps', 'google maps', 'lokasi', 'peta', 'google bisnis'] },
    { id: 'booking', name: 'Form booking atau reservasi', price: 750_000, days: 3, keywords: ['booking', 'reservasi', 'janji temu', 'jadwal', 'appointment', 'pesan tempat'] },
    { id: 'gallery', name: 'Galeri foto', price: 300_000, days: 1, keywords: ['galeri', 'foto', 'portofolio', 'dokumentasi'] },
    { id: 'seo', name: 'SEO lokal dasar', price: 750_000, days: 3, keywords: ['seo', 'muncul di google', 'dicari di google', 'halaman pertama', 'ranking'] },
    { id: 'admin', name: 'Panel admin untuk update konten sendiri', price: 1_000_000, days: 4, keywords: ['update sendiri', 'ganti sendiri', 'edit sendiri', 'admin', 'cms', 'dashboard'] },
    { id: 'copy', name: 'Penulisan konten website', price: 500_000, days: 3, keywords: ['copywriting', 'tuliskan', 'tulisin', 'isi konten', 'kata-kata'] },
    { id: 'blog', name: 'Halaman blog atau artikel', price: 500_000, days: 2, keywords: ['blog', 'artikel', 'berita'] },
    { id: 'logo', name: 'Desain logo sederhana', price: 750_000, days: 4, keywords: ['logo'] },
    { id: 'bilingual', name: 'Versi dua bahasa (Indonesia dan Inggris)', price: 1_000_000, days: 4, keywords: ['inggris', 'english', 'bilingual', '2 bahasa', 'dua bahasa'] },
  ],

  included: [
    'Tampilan rapi di HP dan laptop',
    'Gembok keamanan SSL (https)',
    '2 kali revisi desain',
    'Panduan singkat cara pakai setelah serah terima',
  ],
  excluded: [
    'Foto produk dan materi tulisan, kecuali add-on penulisan konten dipilih',
    'Biaya iklan (Google Ads, Meta Ads)',
    'Perubahan setelah serah terima di luar paket rawat bulanan',
  ],
  retainer: {
    name: 'Paket rawat bulanan',
    desc: 'Perpanjangan hosting, backup, update kecil 2 kali per bulan, laporan kunjungan bulanan.',
    price: 300_000,
  },
  terms: { dpPercent: 50, validDays: 14 },
};
