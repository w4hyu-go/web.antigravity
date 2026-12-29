# LianHua — Portal Nonton Donghua Legal Sub Indo

Website statis untuk menjelajahi dan menonton **donghua (animasi buatan China)** secara **legal**, dilengkapi subtitle Bahasa Indonesia, jadwal tayang mingguan, peringkat donghua yang sedang ramai ditonton, beragam pilihan genre, serta **pengaturan resolusi yang dibatasi maksimal di 720p HD**.

## Fitur Utama

- **Layar Utama (Hero Spotlight):** Banner sinematik layar penuh dengan rotasi otomatis judul unggulan, ringkasan, rating, platform resmi, serta tombol aksi cepat.
- **Sedang Ramai Ditonton:** Daftar Top 6 donghua terpopuler minggu ini lengkap dengan indikator peringkat, tren, dan batang popularitas *(data penonton berupa estimasi kurasi untuk tampilan)*.
- **Pilihan Genre Beragam & Filter Lengkap:** Filter berdasarkan 16 genre (`Aksi`, `Kultivasi`, `Xianxia`, `Wuxia`, `Fantasi`, `Sci-Fi`, `Misteri`, `Thriller`, `Bela Diri`, `Petualangan`, `Romantis`, `Drama`, `Komedi`, `Sejarah`, `Supernatural`), platform legal, format (`2D` / `3D CGI`), status, dan urutan.
- **Jadwal Tayang Harian (WIB):** Tab `Senin`–`Minggu` dengan penanda otomatis **Hari Ini** dan fitur **Ingatkan** (tersimpan di `localStorage`).
- **Resolusi Maksimal 720p HD:** Pengaturan resolusi tersedia di navbar dan di dalam pemutar (`360p`, `480p`, `720p HD`), tanpa opsi 1080p/4K. Perubahan resolusi langsung diterapkan ke kualitas render layar pratinjau.
- **Terjemahan Bahasa Indonesia (Sub Indo):** Mode subtitle `Bahasa Indonesia`, `Dwi-bahasa (ID + Pinyin)`, atau `Nonaktif`, lengkap dengan ukuran teks (`Kecil`, `Sedang`, `Besar`).
- **Pemutar Pratinjau Interaktif & Tautan Resmi:** Kontrol play/pause, scrubbing timeline, `-5s / +5s`, kecepatan putar, layar penuh, shortcut keyboard (`Space`, `←/→`, `C`, `F`, `Esc`), riwayat menonton, dan tombol langsung ke platform resmi.
- **Daftar Tonton & Pencarian Cepat:** Simpan donghua favorit ke drawer lokal dan cari judul/Hanzi/studio/genre dengan `Ctrl+K`.

## Catatan Legalitas

Situs ini **tidak** menyimpan atau menautkan konten bajakan. Pemutar di dalam aplikasi menampilkan mode **pratinjau & demo subtitle Bahasa Indonesia**, sedangkan tombol **Tonton Episode Penuh (Legal)** mengarahkan langsung ke platform berlisensi resmi:

- **WeTV (Tencent Video)**
- **Bstation / Bilibili**
- **iQIYI International**
- **Youku International**

## Struktur Berkas

```text
├── index.html   # Struktur utama halaman, modal pemutar, pencarian, dan drawer
├── styles.css   # Desain responsif bernuansa sinema gelap, vermilion, emas & giok
├── data.js      # Data katalog donghua, jadwal tayang, subtitle ID, dan platform legal
├── app.js       # Logika filter, jadwal, pemutar pratinjau, cap 720p, dan penyimpanan lokal
├── assets/      # Ilustrasi poster & banner orisinal untuk setiap judul donghua
└── README.md
```

## Menjalankan Secara Lokal / GitHub Pages

Tidak memerlukan proses build. Cukup buka `index.html` langsung di browser, gunakan server lokal statis, atau aktifkan **GitHub Pages** pada branch `main` folder `/ (root)`.
