/* charts.js — grafik SVG murni, tanpa library.
   Setiap fungsi menerima data dan mengembalikan string SVG yang siap disisipkan. */
'use strict';

const CHART_WARNA = ['#0b6e5d', '#d98a1f', '#2f6fb2', '#b3402f', '#6a4c93', '#3d8a6d', '#8a6d3b', '#5b7a99'];

function chartEsc(teks) {
  return String(teks).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function chartFormat(nilai, desimal) {
  return Number(nilai).toLocaleString('id-ID', {
    minimumFractionDigits: desimal === undefined ? 1 : desimal,
    maximumFractionDigits: desimal === undefined ? 1 : desimal,
  });
}

/* Skala sumbu-Y yang rapi: bulatkan batas atas ke kelipatan langkah. */
function chartSkala(nilaiMaks, langkah) {
  let atas = Math.ceil(nilaiMaks / langkah) * langkah;
  if (atas <= 0) atas = langkah;
  return atas;
}

/* Grafik garis atau batang untuk satu deret tahunan.
   opsi: { judul, satuan, desimal, tipe: 'garis' | 'batang', warna, tinggi } */
function chartTren(tahun, nilai, opsi) {
  const o = opsi || {};
  const tipe = o.tipe || 'garis';
  const warna = o.warna || CHART_WARNA[0];
  const lebar = 640;
  const tinggi = o.tinggi || 260;
  const padKiri = 52;
  const padKanan = 16;
  const padAtas = 26;
  const padBawah = 46;
  const areaW = lebar - padKiri - padKanan;
  const areaH = tinggi - padAtas - padBawah;

  let min = Math.min.apply(null, nilai);
  let maks = Math.max.apply(null, nilai);
  if (min > 0 && min / maks > 0.7) min = 0;
  if (min > 0) min = Math.floor(min * 0.95);
  if (maks < 0) maks = 0;
  if (maks === min) maks = min + 1;
  const rentang = maks - min;

  function x(i) { return padKiri + (areaW * i) / (tahun.length - 1); }
  function y(v) { return padAtas + areaH - ((v - min) / rentang) * areaH; }

  let svg = '<svg viewBox="0 0 ' + lebar + ' ' + tinggi + '" role="img" aria-label="' + chartEsc(o.judul || 'Grafik tren') + '" class="chart-svg">';
  /* garis grid + label sumbu Y */
  const garisGrid = 4;
  for (let g = 0; g <= garisGrid; g++) {
    const v = min + (rentang * g) / garisGrid;
    const gy = y(v);
    svg += '<line x1="' + padKiri + '" y1="' + gy.toFixed(1) + '" x2="' + (lebar - padKanan) + '" y2="' + gy.toFixed(1) + '" class="chart-grid"/>';
    svg += '<text x="' + (padKiri - 8) + '" y="' + (gy + 4).toFixed(1) + '" text-anchor="end" class="chart-label">' + chartFormat(v, o.desimal) + '</text>';
  }
  /* label sumbu X */
  for (let i = 0; i < tahun.length; i++) {
    svg += '<text x="' + x(i).toFixed(1) + '" y="' + (tinggi - 24) + '" text-anchor="middle" class="chart-label">' + tahun[i] + '</text>';
  }
  if (tipe === 'batang') {
    const lebarBar = Math.min(34, (areaW / tahun.length) * 0.6);
    for (let i = 0; i < tahun.length; i++) {
      const bx = x(i) - lebarBar / 2;
      const by = y(Math.max(nilai[i], 0));
      const bh = Math.abs(y(nilai[i]) - y(0));
      const negatif = nilai[i] < 0;
      svg += '<rect x="' + bx.toFixed(1) + '" y="' + (negatif ? y(0) : by).toFixed(1) + '" width="' + lebarBar.toFixed(1) + '" height="' + Math.max(bh, 1).toFixed(1) + '" rx="3" fill="' + (negatif ? CHART_WARNA[3] : warna) + '"/>';
      const jangkar = i === 0 ? 'start' : (i === tahun.length - 1 ? 'end' : 'middle');
      const lx = i === 0 ? x(i) + 8 : (i === tahun.length - 1 ? x(i) - 8 : x(i));
      svg += '<text x="' + lx.toFixed(1) + '" y="' + (y(nilai[i]) - 6).toFixed(1) + '" text-anchor="' + jangkar + '" class="chart-nilai">' + chartFormat(nilai[i], o.desimal) + '</text>';
    }
  } else {
    let d = '';
    for (let i = 0; i < tahun.length; i++) {
      d += (i === 0 ? 'M' : 'L') + x(i).toFixed(1) + ' ' + y(nilai[i]).toFixed(1) + ' ';
    }
    svg += '<path d="' + d + '" fill="none" stroke="' + warna + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>';
    for (let i = 0; i < tahun.length; i++) {
      svg += '<circle cx="' + x(i).toFixed(1) + '" cy="' + y(nilai[i]).toFixed(1) + '" r="4" fill="#ffffff" stroke="' + warna + '" stroke-width="2.5"/>';
      const jangkar = i === 0 ? 'start' : (i === tahun.length - 1 ? 'end' : 'middle');
      const lx = i === 0 ? x(i) + 8 : (i === tahun.length - 1 ? x(i) - 8 : x(i));
      svg += '<text x="' + lx.toFixed(1) + '" y="' + (y(nilai[i]) - 10).toFixed(1) + '" text-anchor="' + jangkar + '" class="chart-nilai">' + chartFormat(nilai[i], o.desimal) + '</text>';
    }
  }
  if (o.satuan || o.sumber) {
    let ket = '';
    if (o.satuan) ket += 'Satuan: ' + chartEsc(o.satuan);
    if (o.sumber) ket += (ket ? ' · ' : '') + 'Sumber: ' + chartEsc(o.sumber);
    svg += '<text x="' + padKiri + '" y="' + (tinggi - 8) + '" class="chart-label">' + ket + '</text>';
  }
  svg += '</svg>';
  return svg;
}

/* Grafik batang horizontal untuk kategori (mis. pangsa sektoral). */
function chartBatangKategori(item, opsi) {
  const o = opsi || {};
  const warna = o.warna || CHART_WARNA[0];
  const lebar = 640;
  const barisTinggi = 34;
  const tinggi = item.length * barisTinggi + 44;
  const padKiri = 210;
  const padKanan = 56;
  const areaW = lebar - padKiri - padKanan;
  const maks = Math.max.apply(null, item.map(function (d) { return d.nilai; }));
  const atas = chartSkala(maks, 5);

  let svg = '<svg viewBox="0 0 ' + lebar + ' ' + tinggi + '" role="img" aria-label="' + chartEsc(o.judul || 'Grafik batang kategori') + '" class="chart-svg">';
  item.forEach(function (d, i) {
    const y = 18 + i * barisTinggi;
    const w = (d.nilai / atas) * areaW;
    svg += '<text x="' + (padKiri - 10) + '" y="' + (y + 14) + '" text-anchor="end" class="chart-label-kategori">' + chartEsc(d.label) + '</text>';
    svg += '<rect x="' + padKiri + '" y="' + y + '" width="' + Math.max(w, 2).toFixed(1) + '" height="20" rx="4" fill="' + CHART_WARNA[i % CHART_WARNA.length] + '"/>';
    svg += '<text x="' + (padKiri + w + 8).toFixed(1) + '" y="' + (y + 14) + '" class="chart-nilai">' + chartFormat(d.nilai, o.desimal === undefined ? 1 : o.desimal) + (o.satuan || '%') + '</text>';
  });
  svg += '<text x="' + padKiri + '" y="' + (tinggi - 8) + '" class="chart-label">Sumber: ' + chartEsc(o.sumber || 'BPS') + '</text>';
  svg += '</svg>';
  return svg;
}

/* Grafik donat dengan legenda. item: [{label, nilai}], nilai dalam persen. */
function chartDonat(item, opsi) {
  const o = opsi || {};
  const ukuran = 220;
  const cx = ukuran / 2;
  const cy = ukuran / 2;
  const r = 84;
  const rDalam = 58;
  const total = item.reduce(function (s, d) { return s + d.nilai; }, 0);
  let sudut = -Math.PI / 2;

  function busur(a0, a1) {
    const x0 = cx + r * Math.cos(a0);
    const y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1);
    const y1 = cy + r * Math.sin(a1);
    const besar = (a1 - a0) > Math.PI ? 1 : 0;
    return 'M' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ' L' + x0.toFixed(1) + ' ' + y0.toFixed(1) +
      ' A' + r + ' ' + r + ' 0 ' + besar + ' 1 ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' Z';
  }

  let svg = '<svg viewBox="0 0 ' + ukuran + ' ' + ukuran + '" role="img" aria-label="' + chartEsc(o.judul || 'Grafik donat') + '" class="chart-svg chart-donat">';
  item.forEach(function (d, i) {
    const porsi = (d.nilai / total) * Math.PI * 2;
    svg += '<path d="' + busur(sudut, sudut + porsi) + '" fill="' + CHART_WARNA[i % CHART_WARNA.length] + '"/>';
    sudut += porsi;
  });
  svg += '<circle cx="' + cx + '" cy="' + cy + '" r="' + rDalam + '" fill="#ffffff"/>';
  svg += '<text x="' + cx + '" y="' + (cy - 4) + '" text-anchor="middle" class="chart-donat-angka">' + chartFormat(total, 1) + '%</text>';
  svg += '<text x="' + cx + '" y="' + (cy + 16) + '" text-anchor="middle" class="chart-label">' + chartEsc(o.tengah || 'pekerja') + '</text>';
  svg += '</svg>';

  let legenda = '<ul class="legenda">';
  item.forEach(function (d, i) {
    legenda += '<li><span class="legenda-warna" style="background:' + CHART_WARNA[i % CHART_WARNA.length] + '"></span>' +
      chartEsc(d.label) + ' <strong>' + chartFormat(d.nilai, 1) + '%</strong></li>';
  });
  legenda += '</ul>';
  if (o.sumber) {
    legenda += '<p class="sumber">Sumber: <strong>' + chartEsc(o.sumber) + '</strong></p>';
  }
  return '<div class="donat-wrap">' + svg + legenda + '</div>';
}

