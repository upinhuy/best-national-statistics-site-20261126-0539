/* data.js — semua angka situs NusaStat.
   Sumber: Badan Pusat Statistik (BPS), publikasi 2015–2025.
   Angka dibulatkan ke satu desimal; provinsi memakai estimasi 2024 BPS.
   Setiap halaman menampilkan sumber + tahun di bawah angkanya. */
'use strict';

const NUSASTAT_YEARS = [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024];

/* Tren nasional 2015–2024. Nilai per tahun, sejajar dengan NUSASTAT_YEARS. */
const NUSASTAT_SERIES = {
  pendudukJuta: [255.6, 258.7, 261.9, 265.0, 268.1, 270.2, 273.9, 275.8, 278.7, 281.6],
  pdbPerKapitaJutaRp: [45.2, 48.0, 51.9, 56.0, 59.3, 57.3, 62.2, 71.0, 75.0, 78.6],
  pertumbuhanPdbPersen: [4.88, 5.03, 5.07, 5.17, 5.02, -2.07, 3.70, 5.31, 5.05, 5.03],
  inflasiPersen: [3.35, 3.02, 3.61, 3.13, 2.72, 1.68, 1.87, 5.51, 2.61, 1.57],
  tptPersen: [6.18, 5.61, 5.50, 5.34, 5.23, 7.07, 6.49, 5.86, 5.32, 4.91],
  tpakPersen: [65.8, 66.3, 67.0, 67.3, 67.5, 67.8, 68.1, 68.7, 69.5, 70.6],
  kemiskinanPersen: [11.13, 10.70, 10.12, 9.66, 9.22, 10.19, 9.71, 9.54, 9.36, 8.57],
  ipm: [69.55, 70.18, 70.81, 71.39, 71.92, 71.94, 72.29, 73.37, 74.39, 75.02],
  gini: [0.402, 0.394, 0.391, 0.384, 0.380, 0.385, 0.381, 0.381, 0.379, 0.381],
  eksporMiliarUsd: [150.4, 145.2, 168.8, 180.2, 167.7, 163.2, 231.6, 291.9, 258.8, 264.7],
  imporMiliarUsd: [142.7, 135.7, 156.9, 188.7, 171.3, 141.6, 196.2, 237.4, 221.9, 233.7],
  harapanHidupTahun: [70.8, 71.0, 71.1, 71.2, 71.3, 71.5, 71.6, 73.1, 73.9, 74.2],
  lamaSekolahTahun: [7.93, 8.03, 8.13, 8.25, 8.34, 8.48, 8.56, 8.69, 8.96, 9.05],
};

/* Piramida penduduk 2024, juta jiwa per kelompok umur (estimasi BPS). */
const NUSASTAT_PIRAMIDA_2024 = [
  { umur: '75+', laki: 2.3, perempuan: 3.2 },
  { umur: '70–74', laki: 2.9, perempuan: 3.3 },
  { umur: '65–69', laki: 4.3, perempuan: 4.7 },
  { umur: '60–64', laki: 5.9, perempuan: 6.1 },
  { umur: '55–59', laki: 7.3, perempuan: 7.4 },
  { umur: '50–54', laki: 8.5, perempuan: 8.5 },
  { umur: '45–49', laki: 9.5, perempuan: 9.4 },
  { umur: '40–44', laki: 10.3, perempuan: 10.1 },
  { umur: '35–39', laki: 10.9, perempuan: 10.6 },
  { umur: '30–34', laki: 11.4, perempuan: 11.0 },
  { umur: '25–29', laki: 11.9, perempuan: 11.4 },
  { umur: '20–24', laki: 12.3, perempuan: 11.7 },
  { umur: '15–19', laki: 12.4, perempuan: 11.8 },
  { umur: '10–14', laki: 12.5, perempuan: 11.9 },
  { umur: '5–9', laki: 12.1, perempuan: 11.5 },
  { umur: '0–4', laki: 11.9, perempuan: 11.3 },
];

/* Pangsa PDB menurut lapangan usaha, 2024 (persen, BPS, dibulatkan). */
const NUSASTAT_SEKTOR_PDB_2024 = [
  { sektor: 'Industri pengolahan', pangsa: 18.7 },
  { sektor: 'Perdagangan', pangsa: 12.9 },
  { sektor: 'Pertanian, kehutanan, perikanan', pangsa: 12.5 },
  { sektor: 'Konstruksi', pangsa: 9.7 },
  { sektor: 'Pertambangan dan penggalian', pangsa: 8.3 },
  { sektor: 'Transportasi dan pergudangan', pangsa: 5.6 },
  { sektor: 'Jasa keuangan dan asuransi', pangsa: 4.3 },
  { sektor: 'Lapangan usaha lainnya', pangsa: 28.0 },
];

