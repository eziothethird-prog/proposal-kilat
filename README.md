# Proposal Kilat

Tempel brief klien dari WhatsApp, dapat proposal jasa website yang siap dikirim: paket, add-on, harga, lingkup kerja, jadwal dan termin DP. Jalan sepenuhnya di browser. Tidak ada server, tidak ada API key, dan chat klien tidak pernah keluar dari laptop Anda.

*English: paste a client's WhatsApp brief (Indonesian), get a ready-to-send website proposal with scope, pricing, timeline and deposit terms. Static site, no backend, no data leaves the browser.*

![Proposal Kilat: brief klinik gigi di kiri, proposal jadi di kanan](docs/screenshot.png)

**Coba langsung:** https://ahmadthahir.com/proposal-kilat/ (cermin: https://eziothethird-prog.github.io/proposal-kilat/) · Contoh hasil cetak: [docs/contoh-proposal.pdf](docs/contoh-proposal.pdf)

## Kenapa dibuat

Freelancer web untuk UMKM menerima brief lewat chat, bentuknya acak: "mau website buat nampilin menu, ada tombol WA, budget 2-3 juta, sebelum lebaran". Menyusun penawaran dari situ makan waktu, dan penawaran yang lambat sering kalah. Proposal Kilat membaca brief itu, mengisi semua kolom, lalu Anda tinggal mengecek dan mengirim.

## Yang dikerjakan

- **Membaca brief.** Nama kontak, nama usaha, jenis usaha, kota, budget (`2-3 juta`, `1,5jt`, `Rp 2.500.000`, `800rb`) dan tenggat (`sebelum lebaran`, `dalam 3 minggu`).
- **Mendeteksi fitur** dari kata kunci, lengkap dengan kalimat brief yang memicunya, supaya mudah dicek. Paham negasi sederhana: "logo sudah ada", "ga perlu blog", "domain udah punya".
- **Memilih paket**: landing page, website profil usaha, atau toko online.
- **Menjaga budget.** Kalau total melewati budget klien, add-on prioritas rendah dipindah ke "tahap 2", bukan dibuang diam-diam.
- **Melindungi lingkup kerja**: daftar "sudah termasuk" dan "tidak termasuk", DP sebelum mulai, masa berlaku penawaran.
- **Dua keluaran**: ringkasan siap tempel di WhatsApp (format tebal WA) dan PDF A4 lewat dialog cetak browser.

## Coba

```bash
npm start        # atau: python -m http.server 4321
```

Buka http://localhost:4321 lalu klik **Coba contoh**. Perlu server lokal karena memakai ES modules; membuka `index.html` langsung dari disk tidak jalan.

## Sesuaikan dengan harga Anda

Semua harga, paket, add-on, kata kunci dan syarat ada di satu file: [`src/ratecard.js`](src/ratecard.js). Harga bawaan hanya contoh. Urutan add-on di file itu menentukan prioritas: yang paling bawah dipindah ke tahap 2 lebih dulu.

Identitas Anda (nama, WhatsApp, email, situs) diisi di panel kiri dan disimpan di `localStorage` browser.

## Struktur

```
index.html          satu halaman, tanpa build step
styles.css          tampilan layar + gaya cetak A4
src/parse.js        brief -> isian (aturan + kata kunci)
src/proposal.js     isian -> angka proposal, teks WhatsApp
src/ratecard.js     harga dan paket Anda
src/app.js          UI
test/core.test.js   test parser dan perhitungan
```

## Test

```bash
npm test
```

Memakai `node --test` bawaan Node 20+, tanpa dependency.

## Batasan

- Parser berbasis aturan, jadi brief yang sangat tidak biasa bisa terlewat. Karena itu semua hasil tampil sebagai isian yang bisa dikoreksi, bukan langsung jadi PDF.
- Daftar kota dan jenis usaha masih terbatas. Tambahkan di `src/parse.js`.
- Satu mata uang (rupiah) dan satu bahasa (Indonesia).

## Lisensi

MIT. Lihat [LICENSE](LICENSE). Font Fraunces dan Instrument Sans memakai SIL Open Font License 1.1.