/* Piramida penduduk: batang ke kiri (laki-laki) dan ke kanan (perempuan). */
function chartPiramida(baris, opsi) {
  const o = opsi || {};
  const lebar = 640;
  const barisTinggi = 24;
  const tinggi = baris.length * barisTinggi + 56;
  const tengah = lebar / 2;
  const maks = Math.max.apply(null, baris.map(function (d) { return Math.max(d.laki, d.perempuan); }));
  const atas = chartSkala(maks, 5);
  const areaW = tengah - 70;

  let svg = '<svg viewBox="0 0 ' + lebar + ' ' + tinggi + '" role="img" aria-label="Piramida penduduk 2024" class="chart-svg">';
  svg += '<text x="' + (tengah - 70) + '" y="16" text-anchor="end" class="chart-label">Laki-laki (juta)</text>';
  svg += '<text x="' + (tengah + 70) + '" y="16" class="chart-label">Perempuan (juta)</text>';
  baris.forEach(function (d, i) {
    const y = 26 + i * barisTinggi;
    const wl = (d.laki / atas) * areaW;
    const wp = (d.perempuan / atas) * areaW;
    svg += '<rect x="' + (tengah - 60 - wl).toFixed(1) + '" y="' + y + '" width="' + Math.max(wl, 1).toFixed(1) + '" height="17" rx="2" fill="#2f6fb2"/>';
    svg += '<rect x="' + (tengah + 60).toFixed(1) + '" y="' + y + '" width="' + Math.max(wp, 1).toFixed(1) + '" height="17" rx="2" fill="#b3402f"/>';
    svg += '<text x="' + tengah + '" y="' + (y + 13) + '" text-anchor="middle" class="chart-label">' + chartEsc(d.umur) + '</text>';
    svg += '<text x="' + (tengah - 66 - wl).toFixed(1) + '" y="' + (y + 13) + '" text-anchor="end" class="chart-nilai-kecil">' + chartFormat(d.laki, 1) + '</text>';
    svg += '<text x="' + (tengah + 66 + wp).toFixed(1) + '" y="' + (y + 13) + '" class="chart-nilai-kecil">' + chartFormat(d.perempuan, 1) + '</text>';
  });
  svg += '<text x="' + tengah + '" y="' + (tinggi - 8) + '" text-anchor="middle" class="chart-label">Kelompok umur · juta jiwa · Sumber: ' + chartEsc(o.sumber || 'BPS, estimasi 2024') + '</text>';
  svg += '</svg>';
  return svg;
}

