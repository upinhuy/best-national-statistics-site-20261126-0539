/* main.js — routing hash + penghubung semua kontrol situs NusaStat. */
'use strict';

const NUSASTAT_RUTE = {
  '/': { judul: 'Beranda', render: viewBeranda },
  '/penduduk': { judul: 'Penduduk', render: viewPenduduk },
  '/ekonomi': { judul: 'Ekonomi', render: viewEkonomi },
  '/ketenagakerjaan': { judul: 'Ketenagakerjaan', render: viewKetenagakerjaan },
  '/kesejahteraan': { judul: 'Kesejahteraan', render: viewKesejahteraan },
  '/pendidikan-kesehatan': { judul: 'Pendidikan & Kesehatan', render: viewPendidikanKesehatan },
  '/provinsi': { judul: 'Provinsi', render: viewProvinsi },
  '/bandingkan': { judul: 'Bandingkan Provinsi', render: viewBandingkan },
  '/publikasi': { judul: 'Publikasi', render: viewPublikasi },
  '/metodologi': { judul: 'Metodologi', render: viewMetodologi },
};

function nusastatRuteAktif() {
  const hash = window.location.hash || '#/';
  const jalur = hash.slice(1) || '/';
  return NUSASTAT_RUTE[jalur] ? jalur : '/';
}

function nusastatRender() {
  const jalur = nusastatRuteAktif();
  const rute = NUSASTAT_RUTE[jalur];
  document.getElementById('konten').innerHTML = rute.render();
  document.title = rute.judul + ' — Portal Statistik Nusantara';
  const nav = document.getElementById('nav-utama');
  nav.querySelectorAll('a').forEach(function (a) {
    a.classList.toggle('aktif', a.getAttribute('href') === '#' + jalur);
  });
  nav.classList.remove('terbuka');
  window.scrollTo(0, 0);
  nusastatPasangKontrol();
}

/* Pasang semua kontrol di halaman yang sedang tampil. */
function nusastatPasangKontrol() {
  const konten = document.getElementById('konten');

  /* Pemilih tahun: ubah tahun lalu gambar ulang halaman. */
  const pilihTahun = document.getElementById('pilih-tahun');
  if (pilihTahun) {
    pilihTahun.addEventListener('change', function () {
      NUSASTAT_STATE.tahun = Number(pilihTahun.value);
      nusastatRender();
    });
  }

  /* Unduh CSV. */
  konten.querySelectorAll('[data-unduh]').forEach(function (tombol) {
    tombol.addEventListener('click', function () {
      const id = tombol.getAttribute('data-unduh');
      const jumlah = nusastatUnduhCsv(id, 'nusastat-' + id + '.csv');
      const labelAsli = tombol.textContent;
      tombol.textContent = 'Terunduh (' + jumlah + ' baris)';
      setTimeout(function () { tombol.textContent = labelAsli; }, 2500);
    });
  });

  /* Toggle jenis grafik PDB (garis / batang). */
  konten.querySelectorAll('[data-tipe-grafik]').forEach(function (tombol) {
    tombol.addEventListener('click', function () {
      NUSASTAT_STATE.tipeGrafikPdb = tombol.getAttribute('data-tipe-grafik');
      const wadah = document.getElementById('grafik-pdb');
      if (wadah) {
        wadah.innerHTML = chartTren(NUSASTAT_YEARS, NUSASTAT_SERIES.pertumbuhanPdbPersen, {
          judul: 'Pertumbuhan PDB Indonesia 2015 sampai 2024',
          satuan: 'persen', desimal: 2, tipe: NUSASTAT_STATE.tipeGrafikPdb,
        });
      }
      konten.querySelectorAll('[data-tipe-grafik]').forEach(function (b) {
        b.classList.toggle('aktif', b === tombol);
      });
    });
  });

  /* Tab kesejahteraan. */
  konten.querySelectorAll('[data-tab]').forEach(function (tombol) {
    tombol.addEventListener('click', function () {
      NUSASTAT_STATE.tabKesejahteraan = tombol.getAttribute('data-tab');
      const wadah = document.getElementById('grafik-kesejahteraan');
      if (wadah) {
        let grafik = '';
        const tab = NUSASTAT_STATE.tabKesejahteraan;
        if (tab === 'kemiskinan') {
          grafik = chartTren(NUSASTAT_YEARS, NUSASTAT_SERIES.kemiskinanPersen, { judul: 'Tingkat kemiskinan 2015 sampai 2024', satuan: 'persen, September', desimal: 2, warna: '#b3402f', sumber: 'BPS — Profil Kemiskinan di Indonesia' });
        } else if (tab === 'gini') {
          grafik = chartTren(NUSASTAT_YEARS, NUSASTAT_SERIES.gini, { judul: 'Rasio gini 2015 sampai 2024', satuan: 'rasio, September', desimal: 3, warna: '#d98a1f', sumber: 'BPS — Profil Kemiskinan di Indonesia' });
        } else {
          grafik = chartTren(NUSASTAT_YEARS, NUSASTAT_SERIES.ipm, { judul: 'Indeks Pembangunan Manusia 2015 sampai 2024', satuan: 'skor IPM', desimal: 2, warna: '#0b6e5d', sumber: 'BPS — Indeks Pembangunan Manusia' });
        }
        wadah.innerHTML = grafik;
      }
      konten.querySelectorAll('[data-tab]').forEach(function (b) {
        b.classList.toggle('aktif', b === tombol);
      });
    });
  });

  /* Tabel provinsi: cari + urutkan. */
  const cari = document.getElementById('cari-provinsi');
  if (cari) {
    cari.addEventListener('input', function () {
      NUSASTAT_STATE.cariProvinsi = cari.value;
      nusastatSegarkanTabelProvinsi();
    });
    cari.addEventListener('focus', function () {
      const akhir = cari.value.length;
      cari.setSelectionRange(akhir, akhir);
    });
  }
  konten.querySelectorAll('[data-sort]').forEach(function (tombol) {
    tombol.addEventListener('click', function () {
      const kolom = tombol.getAttribute('data-sort');
      const s = NUSASTAT_STATE.sortProvinsi;
      if (s.kolom === kolom) {
        s.arah = -s.arah;
      } else {
        s.kolom = kolom;
        s.arah = kolom === 'nama' ? 1 : -1;
      }
      nusastatSegarkanTabelProvinsi();
    });
  });

  /* Banding dua provinsi: pemilih, tukar, dan unduh CSV. */
  const pilihA = document.getElementById('banding-a');
  const pilihB = document.getElementById('banding-b');
  if (pilihA && pilihB) {
    pilihA.addEventListener('change', function () {
      NUSASTAT_STATE.bandingA = pilihA.value;
      nusastatSegarkanBanding();
    });
    pilihB.addEventListener('change', function () {
      NUSASTAT_STATE.bandingB = pilihB.value;
      nusastatSegarkanBanding();
    });
  }
  const tombolTukar = document.getElementById('banding-tukar');
  if (tombolTukar) {
    tombolTukar.addEventListener('click', function () {
      const sementara = NUSASTAT_STATE.bandingA;
      NUSASTAT_STATE.bandingA = NUSASTAT_STATE.bandingB;
      NUSASTAT_STATE.bandingB = sementara;
      nusastatRender();
    });
  }
  konten.querySelectorAll('[data-banding-unduh]').forEach(function (tombol) {
    tombol.addEventListener('click', function () {
      const a = compareCariProvinsi(NUSASTAT_STATE.bandingA);
      const b = compareCariProvinsi(NUSASTAT_STATE.bandingB);
      if (!a || !b) return;
      const baris = compareCsv(a, b);
      const csv = baris.map(function (r) {
        return r.map(function (sel) {
          const s = String(sel).replace(/"/g, '""');
          return s.indexOf(',') >= 0 || s.indexOf('"') >= 0 ? '"' + s + '"' : s;
        }).join(',');
      }).join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const tautan = document.createElement('a');
      tautan.href = url;
      tautan.download = 'nusastat-banding.csv';
      document.body.appendChild(tautan);
      tautan.click();
      tautan.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 500);
      const labelAsli = tombol.textContent;
      tombol.textContent = 'Terunduh (' + (baris.length - 1) + ' baris)';
      setTimeout(function () { tombol.textContent = labelAsli; }, 2500);
    });
  });
}