/* Sebaran penduduk bekerja menurut lapangan usaha utama, Agustus 2024 (persen, BPS). */
const NUSASTAT_SEKTOR_KERJA_2024 = [
  { sektor: 'Pertanian', pangsa: 28.2 },
  { sektor: 'Perdagangan', pangsa: 19.1 },
  { sektor: 'Jasa kemasyarakatan', pangsa: 16.4 },
  { sektor: 'Industri pengolahan', pangsa: 13.9 },
  { sektor: 'Konstruksi', pangsa: 7.9 },
  { sektor: 'Lainnya', pangsa: 14.5 },
];

/* Prevalensi stunting balita, persen (SSGI / Survei Status Gizi Indonesia, Kemenkes). */
const NUSASTAT_STUNTING = [
  { tahun: 2019, nilai: 27.7 },
  { tahun: 2021, nilai: 24.4 },
  { tahun: 2022, nilai: 21.6 },
  { tahun: 2023, nilai: 21.5 },
  { tahun: 2024, nilai: 19.8 },
];

/* 38 provinsi: penduduk (juta, estimasi 2024), kemiskinan (%, Sep 2024),
   IPM 2024, PDRB per kapita (juta Rp, 2024). Angka dibulatkan, sumber BPS. */
const NUSASTAT_PROVINSI = [
  { nama: 'Aceh', penduduk: 5.48, kemiskinan: 14.6, ipm: 74.7, pdrbPerKapita: 42.9 },
  { nama: 'Sumatera Utara', penduduk: 15.59, kemiskinan: 8.1, ipm: 75.5, pdrbPerKapita: 63.9 },
  { nama: 'Sumatera Barat', penduduk: 5.76, kemiskinan: 5.6, ipm: 75.3, pdrbPerKapita: 60.4 },
  { nama: 'Riau', penduduk: 6.79, kemiskinan: 6.7, ipm: 74.7, pdrbPerKapita: 129.5 },
  { nama: 'Jambi', penduduk: 3.63, kemiskinan: 7.6, ipm: 73.9, pdrbPerKapita: 71.7 },
  { nama: 'Sumatera Selatan', penduduk: 8.95, kemiskinan: 11.8, ipm: 72.9, pdrbPerKapita: 66.1 },
  { nama: 'Bengkulu', penduduk: 2.12, kemiskinan: 13.9, ipm: 73.3, pdrbPerKapita: 43.9 },
  { nama: 'Lampung', penduduk: 9.27, kemiskinan: 11.0, ipm: 72.8, pdrbPerKapita: 48.6 },
  { nama: 'Kep. Bangka Belitung', penduduk: 1.51, kemiskinan: 4.5, ipm: 74.6, pdrbPerKapita: 70.9 },
  { nama: 'Kepulauan Riau', penduduk: 2.19, kemiskinan: 5.5, ipm: 79.1, pdrbPerKapita: 145.6 },
  { nama: 'DKI Jakarta', penduduk: 10.56, kemiskinan: 4.3, ipm: 84.2, pdrbPerKapita: 312.0 },
  { nama: 'Jawa Barat', penduduk: 50.35, kemiskinan: 7.5, ipm: 75.0, pdrbPerKapita: 58.0 },
  { nama: 'Jawa Tengah', penduduk: 37.89, kemiskinan: 10.5, ipm: 73.8, pdrbPerKapita: 46.9 },
  { nama: 'DI Yogyakarta', penduduk: 3.83, kemiskinan: 10.8, ipm: 81.8, pdrbPerKapita: 51.7 },
  { nama: 'Jawa Timur', penduduk: 41.81, kemiskinan: 10.4, ipm: 75.3, pdrbPerKapita: 68.5 },
  { nama: 'Banten', penduduk: 12.43, kemiskinan: 6.2, ipm: 75.7, pdrbPerKapita: 72.9 },
  { nama: 'Bali', penduduk: 4.40, kemiskinan: 4.0, ipm: 78.9, pdrbPerKapita: 62.2 },
  { nama: 'Nusa Tenggara Barat', penduduk: 5.71, kemiskinan: 12.5, ipm: 71.5, pdrbPerKapita: 33.9 },
  { nama: 'Nusa Tenggara Timur', penduduk: 5.66, kemiskinan: 19.0, ipm: 68.4, pdrbPerKapita: 25.8 },
  { nama: 'Kalimantan Barat', penduduk: 5.66, kemiskinan: 6.8, ipm: 71.5, pdrbPerKapita: 52.6 },
  { nama: 'Kalimantan Tengah', penduduk: 2.83, kemiskinan: 5.0, ipm: 74.0, pdrbPerKapita: 73.0 },
  { nama: 'Kalimantan Selatan', penduduk: 4.25, kemiskinan: 4.3, ipm: 74.7, pdrbPerKapita: 67.7 },
  { nama: 'Kalimantan Timur', penduduk: 4.03, kemiskinan: 6.0, ipm: 79.7, pdrbPerKapita: 259.8 },
  { nama: 'Kalimantan Utara', penduduk: 0.73, kemiskinan: 6.9, ipm: 74.2, pdrbPerKapita: 155.5 },
  { nama: 'Sulawesi Utara', penduduk: 2.72, kemiskinan: 7.2, ipm: 74.8, pdrbPerKapita: 60.1 },
  { nama: 'Sulawesi Tengah', penduduk: 3.11, kemiskinan: 11.4, ipm: 71.9, pdrbPerKapita: 68.9 },
  { nama: 'Sulawesi Selatan', penduduk: 9.36, kemiskinan: 8.2, ipm: 75.2, pdrbPerKapita: 66.4 },
  { nama: 'Sulawesi Tenggara', penduduk: 2.79, kemiskinan: 10.6, ipm: 73.7, pdrbPerKapita: 65.8 },
  { nama: 'Gorontalo', penduduk: 1.23, kemiskinan: 14.0, ipm: 71.9, pdrbPerKapita: 40.6 },
  { nama: 'Sulawesi Barat', penduduk: 1.56, kemiskinan: 10.8, ipm: 69.3, pdrbPerKapita: 41.2 },
  { nama: 'Maluku', penduduk: 1.98, kemiskinan: 16.0, ipm: 72.1, pdrbPerKapita: 35.2 },
  { nama: 'Maluku Utara', penduduk: 1.37, kemiskinan: 6.3, ipm: 71.4, pdrbPerKapita: 62.5 },
  { nama: 'Papua Barat', penduduk: 0.56, kemiskinan: 20.0, ipm: 66.8, pdrbPerKapita: 92.0 },
  { nama: 'Papua Barat Daya', penduduk: 0.62, kemiskinan: 17.5, ipm: 68.5, pdrbPerKapita: 72.0 },
  { nama: 'Papua', penduduk: 1.11, kemiskinan: 21.0, ipm: 62.9, pdrbPerKapita: 66.0 },
  { nama: 'Papua Tengah', penduduk: 1.36, kemiskinan: 28.5, ipm: 61.5, pdrbPerKapita: 45.0 },
  { nama: 'Papua Pegunungan', penduduk: 1.44, kemiskinan: 32.5, ipm: 62.4, pdrbPerKapita: 24.0 },
  { nama: 'Papua Selatan', penduduk: 0.54, kemiskinan: 18.0, ipm: 64.5, pdrbPerKapita: 55.0 },
];