/* Dua deret garis dalam satu grafik (mis. ekspor vs impor). */
function chartDuaGaris(tahun, seriA, seriB, opsi) {
  const o = opsi || {};
  const lebar = 640;
  const tinggi = o.tinggi || 260;
  const padKiri = 52;
  const padKanan = 16;
  const padAtas = 22;
  const padBawah = 30;
  const areaW = lebar - padKiri - padKanan;
  const areaH = tinggi - padAtas - padBawah;
  const semua = seriA.concat(seriB);
  let min = Math.min.apply(null, semua);
  let maks = Math.max.apply(null, semua);
  if (min > 0) min = 0;
  if (maks === min) maks = min + 1;
  const rentang = maks - min;

  function x(i) { return padKiri + (areaW * i) / (tahun.length - 1); }
  function y(v) { return padAtas + areaH - ((v - min) / rentang) * areaH; }

  function jalur(seri, warna) {
    let d = '';
    for (let i = 0; i < seri.length; i++) {
      d += (i === 0 ? 'M' : 'L') + x(i).toFixed(1) + ' ' + y(seri[i]).toFixed(1) + ' ';
    }
    let s = '<path d="' + d + '" fill="none" stroke="' + warna + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>';
    for (let i = 0; i < seri.length; i++) {
      s += '<circle cx="' + x(i).toFixed(1) + '" cy="' + y(seri[i]).toFixed(1) + '" r="3.5" fill="#ffffff" stroke="' + warna + '" stroke-width="2.5"/>';
    }
    return s;
  }

  let svg = '<svg viewBox="0 0 ' + lebar + ' ' + tinggi + '" role="img" aria-label="' + chartEsc(o.judul || 'Grafik dua garis') + '" class="chart-svg">';
  const garisGrid = 4;
  for (let g = 0; g <= garisGrid; g++) {
    const v = min + (rentang * g) / garisGrid;
    const gy = y(v);
    svg += '<line x1="' + padKiri + '" y1="' + gy.toFixed(1) + '" x2="' + (lebar - padKanan) + '" y2="' + gy.toFixed(1) + '" class="chart-grid"/>';
    svg += '<text x="' + (padKiri - 8) + '" y="' + (gy + 4).toFixed(1) + '" text-anchor="end" class="chart-label">' + chartFormat(v, 0) + '</text>';
  }
  for (let i = 0; i < tahun.length; i++) {
    svg += '<text x="' + x(i).toFixed(1) + '" y="' + (tinggi - 8) + '" text-anchor="middle" class="chart-label">' + tahun[i] + '</text>';
  }
  svg += jalur(seriA, o.warnaA || CHART_WARNA[0]);
  svg += jalur(seriB, o.warnaB || CHART_WARNA[3]);
  svg += '</svg>';
  svg += '<p class="legenda-garis"><span class="legenda-warna" style="background:' + (o.warnaA || CHART_WARNA[0]) + '"></span>' + chartEsc(o.labelA || 'Seri A') +
    ' &nbsp; <span class="legenda-warna" style="background:' + (o.warnaB || CHART_WARNA[3]) + '"></span>' + chartEsc(o.labelB || 'Seri B') + '</p>';
  return svg;
}