/* Gambar ulang hanya hasil banding, tanpa menggambar ulang pemilihnya. */
function nusastatSegarkanBanding() {
  const wadah = document.getElementById('banding-hasil');
  if (!wadah) return;
  const a = compareCariProvinsi(NUSASTAT_STATE.bandingA);
  const b = compareCariProvinsi(NUSASTAT_STATE.bandingB);
  if (!a || !b) return;
  wadah.innerHTML = compareHasilHtml(a, b);
}

function nusastatSegarkanTabelProvinsi() {
  const daftar = provinsiTersaring();
  const badan = document.getElementById('badan-provinsi');
  const kepala = document.getElementById('kepala-provinsi');
  const hasil = document.getElementById('hasil-cari');
  if (badan) badan.innerHTML = provinsiBarisHtml(daftar);
  if (kepala) kepala.innerHTML = provinsiKepalaHtml();
  if (hasil) hasil.textContent = daftar.length + ' dari 38 provinsi';
  /* Pasang ulang tombol urut setelah kepala tabel digambar ulang. */
  if (kepala) {
    kepala.querySelectorAll('[data-sort]').forEach(function (tombol) {
      tombol.addEventListener('click', function () {
        const kolom = tombol.getAttribute('data-sort');
        const s = NUSASTAT_STATE.sortProvinsi;
        if (s.kolom === kolom) {
          s.arah = -s.arah;
        } else {
          s.kolom = kolom;
          s.arah = kolom === 'nama' ? 1 : -1;
        }
        nusastatSegarkanTabelProvinsi();
      });
    });
  }
}

document.addEventListener('DOMContentLoaded', function () {
  const tombolMenu = document.getElementById('tombol-menu');
  const nav = document.getElementById('nav-utama');
  tombolMenu.addEventListener('click', function () {
    nav.classList.toggle('terbuka');
    tombolMenu.setAttribute('aria-expanded', nav.classList.contains('terbuka') ? 'true' : 'false');
  });
  window.addEventListener('hashchange', nusastatRender);
  nusastatRender();
});