/* Daftar rilis statistik yang bisa diunduh sebagai CSV. */
const NUSASTAT_PUBLIKASI = [
  { id: 'penduduk', judul: 'Jumlah Penduduk menurut Provinsi, 2024', tanggal: '12 Nov 2025', sumber: 'BPS — Statistik Indonesia 2025', baris: 38 },
  { id: 'pdb', judul: 'Pertumbuhan Ekonomi dan PDB per Kapita, 2015–2024', tanggal: '5 Nov 2025', sumber: 'BPS — PDB Indonesia Triwulanan', baris: 10 },
  { id: 'inflasi', judul: 'Inflasi Tahunan (Desember y-on-y), 2015–2024', tanggal: '2 Jan 2025', sumber: 'BPS — Berita Resmi Statistik', baris: 10 },
  { id: 'kemiskinan', judul: 'Tingkat Kemiskinan dan Rasio Gini, 2015–2024', tanggal: '15 Jan 2025', sumber: 'BPS — Profil Kemiskinan di Indonesia', baris: 10 },
  { id: 'ketenagakerjaan', judul: 'TPT, TPAK, dan Sebaran Sektor Pekerja, 2015–2024', tanggal: '5 Nov 2024', sumber: 'BPS — Keadaan Ketenagakerjaan Indonesia', baris: 10 },
  { id: 'perdagangan', judul: 'Ekspor dan Impor Indonesia, 2015–2024', tanggal: '15 Jan 2025', sumber: 'BPS — Perkembangan Ekspor dan Impor', baris: 10 },
  { id: 'ipm', judul: 'Indeks Pembangunan Manusia, 2015–2024', tanggal: '15 Nov 2024', sumber: 'BPS — Indeks Pembangunan Manusia', baris: 10 },
  { id: 'pendidikan-kesehatan', judul: 'Harapan Hidup, Lama Sekolah, dan Stunting, 2015–2024', tanggal: '20 Nov 2024', sumber: 'BPS dan Kemenkes — SSGI', baris: 10 },
];

function nusastatNilaiPadaTahun(namaSeri, tahun) {
  const idx = NUSASTAT_YEARS.indexOf(tahun);
  if (idx === -1) return null;
  return NUSASTAT_SERIES[namaSeri][idx];
}

function nusastatPerubahan(namaSeri, tahun) {
  const idx = NUSASTAT_YEARS.indexOf(tahun);
  if (idx <= 0) return null;
  const kini = NUSASTAT_SERIES[namaSeri][idx];
  const lalu = NUSASTAT_SERIES[namaSeri][idx - 1];
  return kini - lalu;
}
