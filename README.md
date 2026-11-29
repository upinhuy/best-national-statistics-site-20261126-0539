# Portal Statistik Nusantara — NusaStat

[![Bounty](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539)
[![Rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/upinhuy/best-national-statistics-site-20261126-0539/rank.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539)
[![Reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/upinhuy/best-national-statistics-site-20261126-0539/reward.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539)

Situs statistik nasional Indonesia yang orisinal dan sepenuhnya statis:
penduduk, ekonomi, ketenagakerjaan, kesejahteraan, pendidikan & kesehatan,
dan perbandingan 38 provinsi — lengkap dengan sumber dan tahun setiap angka,
grafik SVG tanpa library, dan unduh CSV. Dibangun untuk bounty
[Make the best national statistics site](https://make.fun/bounty/best-national-statistics-site-20261126-0539)
di make.fun — daftar dengan kode referral **hv9zk8y5**.

## Menjalankan

```sh
node serve.ts            # lalu buka http://localhost:8080
```

Atau tayangkan `app/` dengan server statis apa pun. Situs bekerja tanpa
jaringan: semua berkas, data, dan grafik tersimpan di `app/` sendiri.

## Struktur

- `app/index.html` — halaman tunggal, routing lewat hash (`#/ekonomi`, …)
- `app/style.css` — seluruh tampilan (teal + amber, tipografi sistem)
- `app/data.js` — semua angka (BPS 2015–2025, SSGI Kemenkes), berlabel sumber + tahun
- `app/charts.js` — grafik SVG murni: garis, batang, donat, piramida
- `app/views.js` — render tiap halaman (beranda, penduduk, ekonomi, ketenagakerjaan, kesejahteraan, pendidikan & kesehatan, provinsi, bandingkan, publikasi, metodologi)
- `app/compare.js` — alat banding dua provinsi: tabel, batang berpasangan, ringkasan pemenang, unduh CSV
- `app/main.js` — routing hash + semua kontrol (pemilih tahun, toggle grafik, tab, cari & urut tabel, unduh CSV, menu mobile, pemilih banding)
- `main.ts` — program hand-in (Node 22, stdlib): menyalin `app/` + `screenshots/` ke output dan menulis `dossier.json`
- `vendor/makefun-frontend.ts` — pustaka dossier dari kit, tanpa diubah

## Hand-in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Sumber data

Badan Pusat Statistik (BPS) — Statistik Indonesia, Berita Resmi Statistik,
PDB Indonesia Triwulanan, Keadaan Ketenagakerjaan Indonesia, Profil Kemiskinan
di Indonesia, Indeks Pembangunan Manusia — dan Survei Status Gizi Indonesia
(Kemenkes). Angka provinsi memakai estimasi 2024 BPS yang dibulatkan.
NusaStat bukan situs resmi BPS dan tidak berafiliasi dengannya.

## Lisensi

MIT — lihat `LICENSE`.
