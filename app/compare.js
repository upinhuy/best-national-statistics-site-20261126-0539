/* compare.js — alat banding dua provinsi NusaStat.
   Satu job jelas: mengambil dua provinsi dari data.js dan menyusun
   perbandingannya berdampingan (tabel, batang berpasangan, ringkasan).
   Tidak merender halaman sendiri; viewBandingkan di views.js yang memanggilnya. */
'use strict';

/* Empat indikator yang dibandingkan. lebihBaik 'besar' berarti angka yang
   lebih besar yang unggul; 'kecil' berarti angka yang lebih kecil yang unggul
   (tingkat kemiskinan). */
const NUSASTAT_BANDING_INDIKATOR = [
  { kunci: 'penduduk', label: 'Penduduk', satuan: 'juta jiwa', desimal: 2, lebihBaik: 'besar' },
  { kunci: 'kemiskinan', label: 'Tingkat kemiskinan', satuan: '%', desimal: 1, lebihBaik: 'kecil' },
  { kunci: 'ipm', label: 'IPM', satuan: '', desimal: 1, lebihBaik: 'besar' },
  { kunci: 'pdrbPerKapita', label: 'PDRB per kapita', satuan: 'juta Rp', desimal: 1, lebihBaik: 'besar' },
];

/* Cari provinsi berdasarkan nama; kembalikan null bila tidak ada. */
function compareCariProvinsi(nama) {
  for (let i = 0; i < NUSASTAT_PROVINSI.length; i++) {
    if (NUSASTAT_PROVINSI[i].nama === nama) return NUSASTAT_PROVINSI[i];
  }
  return null;
}

/* Opsi <select> berisi 38 provinsi, diurutkan menurut nama. */
function compareOpsiHtml(terpilih) {
  const urut = NUSASTAT_PROVINSI.slice().sort(function (a, b) {
    return a.nama.localeCompare(b.nama, 'id');
  });
  return urut.map(function (p) {
    return '<option value="' + viewEsc(p.nama) + '"' + (p.nama === terpilih ? ' selected' : '') + '>' + viewEsc(p.nama) + '</option>';
  }).join('');
}

/* Satu baris perbandingan per indikator: nilai kedua provinsi, selisih,
   dan siapa yang unggul ('a', 'b', atau null bila seri). */
function compareBaris(a, b) {
  return NUSASTAT_BANDING_INDIKATOR.map(function (ind) {
    const va = a[ind.kunci];
    const vb = b[ind.kunci];
    let pemenang = null;
    if (va !== vb) {
      if (ind.lebihBaik === 'besar') pemenang = va > vb ? 'a' : 'b';
      else pemenang = va < vb ? 'a' : 'b';
    }
    return { indikator: ind, va: va, vb: vb, selisih: va - vb, pemenang: pemenang };
  });
}

/* Kalimat ringkasan: siapa unggul pada berapa indikator, dan pada apa. */
function compareRingkasanHtml(a, b) {
  if (a.nama === b.nama) {
    return '<p class="banding-ringkasan">Kedua pilihan masih provinsi yang sama — ' +
      'pilih provinsi kedua yang berbeda untuk melihat perbandingannya.</p>';
  }
  const baris = compareBaris(a, b);
  const menangA = baris.filter(function (r) { return r.pemenang === 'a'; }).length;
  const menangB = baris.filter(function (r) { return r.pemenang === 'b'; }).length;
  const unggul = menangA > menangB ? a.nama : (menangB > menangA ? b.nama : null);
  let kalimat;
  if (unggul === null) {
    kalimat = '<strong>' + viewEsc(a.nama) + '</strong> dan <strong>' + viewEsc(b.nama) +
      '</strong> berimbang: masing-masing unggul pada 2 dari 4 indikator.';
  } else {
    const jumlah = Math.max(menangA, menangB);
    const kalah = unggul === a.nama ? b.nama : a.nama;
    kalimat = '<strong>' + viewEsc(unggul) + '</strong> unggul pada ' + jumlah +
      ' dari 4 indikator atas <strong>' + viewEsc(kalah) + '</strong>.';
  }
  const rincian = baris.map(function (r) {
    if (r.pemenang === null) return r.indikator.label + ' seri';
    const nama = r.pemenang === 'a' ? a.nama : b.nama;
    return r.indikator.label + ': ' + nama;
  }).join(' · ');
  return '<p class="banding-ringkasan">' + kalimat + '</p>' +
    '<p class="subjudul">Unggul per indikator — ' + viewEsc(rincian) + '.</p>';
}

