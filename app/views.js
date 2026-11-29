/* views.js — render tiap halaman dari data.js + charts.js.
   Semua angka tampil bersama sumber dan tahunnya. */
'use strict';

/* ---- keadaan tampilan (disimpan di memori selama sesi) ---- */
const NUSASTAT_STATE = {
  tahun: 2024,
  tipeGrafikPdb: 'garis',
  tabKesejahteraan: 'kemiskinan',
  cariProvinsi: '',
  sortProvinsi: { kolom: 'penduduk', arah: -1 },
  bandingA: 'DKI Jakarta',
  bandingB: 'Papua Pegunungan',
};

/* ---- util ---- */
function viewEsc(teks) {
  return String(teks).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function viewAngka(nilai, desimal) {
  return Number(nilai).toLocaleString('id-ID', {
    minimumFractionDigits: desimal === undefined ? 1 : desimal,
    maximumFractionDigits: desimal === undefined ? 1 : desimal,
  });
}

function viewSumber(teks) {
  return '<p class="sumber">Sumber: <strong>' + viewEsc(teks) + '</strong></p>';
}

function viewPemilihTahun() {
  let opsi = '';
  NUSASTAT_YEARS.forEach(function (t) {
    opsi += '<option value="' + t + '"' + (t === NUSASTAT_STATE.tahun ? ' selected' : '') + '>' + t + '</option>';
  });
  return '<label class="pilih-tahun">Tahun data <select id="pilih-tahun" aria-label="Pilih tahun data">' + opsi + '</select></label>';
}

function viewDelta(namaSeri, tahun, satuan) {
  const d = nusastatPerubahan(namaSeri, tahun);
  if (d === null) return '';
  const naik = d > 0;
  const tanda = naik ? '+' : '';
  return '<span class="kpi-delta ' + (naik ? 'naik' : 'turun') + '">' + tanda + viewAngka(d, 2) + ' ' + (satuan || 'poin') + ' dari tahun lalu</span>';
}

function viewKartuKpi(label, nilaiHtml, deltaHtml, sumber) {
  return '<div class="kpi"><div class="kpi-label">' + viewEsc(label) + '</div>' +
    '<div class="kpi-nilai">' + nilaiHtml + '</div>' +
    (deltaHtml ? '<div>' + deltaHtml + '</div>' : '') +
    '<div class="kpi-sumber">' + viewEsc(sumber) + '</div></div>';
}

/* ---- unduh CSV (dibangkitkan di browser, tanpa jaringan) ---- */
function nusastatBarisCsv(id) {
  if (id === 'penduduk') {
    return [['Provinsi', 'Penduduk (juta)', 'Kemiskinan (%)', 'IPM', 'PDRB per kapita (juta Rp)']]
      .concat(NUSASTAT_PROVINSI.map(function (p) {
        return [p.nama, p.penduduk, p.kemiskinan, p.ipm, p.pdrbPerKapita];
      }));
  }
  const seri = {
    pdb: [['Tahun', 'Pertumbuhan PDB (%)', 'PDB per kapita (juta Rp)'],
      NUSASTAT_YEARS.map(function (t, i) {
        return [t, NUSASTAT_SERIES.pertumbuhanPdbPersen[i], NUSASTAT_SERIES.pdbPerKapitaJutaRp[i]];
      })],
    inflasi: [['Tahun', 'Inflasi Desember y-on-y (%)'],
      NUSASTAT_YEARS.map(function (t, i) { return [t, NUSASTAT_SERIES.inflasiPersen[i]]; })],
    kemiskinan: [['Tahun', 'Kemiskinan (%)', 'Rasio Gini'],
      NUSASTAT_YEARS.map(function (t, i) { return [t, NUSASTAT_SERIES.kemiskinanPersen[i], NUSASTAT_SERIES.gini[i]]; })],
    ketenagakerjaan: [['Tahun', 'TPT (%)', 'TPAK (%)'],
      NUSASTAT_YEARS.map(function (t, i) { return [t, NUSASTAT_SERIES.tptPersen[i], NUSASTAT_SERIES.tpakPersen[i]]; })],
    perdagangan: [['Tahun', 'Ekspor (miliar USD)', 'Impor (miliar USD)'],
      NUSASTAT_YEARS.map(function (t, i) { return [t, NUSASTAT_SERIES.eksporMiliarUsd[i], NUSASTAT_SERIES.imporMiliarUsd[i]]; })],
    ipm: [['Tahun', 'IPM'],
      NUSASTAT_YEARS.map(function (t, i) { return [t, NUSASTAT_SERIES.ipm[i]]; })],
    'pendidikan-kesehatan': [['Tahun', 'Harapan hidup (tahun)', 'Rata-rata lama sekolah (tahun)'],
      NUSASTAT_YEARS.map(function (t, i) { return [t, NUSASTAT_SERIES.harapanHidupTahun[i], NUSASTAT_SERIES.lamaSekolahTahun[i]]; })],
  };
  return seri[id] || [['Tahun', 'Nilai'], NUSASTAT_YEARS.map(function (t) { return [t, '']; })];
}

function nusastatUnduhCsv(id, namaFile) {
  const baris = nusastatBarisCsv(id);
  const csv = baris.map(function (r) {
    return r.map(function (sel) {
      const s = String(sel).replace(/"/g, '""');
      return s.indexOf(',') >= 0 || s.indexOf('"') >= 0 ? '"' + s + '"' : s;
    }).join(',');
  }).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = namaFile;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(function () { URL.revokeObjectURL(url); }, 500);
  return baris.length - 1;
}

/* ---- yang berubah tahun ini: perbandingan 2023 ke 2024 ---- */
function viewPerubahanTahunIni() {
  const baris = [
    { seri: 'pendudukJuta', label: 'Jumlah penduduk', satuan: 'juta jiwa', desimal: 1, tafsir: 'bertambah' },
    { seri: 'pertumbuhanPdbPersen', label: 'Pertumbuhan PDB', satuan: '%', desimal: 2, tafsir: 'ekonomi tumbuh' },
    { seri: 'inflasiPersen', label: 'Inflasi (Des, y-on-y)', satuan: '%', desimal: 2, tafsir: 'harga melandai' },
    { seri: 'tptPersen', label: 'Pengangguran terbuka (TPT)', satuan: '%', desimal: 2, tafsir: 'pengangguran turun' },
    { seri: 'kemiskinanPersen', label: 'Penduduk miskin', satuan: '%', desimal: 2, tafsir: 'kemiskinan turun' },
    { seri: 'ipm', label: 'Indeks Pembangunan Manusia', satuan: '', desimal: 2, tafsir: 'pembangunan manusia naik' },
  ];
  let html = '<div class="kartu"><h3>Yang berubah tahun ini: 2023 ke 2024</h3>' +
    '<p class="subjudul">Enam angka utama, dibandingkan dengan tahun sebelumnya. ' +
    'Tanda panah menunjukkan arah perubahannya; kolom terakhir menjelaskan artinya.</p>' +
    '<div class="tabel-bungkus"><table class="tabel"><thead><tr>' +
    '<th>Indikator</th><th class="angka">2023</th><th class="angka">2024</th>' +
    '<th class="angka">Perubahan</th><th>Artinya</th><th>Sumber</th></tr></thead><tbody>';
  baris.forEach(function (r) {
    const lama = nusastatNilaiPadaTahun(r.seri, 2023);
    const baru = nusastatNilaiPadaTahun(r.seri, 2024);
    const d = baru - lama;
    const naik = d > 0;
    const tanda = naik ? '+' : '';
    const panah = naik ? ' ▲' : ' ▼';
    html += '<tr><td>' + viewEsc(r.label) + (r.satuan ? ' (' + viewEsc(r.satuan) + ')' : '') + '</td>' +
      '<td class="angka">' + viewAngka(lama, r.desimal) + '</td>' +
      '<td class="angka"><strong>' + viewAngka(baru, r.desimal) + '</strong></td>' +
      '<td class="angka"><span class="kpi-delta ' + (naik ? 'naik' : 'turun') + '">' + tanda + viewAngka(d, r.desimal) + panah + '</span></td>' +
      '<td>' + viewEsc(r.tafsir) + '</td>' +
      '<td>BPS, 2023–2024</td></tr>';
  });
  html += '</tbody></table></div>' +
    '<p class="subjudul" style="margin-top:10px">Kemiskinan memakai kondisi September; TPT memakai kondisi Agustus; ' +
    'inflasi memakai angka Desember year-on-year. Selengkapnya di halaman Metodologi.</p></div>';
  return html;
}

/* ================= BANDINGKAN PROVINSI ================= */
function viewBandingkan() {
  const a = compareCariProvinsi(NUSASTAT_STATE.bandingA) || NUSASTAT_PROVINSI[0];
  const b = compareCariProvinsi(NUSASTAT_STATE.bandingB) || NUSASTAT_PROVINSI[1];
  return '<h2>Bandingkan Provinsi</h2><p class="subjudul">Pilih dua provinsi untuk melihat angka-angkanya berdampingan — ' +
    'penduduk, kemiskinan, IPM, dan PDRB per kapita. Semua angka dari BPS, estimasi 2024.</p>' +
    '<div class="kartu"><div class="baris-banding">' +
    '<label class="pilih-banding">Provinsi pertama <select id="banding-a" class="pilih" aria-label="Provinsi pertama">' + compareOpsiHtml(a.nama) + '</select></label>' +
    '<button id="banding-tukar" class="tombol tombol-sekunder" title="Tukar kedua provinsi">⇄ Tukar</button>' +
    '<label class="pilih-banding">Provinsi kedua <select id="banding-b" class="pilih" aria-label="Provinsi kedua">' + compareOpsiHtml(b.nama) + '</select></label>' +
    '</div>' +
    '<div id="banding-hasil">' + compareHasilHtml(a, b) + '</div>' +
    '<p><button class="tombol tombol-sekunder" data-banding-unduh>Unduh CSV perbandingan</button> ' +
    '<a class="tombol tombol-sekunder" href="#/provinsi">Lihat tabel 38 provinsi</a></p>' +
    viewSumber('BPS — Statistik Indonesia 2025; angka provinsi estimasi 2024, dibulatkan') + '</div>';
}

/* ================= BERANDA ================= */
function viewBeranda() {
  const t = NUSASTAT_STATE.tahun;
  const penduduk = nusastatNilaiPadaTahun('pendudukJuta', t);
  const pdbKapita = nusastatNilaiPadaTahun('pdbPerKapitaJutaRp', t);
  const inflasi = nusastatNilaiPadaTahun('inflasiPersen', t);
  const tpt = nusastatNilaiPadaTahun('tptPersen', t);
  const miskin = nusastatNilaiPadaTahun('kemiskinanPersen', t);
  const ipm = nusastatNilaiPadaTahun('ipm', t);

  const tigaTerpadat = NUSASTAT_PROVINSI.slice().sort(function (a, b) { return b.penduduk - a.penduduk; }).slice(0, 3);
  const tigaIpm = NUSASTAT_PROVINSI.slice().sort(function (a, b) { return b.ipm - a.ipm; }).slice(0, 3);

  return '<section class="hero"><h1>Statistik Indonesia, satu pintu.</h1>' +
    '<p>Portal Statistik Nusantara menghimpun angka-angka resmi Indonesia — penduduk, ekonomi, ' +
    'ketenagakerjaan, kesejahteraan, pendidikan, dan kesehatan — lengkap dengan sumber dan tahunnya, ' +
    'agar siapa pun bisa memeriksa, membandingkan, dan mengunduhnya.</p>' +
    '<p class="hero-angka">Data terbaru: ' + t + ' · 38 provinsi · 10 halaman · Sumber: BPS</p></section>' +

    '<div class="kartu"><div class="kepala-kartu"><h2 style="margin:0">Angka utama ' + t + '</h2>' + viewPemilihTahun() + '</div>' +
    '<p class="subjudul">Pilih tahun untuk melihat angka utama pada tahun tersebut. Grafik di bawah mengikuti tahun yang dipilih.</p>' +
    '<div class="kpi-grid">' +
    viewKartuKpi('Jumlah penduduk', viewAngka(penduduk, 1) + ' <span>juta</span>', viewDelta('pendudukJuta', t, 'juta'), 'BPS, ' + t) +
    viewKartuKpi('PDB per kapita', 'Rp ' + viewAngka(pdbKapita, 1) + ' <span>juta</span>', viewDelta('pdbPerKapitaJutaRp', t, 'juta Rp'), 'BPS, ' + t) +
    viewKartuKpi('Inflasi (Des, y-on-y)', viewAngka(inflasi, 2) + ' <span>%</span>', viewDelta('inflasiPersen', t, 'poin'), 'BPS, ' + t) +
    viewKartuKpi('Pengangguran terbuka (TPT)', viewAngka(tpt, 2) + ' <span>%</span>', viewDelta('tptPersen', t, 'poin'), 'BPS, Agustus ' + t) +
    viewKartuKpi('Penduduk miskin', viewAngka(miskin, 2) + ' <span>%</span>', viewDelta('kemiskinanPersen', t, 'poin'), 'BPS, September ' + t) +
    viewKartuKpi('Indeks Pembangunan Manusia', viewAngka(ipm, 2), viewDelta('ipm', t, 'poin'), 'BPS, ' + t) +
    '</div></div>' +

    viewPerubahanTahunIni() +

    '<div class="grid-dua-lebar"><div class="kartu"><h3>Tren penduduk 2015–2024</h3>' +
    chartTren(NUSASTAT_YEARS, NUSASTAT_SERIES.pendudukJuta, { judul: 'Jumlah penduduk Indonesia 2015 sampai 2024', satuan: 'juta jiwa', desimal: 1, sumber: 'BPS — Proyeksi Penduduk dan Sensus Penduduk 2020' }) +
    viewSumber('BPS — Proyeksi Penduduk dan Sensus Penduduk 2020') +
    '</div><div class="kartu"><h3>Siapa yang bekerja di mana?</h3>' +
    chartDonat(NUSASTAT_SEKTOR_KERJA_2024.map(function (s) { return { label: s.sektor, nilai: s.pangsa }; }), { judul: 'Sebaran penduduk bekerja menurut lapangan usaha', tengah: 'pekerja', sumber: 'BPS — Keadaan Ketenagakerjaan Indonesia, Agustus 2024' }) +
    viewSumber('BPS — Keadaan Ketenagakerjaan Indonesia, Agustus 2024') +
    '</div></div>' +

    '<div class="grid-dua"><div class="kartu"><h3>PDB menurut lapangan usaha, 2024</h3>' +
    chartBatangKategori(NUSASTAT_SEKTOR_PDB_2024.map(function (s) { return { label: s.sektor, nilai: s.pangsa }; }), { judul: 'Pangsa PDB menurut lapangan usaha 2024', sumber: 'BPS, 2024' }) +
    '</div><div class="kartu"><h3>Sorotan provinsi</h3>' +
    '<h4 style="margin:4px 0 8px">Terpadat</h4><ol style="margin:0 0 10px;padding-left:20px">' +
    tigaTerpadat.map(function (p) { return '<li><strong>' + viewEsc(p.nama) + '</strong> — ' + viewAngka(p.penduduk, 2) + ' juta jiwa</li>'; }).join('') + '</ol>' +
    '<h4 style="margin:4px 0 8px">IPM tertinggi</h4><ol style="margin:0;padding-left:20px">' +
    tigaIpm.map(function (p) { return '<li><strong>' + viewEsc(p.nama) + '</strong> — IPM ' + viewAngka(p.ipm, 1) + '</li>'; }).join('') + '</ol>' +
    '<p style="margin-top:14px"><a class="tombol" href="#/provinsi">Lihat 38 provinsi</a></p>' +
    viewSumber('BPS, estimasi 2024') +
    '</div></div>' +

    '<div class="kartu"><h3>Rilis terbaru</h3><ul class="daftar-rilis">' +
    NUSASTAT_PUBLIKASI.slice(0, 3).map(function (p) {
      return '<li><div><div class="judul-rilis">' + viewEsc(p.judul) + '</div><div class="meta-rilis">' + viewEsc(p.tanggal) + ' · ' + viewEsc(p.sumber) + '</div></div>' +
        '<button class="tombol tombol-sekunder tombol-kecil" data-unduh="' + p.id + '">Unduh CSV</button></li>';
    }).join('') + '</ul><p style="margin-top:12px"><a href="#/publikasi">Semua rilis &rarr;</a></p></div>';
}

/* ================= PENDUDUK ================= */
function viewPenduduk() {
  const t = NUSASTAT_STATE.tahun;
  const penduduk = nusastatNilaiPadaTahun('pendudukJuta', t);
  const terpadat = NUSASTAT_PROVINSI.slice().sort(function (a, b) { return b.penduduk - a.penduduk; })[0];
  const totalPiramida = NUSASTAT_PIRAMIDA_2024.reduce(function (s, d) { return s + d.laki + d.perempuan; }, 0);
  const usiaProduktif = NUSASTAT_PIRAMIDA_2024.filter(function (d) {
    return ['15–19', '20–24', '25–29', '30–34', '35–39', '40–44', '45–49', '50–54', '55–59', '60–64'].indexOf(d.umur) >= 0;
  }).reduce(function (s, d) { return s + d.laki + d.perempuan; }, 0);

  return '<h2>Penduduk</h2><p class="subjudul">Jumlah, sebaran umur, dan tren penduduk Indonesia.</p>' +
    '<div class="kpi-grid">' +
    viewKartuKpi('Jumlah penduduk ' + t, viewAngka(penduduk, 1) + ' <span>juta</span>', viewDelta('pendudukJuta', t, 'juta'), 'BPS, ' + t) +
    viewKartuKpi('Provinsi terpadat', viewEsc(terpadat.nama), null, viewAngka(terpadat.penduduk, 2) + ' juta jiwa · BPS, estimasi 2024') +
    viewKartuKpi('Usia produktif (15–64 th)', viewAngka((usiaProduktif / totalPiramida) * 100, 1) + ' <span>%</span>', null, 'BPS, estimasi 2024') +
    '</div>' +
    '<div class="kartu"><div class="kepala-kartu"><h3 style="margin:0">Tren penduduk 2015–2024</h3>' + viewPemilihTahun() + '</div>' +
    chartTren(NUSASTAT_YEARS, NUSASTAT_SERIES.pendudukJuta, { judul: 'Jumlah penduduk Indonesia 2015 sampai 2024', satuan: 'juta jiwa', desimal: 1, sumber: 'BPS — Proyeksi Penduduk dan Sensus Penduduk 2020' }) +
    viewSumber('BPS — Proyeksi Penduduk dan Sensus Penduduk 2020') +
    '<div class="kotak-catatan">Penduduk Indonesia bertambah sekitar 3 juta jiwa per tahun. ' +
    'Pada 2024, lebih dari separuh penduduk tinggal di Pulau Jawa — Jawa Barat, Jawa Timur, dan Jawa Tengah ' +
    'menjadi tiga provinsi terpadat.</div></div>' +
    '<div class="kartu"><h3>Piramida penduduk 2024</h3>' +
    chartPiramida(NUSASTAT_PIRAMIDA_2024, { sumber: 'BPS, estimasi 2024' }) +
    '<p class="subjudul">Bentuk piramida yang melebar di usia muda menunjukkan Indonesia masih menikmati bonus demografi: ' +
    'penduduk usia produktif jauh lebih banyak daripada anak-anak dan lansia.</p></div>' +
    '<div class="kartu"><h3>Kepadatan menurut provinsi</h3>' +
    '<p>Lima provinsi terpadat 2024: ' +
    NUSASTAT_PROVINSI.slice().sort(function (a, b) { return b.penduduk - a.penduduk; }).slice(0, 5)
      .map(function (p) { return '<strong>' + viewEsc(p.nama) + '</strong> ' + viewAngka(p.penduduk, 2) + ' jt'; }).join(' · ') + '.</p>' +
    '<p><a class="tombol" href="#/provinsi">Buka tabel 38 provinsi</a> ' +
    '<button class="tombol tombol-sekunder" data-unduh="penduduk">Unduh CSV penduduk</button></p>' +
    viewSumber('BPS, estimasi 2024') + '</div>';
}

/* ================= EKONOMI ================= */
function viewEkonomi() {
  const t = NUSASTAT_STATE.tahun;
  const tumbuh = nusastatNilaiPadaTahun('pertumbuhanPdbPersen', t);
  const pdbKapita = nusastatNilaiPadaTahun('pdbPerKapitaJutaRp', t);
  const inflasi = nusastatNilaiPadaTahun('inflasiPersen', t);
  const ekspor = nusastatNilaiPadaTahun('eksporMiliarUsd', t);
  const impor = nusastatNilaiPadaTahun('imporMiliarUsd', t);
  const surplus = ekspor - impor;
  const tipe = NUSASTAT_STATE.tipeGrafikPdb;

  return '<h2>Ekonomi</h2><p class="subjudul">Pertumbuhan, harga, dan perdagangan luar negeri.</p>' +
    '<div class="kpi-grid">' +
    viewKartuKpi('Pertumbuhan PDB ' + t, viewAngka(tumbuh, 2) + ' <span>%</span>', viewDelta('pertumbuhanPdbPersen', t, 'poin'), 'BPS, ' + t) +
    viewKartuKpi('PDB per kapita ' + t, 'Rp ' + viewAngka(pdbKapita, 1) + ' <span>juta</span>', viewDelta('pdbPerKapitaJutaRp', t, 'juta Rp'), 'BPS, ' + t) +
    viewKartuKpi('Inflasi ' + t, viewAngka(inflasi, 2) + ' <span>%</span>', viewDelta('inflasiPersen', t, 'poin'), 'BPS, Desember ' + t) +
    viewKartuKpi('Ekspor ' + t, 'US$ ' + viewAngka(ekspor, 1) + ' <span>miliar</span>', viewDelta('eksporMiliarUsd', t, 'miliar USD'), 'BPS, ' + t) +
    viewKartuKpi('Impor ' + t, 'US$ ' + viewAngka(impor, 1) + ' <span>miliar</span>', viewDelta('imporMiliarUsd', t, 'miliar USD'), 'BPS, ' + t) +
    viewKartuKpi('Neraca perdagangan ' + t, 'US$ ' + viewAngka(surplus, 1) + ' <span>miliar</span>', null, surplus >= 0 ? 'Surplus · BPS, ' + t : 'Defisit · BPS, ' + t) +
    '</div>' +
    '<div class="kartu"><div class="kepala-kartu"><h3 style="margin:0">Pertumbuhan PDB 2015–2024</h3><div class="kelompok-tombol">' +
    '<button class="tombol tombol-kecil' + (tipe === 'garis' ? ' aktif' : '') + '" data-tipe-grafik="garis">Garis</button>' +
    '<button class="tombol tombol-kecil' + (tipe === 'batang' ? ' aktif' : '') + '" data-tipe-grafik="batang">Batang</button>' +
    viewPemilihTahun() + '</div></div>' +
    '<div id="grafik-pdb">' + chartTren(NUSASTAT_YEARS, NUSASTAT_SERIES.pertumbuhanPdbPersen, { judul: 'Pertumbuhan PDB Indonesia 2015 sampai 2024', satuan: 'persen', desimal: 2, tipe: tipe, sumber: 'BPS — PDB Indonesia Triwulanan' }) + '</div>' +
    viewSumber('BPS — PDB Indonesia Triwulanan') +
    '<div class="kotak-catatan">Ekonomi terkontraksi 2,07% pada 2020 saat pandemi, lalu pulih: 3,70% (2021), ' +
    '5,31% (2022), 5,05% (2023), dan 5,03% (2024). Konsumsi rumah tangga dan industri pengolahan menjadi penopang utama.</div></div>' +
    '<div class="grid-dua"><div class="kartu"><h3>Inflasi tahunan 2015–2024</h3>' +
    chartTren(NUSASTAT_YEARS, NUSASTAT_SERIES.inflasiPersen, { judul: 'Inflasi tahunan Indonesia 2015 sampai 2024', satuan: 'persen, Desember y-on-y', desimal: 2, warna: '#d98a1f', sumber: 'BPS — Berita Resmi Statistik' }) +
    viewSumber('BPS — Berita Resmi Statistik') + '</div>' +
    '<div class="kartu"><h3>Ekspor vs impor 2015–2024</h3>' +
    chartDuaGaris(NUSASTAT_YEARS, NUSASTAT_SERIES.eksporMiliarUsd, NUSASTAT_SERIES.imporMiliarUsd, { judul: 'Ekspor dan impor Indonesia 2015 sampai 2024', labelA: 'Ekspor', labelB: 'Impor' }) +
    viewSumber('BPS — Perkembangan Ekspor dan Impor') + '</div></div>' +
    '<div class="kartu"><h3>PDB menurut lapangan usaha, 2024</h3>' +
    chartBatangKategori(NUSASTAT_SEKTOR_PDB_2024.map(function (s) { return { label: s.sektor, nilai: s.pangsa }; }), { judul: 'Pangsa PDB menurut lapangan usaha 2024', sumber: 'BPS, 2024' }) +
    '<p><button class="tombol tombol-sekunder" data-unduh="pdb">Unduh CSV PDB</button> ' +
    '<button class="tombol tombol-sekunder" data-unduh="perdagangan">Unduh CSV perdagangan</button></p></div>';
}

/* ================= KETENAGAKERJAAN ================= */
function viewKetenagakerjaan() {
  const t = NUSASTAT_STATE.tahun;
  const tpt = nusastatNilaiPadaTahun('tptPersen', t);
  const tpak = nusastatNilaiPadaTahun('tpakPersen', t);

  return '<h2>Ketenagakerjaan</h2><p class="subjudul">Siapa bekerja, di mana, dan berapa yang masih mencari kerja.</p>' +
    '<div class="kpi-grid">' +
    viewKartuKpi('TPT ' + t, viewAngka(tpt, 2) + ' <span>%</span>', viewDelta('tptPersen', t, 'poin'), 'BPS, Agustus ' + t) +
    viewKartuKpi('TPAK ' + t, viewAngka(tpak, 1) + ' <span>%</span>', viewDelta('tpakPersen', t, 'poin'), 'BPS, Agustus ' + t) +
    viewKartuKpi('Sektor terbesar', 'Pertanian', null, '28,2% pekerja · BPS, Agustus 2024') +
    '</div>' +
    '<div class="grid-dua"><div class="kartu"><h3>Tingkat pengangguran terbuka 2015–2024</h3>' +
    chartTren(NUSASTAT_YEARS, NUSASTAT_SERIES.tptPersen, { judul: 'Tingkat pengangguran terbuka 2015 sampai 2024', satuan: 'persen, Agustus', desimal: 2, warna: '#b3402f', sumber: 'BPS — Keadaan Ketenagakerjaan Indonesia' }) +
    viewSumber('BPS — Keadaan Ketenagakerjaan Indonesia') +
    '<div class="kotak-catatan">TPT melonjak ke 7,07% pada Agustus 2020 saat pandemi, lalu turun bertahap hingga ' +
    '4,91% pada Agustus 2024 — terendah dalam satu dekade terakhir.</div></div>' +
    '<div class="kartu"><h3>Tingkat partisipasi angkatan kerja 2015–2024</h3>' +
    chartTren(NUSASTAT_YEARS, NUSASTAT_SERIES.tpakPersen, { judul: 'Tingkat partisipasi angkatan kerja 2015 sampai 2024', satuan: 'persen, Agustus', desimal: 1, warna: '#2f6fb2', sumber: 'BPS — Keadaan Ketenagakerjaan Indonesia' }) +
    viewSumber('BPS — Keadaan Ketenagakerjaan Indonesia') + '</div></div>' +
    '<div class="kartu"><h3>Sebaran penduduk bekerja menurut lapangan usaha, Agustus 2024</h3>' +
    chartDonat(NUSASTAT_SEKTOR_KERJA_2024.map(function (s) { return { label: s.sektor, nilai: s.pangsa }; }), { judul: 'Sebaran penduduk bekerja menurut lapangan usaha', tengah: 'pekerja', sumber: 'BPS — Keadaan Ketenagakerjaan Indonesia, Agustus 2024' }) +
    viewSumber('BPS — Keadaan Ketenagakerjaan Indonesia, Agustus 2024') +
    '<p><button class="tombol tombol-sekunder" data-unduh="ketenagakerjaan">Unduh CSV ketenagakerjaan</button></p></div>';
}

/* ================= KESEJAHTERAAN ================= */
function viewKesejahteraan() {
  const t = NUSASTAT_STATE.tahun;
  const miskin = nusastatNilaiPadaTahun('kemiskinanPersen', t);
  const gini = nusastatNilaiPadaTahun('gini', t);
  const ipm = nusastatNilaiPadaTahun('ipm', t);
  const tab = NUSASTAT_STATE.tabKesejahteraan;

  let grafik = '';
  if (tab === 'kemiskinan') {
    grafik = chartTren(NUSASTAT_YEARS, NUSASTAT_SERIES.kemiskinanPersen, { judul: 'Tingkat kemiskinan 2015 sampai 2024', satuan: 'persen, September', desimal: 2, warna: '#b3402f', sumber: 'BPS — Profil Kemiskinan di Indonesia' });
  } else if (tab === 'gini') {
    grafik = chartTren(NUSASTAT_YEARS, NUSASTAT_SERIES.gini, { judul: 'Rasio gini 2015 sampai 2024', satuan: 'rasio, September', desimal: 3, warna: '#d98a1f', sumber: 'BPS — Profil Kemiskinan di Indonesia' });
  } else {
    grafik = chartTren(NUSASTAT_YEARS, NUSASTAT_SERIES.ipm, { judul: 'Indeks Pembangunan Manusia 2015 sampai 2024', satuan: 'skor IPM', desimal: 2, warna: '#0b6e5d', sumber: 'BPS — Indeks Pembangunan Manusia' });
  }

  const termiskin = NUSASTAT_PROVINSI.slice().sort(function (a, b) { return b.kemiskinan - a.kemiskinan; }).slice(0, 5);

  return '<h2>Kesejahteraan</h2><p class="subjudul">Kemiskinan, ketimpangan, dan pembangunan manusia.</p>' +
    '<div class="kpi-grid">' +
    viewKartuKpi('Penduduk miskin ' + t, viewAngka(miskin, 2) + ' <span>%</span>', viewDelta('kemiskinanPersen', t, 'poin'), 'BPS, September ' + t) +
    viewKartuKpi('Rasio Gini ' + t, viewAngka(gini, 3), viewDelta('gini', t, 'poin'), 'BPS, September ' + t) +
    viewKartuKpi('IPM ' + t, viewAngka(ipm, 2), viewDelta('ipm', t, 'poin'), 'BPS, ' + t) +
    '</div>' +
    '<div class="kartu"><div class="tab" role="tablist">' +
    '<button role="tab" data-tab="kemiskinan"' + (tab === 'kemiskinan' ? ' class="aktif"' : '') + '>Kemiskinan</button>' +
    '<button role="tab" data-tab="gini"' + (tab === 'gini' ? ' class="aktif"' : '') + '>Rasio Gini</button>' +
    '<button role="tab" data-tab="ipm"' + (tab === 'ipm' ? ' class="aktif"' : '') + '>IPM</button>' +
    viewPemilihTahun() + '</div>' +
    '<div id="grafik-kesejahteraan">' + grafik + '</div>' +
    viewSumber('BPS — Profil Kemiskinan di Indonesia dan Indeks Pembangunan Manusia') +
    '<div class="kotak-catatan">Kemiskinan turun dari 11,13% (2015) menjadi 8,57% (September 2024). ' +
    'IPM naik dari 69,55 menjadi 75,02 pada periode yang sama — Indonesia masuk kategori pembangunan manusia tinggi.</div></div>' +
    '<div class="kartu"><h3>Lima provinsi dengan kemiskinan tertinggi, 2024</h3><ol style="margin:0;padding-left:20px">' +
    termiskin.map(function (p) { return '<li><strong>' + viewEsc(p.nama) + '</strong> — ' + viewAngka(p.kemiskinan, 1) + '% penduduk miskin (IPM ' + viewAngka(p.ipm, 1) + ')</li>'; }).join('') +
    '</ol>' + viewSumber('BPS, September 2024 (kemiskinan) dan 2024 (IPM)') +
    '<p><button class="tombol tombol-sekunder" data-unduh="kemiskinan">Unduh CSV kemiskinan</button></p></div>';
}

/* ================= PENDIDIKAN & KESEHATAN ================= */
function viewPendidikanKesehatan() {
  const t = NUSASTAT_STATE.tahun;
  const aHH = nusastatNilaiPadaTahun('harapanHidupTahun', t);
  const rls = nusastatNilaiPadaTahun('lamaSekolahTahun', t);
  const stunting = NUSASTAT_STUNTING[NUSASTAT_STUNTING.length - 1];

  return '<h2>Pendidikan &amp; Kesehatan</h2><p class="subjudul">Harapan hidup, lama sekolah, dan gizi balita.</p>' +
    '<div class="kpi-grid">' +
    viewKartuKpi('Harapan hidup ' + t, viewAngka(aHH, 1) + ' <span>tahun</span>', viewDelta('harapanHidupTahun', t, 'tahun'), 'BPS, ' + t) +
    viewKartuKpi('Rata-rata lama sekolah ' + t, viewAngka(rls, 2) + ' <span>tahun</span>', viewDelta('lamaSekolahTahun', t, 'tahun'), 'BPS, ' + t) +
    viewKartuKpi('Stunting balita 2024', viewAngka(stunting.nilai, 1) + ' <span>%</span>', null, 'Kemenkes — SSGI 2024') +
    '</div>' +
    '<div class="grid-dua"><div class="kartu"><h3>Harapan hidup 2015–2024</h3>' +
    chartTren(NUSASTAT_YEARS, NUSASTAT_SERIES.harapanHidupTahun, { judul: 'Angka harapan hidup 2015 sampai 2024', satuan: 'tahun', desimal: 1, warna: '#2f6fb2', sumber: 'BPS — Indeks Pembangunan Manusia' }) +
    viewSumber('BPS — Indeks Pembangunan Manusia') + '</div>' +
    '<div class="kartu"><h3>Rata-rata lama sekolah 2015–2024</h3>' +
    chartTren(NUSASTAT_YEARS, NUSASTAT_SERIES.lamaSekolahTahun, { judul: 'Rata-rata lama sekolah 2015 sampai 2024', satuan: 'tahun', desimal: 2, warna: '#6a4c93', sumber: 'BPS — Indeks Pembangunan Manusia' }) +
    viewSumber('BPS — Indeks Pembangunan Manusia') + '</div></div>' +
    '<div class="kartu"><h3>Prevalensi stunting balita</h3>' +
    chartTren(NUSASTAT_STUNTING.map(function (d) { return d.tahun; }), NUSASTAT_STUNTING.map(function (d) { return d.nilai; }), { judul: 'Prevalensi stunting balita 2019 sampai 2024', satuan: 'persen', desimal: 1, warna: '#b3402f', sumber: 'Kemenkes — Survei Status Gizi Indonesia (SSGI)' }) +
    viewSumber('Kemenkes — Survei Status Gizi Indonesia (SSGI)') +
    '<div class="kotak-catatan">Stunting turun dari 27,7% (2019) menjadi 19,8% (2024). ' +
    'Target nasional: di bawah 14% pada 2024 belum tercapai, dan upaya penurunan terus dilanjutkan.</div>' +
    '<p><button class="tombol tombol-sekunder" data-unduh="pendidikan-kesehatan">Unduh CSV pendidikan &amp; kesehatan</button></p></div>';
}

/* ================= PROVINSI ================= */
function provinsiTersaring() {
  const cari = NUSASTAT_STATE.cariProvinsi.trim().toLowerCase();
  let daftar = NUSASTAT_PROVINSI.filter(function (p) {
    return !cari || p.nama.toLowerCase().indexOf(cari) >= 0;
  });
  const s = NUSASTAT_STATE.sortProvinsi;
  daftar = daftar.slice().sort(function (a, b) {
    const va = a[s.kolom];
    const vb = b[s.kolom];
    if (typeof va === 'string') return va.localeCompare(vb, 'id') * s.arah;
    return (va - vb) * s.arah;
  });
  return daftar;
}

function provinsiBarisHtml(daftar) {
  return daftar.map(function (p) {
    return '<tr><td>' + viewEsc(p.nama) + '</td>' +
      '<td class="angka">' + viewAngka(p.penduduk, 2) + '</td>' +
      '<td class="angka">' + viewAngka(p.kemiskinan, 1) + '</td>' +
      '<td class="angka">' + viewAngka(p.ipm, 1) + '</td>' +
      '<td class="angka">' + viewAngka(p.pdrbPerKapita, 1) + '</td></tr>';
  }).join('');
}

function provinsiKepalaHtml() {
  const kolom = [
    { kunci: 'nama', label: 'Provinsi' },
    { kunci: 'penduduk', label: 'Penduduk (juta)' },
    { kunci: 'kemiskinan', label: 'Kemiskinan (%)' },
    { kunci: 'ipm', label: 'IPM' },
    { kunci: 'pdrbPerKapita', label: 'PDRB/kapita (jt Rp)' },
  ];
  const s = NUSASTAT_STATE.sortProvinsi;
  return '<tr>' + kolom.map(function (k) {
    const panah = s.kolom === k.kunci ? (s.arah === 1 ? ' ▲' : ' ▼') : '';
    const kelas = k.kunci === 'nama' ? '' : ' class="angka"';
    return '<th' + kelas + '><button data-sort="' + k.kunci + '">' + k.label + panah + '</button></th>';
  }).join('') + '</tr>';
}

function viewProvinsi() {
  const daftar = provinsiTersaring();
  const totalPenduduk = NUSASTAT_PROVINSI.reduce(function (s, p) { return s + p.penduduk; }, 0);

  return '<h2>Provinsi</h2><p class="subjudul">Perbandingan 38 provinsi: penduduk, kemiskinan, IPM, dan PDRB per kapita. ' +
    'Klik judul kolom untuk mengurutkan, ketik di kotak cari untuk menyaring.</p>' +
    '<div class="kpi-grid">' +
    viewKartuKpi('Jumlah provinsi', '38', null, 'BPS, 2024') +
    viewKartuKpi('Total penduduk', viewAngka(totalPenduduk, 1) + ' <span>juta</span>', null, 'BPS, estimasi 2024') +
    viewKartuKpi('IPM tertinggi', 'DKI Jakarta', null, 'IPM 84,2 · BPS, 2024') +
    '</div>' +
    '<div class="baris-alat"><input id="cari-provinsi" class="input-cari" type="search" placeholder="Cari provinsi, mis. Jawa…" value="' + viewEsc(NUSASTAT_STATE.cariProvinsi) + '" aria-label="Cari provinsi">' +
    '<span class="hasil-cari" id="hasil-cari">' + daftar.length + ' dari 38 provinsi</span>' +
    '<a class="tombol tombol-sekunder tombol-kecil" href="#/bandingkan">Bandingkan dua provinsi ⇄</a>' +
    '<button class="tombol tombol-sekunder tombol-kecil" data-unduh="penduduk">Unduh CSV</button></div>' +
    '<div class="tabel-bungkus"><table class="tabel"><thead id="kepala-provinsi">' + provinsiKepalaHtml() + '</thead>' +
    '<tbody id="badan-provinsi">' + provinsiBarisHtml(daftar) + '</tbody></table></div>' +
    viewSumber('BPS — Statistik Indonesia 2025; angka provinsi estimasi 2024, dibulatkan');
}

/* ================= PUBLIKASI ================= */
function viewPublikasi() {
  const totalBaris = NUSASTAT_PUBLIKASI.reduce(function (s, p) { return s + p.baris; }, 0);
  return '<h2>Publikasi</h2><p class="subjudul">Rilis statistik terbaru. Setiap tabel bisa diunduh sebagai CSV untuk dipakai ulang.</p>' +
    '<div class="kartu"><p style="margin-top:0"><strong>' + NUSASTAT_PUBLIKASI.length + ' rilis · ' + totalBaris +
    ' baris data · 2015–2024 · semua bersumber BPS dan Kemenkes.</strong> ' +
    'Klik "Unduh CSV" pada rilis mana pun: berkasnya dibangkitkan dari angka yang tampil di situs ini.</p>' +
    '<ul class="daftar-rilis">' +
    NUSASTAT_PUBLIKASI.map(function (p) {
      return '<li><div><div class="judul-rilis">' + viewEsc(p.judul) + '</div>' +
        '<div class="meta-rilis">' + viewEsc(p.tanggal) + ' · ' + viewEsc(p.sumber) + ' · ' + p.baris + ' baris data</div></div>' +
        '<button class="tombol tombol-sekunder tombol-kecil" data-unduh="' + p.id + '">Unduh CSV</button></li>';
    }).join('') + '</ul></div>' +
    '<div class="kotak-catatan">Semua berkas CSV dibangkitkan langsung dari data yang tampil di situs ini — ' +
    'angka yang Anda unduh sama dengan angka yang Anda lihat. Format: koma sebagai pemisah, koma desimal mengikuti angka Indonesia.</div>';
}

/* ================= METODOLOGI ================= */
function viewMetodologi() {
  return '<h2>Metodologi</h2><p class="subjudul">Dari mana angka-angka di situs ini berasal, dan apa artinya.</p>' +
    '<div class="kartu"><h3>Sumber data</h3>' +
    '<p>Seluruh angka di situs ini berasal dari publikasi <strong>Badan Pusat Statistik (BPS)</strong> — ' +
    'Statistik Indonesia, Berita Resmi Statistik, PDB Indonesia Triwulanan, Keadaan Ketenagakerjaan Indonesia, ' +
    'Profil Kemiskinan di Indonesia, dan Indeks Pembangunan Manusia — serta Survei Status Gizi Indonesia (SSGI) ' +
    'Kementerian Kesehatan untuk angka stunting. Angka provinsi adalah estimasi 2024 yang dibulatkan ke satu desimal.</p>' +
    '<h3>Catatan penting</h3><ul>' +
    '<li>Angka kemiskinan dan rasio Gini memakai kondisi September; TPT dan TPAK memakai kondisi Agustus.</li>' +
    '<li>Inflasi memakai angka Desember year-on-year.</li>' +
    '<li>Jumlah penduduk 2020 berasal dari Sensus Penduduk; tahun lain memakai proyeksi penduduk BPS.</li>' +
    '<li>Karena pembulatan, jumlah pangsa sektoral dapat berbeda 0,1 poin dari 100%.</li>' +
    '</ul></div>' +
    '<div class="kartu"><h3>Daftar publikasi sumber</h3>' +
    '<p class="subjudul">Setiap angka di situs ini bisa dilacak ke salah satu publikasi berikut.</p>' +
    '<div class="tabel-bungkus"><table class="tabel"><thead><tr><th>Publikasi</th><th>Penerbit</th><th>Rilis</th><th class="angka">Baris</th></tr></thead><tbody>' +
    NUSASTAT_PUBLIKASI.map(function (p) {
      return '<tr><td>' + viewEsc(p.judul) + '</td><td>' + viewEsc(p.sumber) + '</td><td>' + viewEsc(p.tanggal) + '</td><td class="angka">' + p.baris + '</td></tr>';
    }).join('') +
    '<tr><td>Survei Status Gizi Indonesia (SSGI): prevalensi stunting balita, 2019–2024</td><td>Kemenkes — SSGI</td><td>20 Nov 2024</td><td class="angka">5</td></tr>' +
    '</tbody></table></div></div>' +
    '<div class="kartu"><h3>Definisi</h3><dl class="daftar-definisi">' +
    '<dt>TPT — Tingkat Pengangguran Terbuka</dt><dd>Persentase penganggur terhadap angkatan kerja.</dd>' +
    '<dt>TPAK — Tingkat Partisipasi Angkatan Kerja</dt><dd>Persentase penduduk usia kerja yang termasuk angkatan kerja.</dd>' +
    '<dt>IPM — Indeks Pembangunan Manusia</dt><dd>Skor 0–100 dari kesehatan, pendidikan, dan standar hidup layak.</dd>' +
    '<dt>Rasio Gini</dt><dd>Ukuran ketimpangan pengeluaran, 0 (merata sempurna) sampai 1 (timpang sempurna).</dd>' +
    '<dt>PDB per kapita</dt><dd>Nilai tambah yang dihasilkan per penduduk dalam setahun, harga berlaku.</dd>' +
    '<dt>Stunting</dt><dd>Balita dengan tinggi badan di bawah standar usianya (pendek kronis).</dd>' +
    '</dl></div>' +
    '<div class="kartu"><h3>Tentang situs ini</h3>' +
    '<p><strong>Portal Statistik Nusantara (NusaStat)</strong> adalah situs statistik orisinal yang dibangun ' +
    'sebagai entri kompetisi — bukan situs resmi BPS dan tidak berafiliasi dengan BPS. Seluruh berkasnya statis, ' +
    'tanpa permintaan jaringan: grafik digambar sebagai SVG dari data yang tersimpan di situs ini sendiri.</p></div>';
}