/* Tabel perbandingan: nilai kedua provinsi, selisih, dan kolom pemenang. */
function compareTabelHtml(a, b) {
  const baris = compareBaris(a, b);
  let html = '<table class="tabel banding-tabel"><thead><tr>' +
    '<th>Indikator</th><th class="angka">' + viewEsc(a.nama) + '</th>' +
    '<th class="angka">' + viewEsc(b.nama) + '</th><th class="angka">Selisih</th><th>Unggul</th></tr></thead><tbody>';
  baris.forEach(function (r) {
    const ind = r.indikator;
    const tanda = r.selisih > 0 ? '+' : '';
    const namaMenang = r.pemenang === 'a' ? a.nama : (r.pemenang === 'b' ? b.nama : 'Seri');
    html += '<tr><td>' + viewEsc(ind.label) + (ind.satuan ? ' (' + viewEsc(ind.satuan) + ')' : '') + '</td>' +
      '<td class="angka' + (r.pemenang === 'a' ? ' menang' : '') + '">' + viewAngka(r.va, ind.desimal) + '</td>' +
      '<td class="angka' + (r.pemenang === 'b' ? ' menang' : '') + '">' + viewAngka(r.vb, ind.desimal) + '</td>' +
      '<td class="angka">' + tanda + viewAngka(r.selisih, ind.desimal) + '</td>' +
      '<td>' + viewEsc(namaMenang) + '</td></tr>';
  });
  html += '</tbody></table>';
  return html;
}

/* Batang berpasangan per indikator: dua batang (teal untuk A, amber untuk B),
   diskalakan terhadap nilai terbesar dari keduanya. */
function compareGrafikHtml(a, b) {
  const baris = compareBaris(a, b);
  let html = '<div class="banding-grafik">';
  baris.forEach(function (r) {
    const ind = r.indikator;
    const maks = Math.max(r.va, r.vb);
    const persenA = maks > 0 ? (r.va / maks) * 100 : 0;
    const persenB = maks > 0 ? (r.vb / maks) * 100 : 0;
    html += '<div class="banding-batang"><div class="banding-label">' + viewEsc(ind.label) +
      (ind.satuan ? ' (' + viewEsc(ind.satuan) + ')' : '') + '</div>' +
      '<div class="banding-baris"><span class="banding-nama">' + viewEsc(a.nama) + '</span>' +
      '<span class="banding-rel"><span class="banding-isi banding-a" style="width:' + persenA.toFixed(1) + '%"></span></span>' +
      '<span class="banding-nilai">' + viewAngka(r.va, ind.desimal) + '</span></div>' +
      '<div class="banding-baris"><span class="banding-nama">' + viewEsc(b.nama) + '</span>' +
      '<span class="banding-rel"><span class="banding-isi banding-b" style="width:' + persenB.toFixed(1) + '%"></span></span>' +
      '<span class="banding-nilai">' + viewAngka(r.vb, ind.desimal) + '</span></div></div>';
  });
  html += '</div>';
  return html;
}

/* Seluruh isi hasil banding: ringkasan, tabel, lalu batang berpasangan. */
function compareHasilHtml(a, b) {
  return compareRingkasanHtml(a, b) +
    compareTabelHtml(a, b) +
    '<h3 style="margin-top:18px">Batang per indikator</h3>' +
    compareGrafikHtml(a, b);
}

/* Baris CSV untuk unduhan perbandingan dua provinsi. */
function compareCsv(a, b) {
  const baris = [['Indikator', a.nama, b.nama, 'Selisih']];
  compareBaris(a, b).forEach(function (r) {
    baris.push([r.indikator.label + (r.indikator.satuan ? ' (' + r.indikator.satuan + ')' : ''), r.va, r.vb, r.selisih]);
  });
  return baris;
}
