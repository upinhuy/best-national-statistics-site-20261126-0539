// main.ts — program hand-in entri NusaStat v2 (Node 22, standard library saja).
// Menyalin app/ dan screenshots/ dari repositori ini ke direktori output lalu
// menulis /output/dossier.json dengan buildDossier dari vendor/makefun-frontend.ts.
// v2 menambah alat banding dua provinsi (app/compare.js), bagian "Yang berubah
// tahun ini" di beranda, sumber di dalam grafik, dan daftar publikasi sumber di
// halaman Metodologi; screenshot ke-2 kini halaman Bandingkan, ke-4 Publikasi.
// Deterministik: dua kali jalan menulis byte yang sama. Tidak pernah menghapus
// direktori output. Di luar container grader, MAKEFUN_OUTPUT_DIR menggantikan /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/* Salin satu direktori secara rekursif dalam urutan nama yang terurut, supaya
   dua jalan program menulis byte yang sama tanpa bergantung pada urutan
   readdir sistem berkas. Tidak pernah menghapus direktori output. */
function salinTerurut(sumber, tujuan) {
  mkdirSync(tujuan, { recursive: true });
  const entri = readdirSync(sumber).sort();
  for (const nama of entri) {
    const dari = join(sumber, nama);
    const ke = join(tujuan, nama);
    if (statSync(dari).isDirectory()) {
      salinTerurut(dari, ke);
    } else {
      cpSync(dari, ke);
    }
  }
}

mkdirSync(out, { recursive: true });
salinTerurut(join(here, 'app'), join(out, 'app'));
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  salinTerurut(join(here, 'screenshots'), join(out, 'screenshots'));
}

// Batas gate (reference/gate.json): hanya text_max_bytes membentuk byte dossier;
// yang lain menolak entri yang scorer tolak (lebih dari 4 screenshot atau satu
// di atas 256 KiB; app/ di atas 993 berkas+direktori atau 16 MiB — app/ berbagi
// cap 1000 entri /output dengan screenshots/ dan dossier.json). v2 tetap di
// bawah semua cap: app/ 7 berkas sumber, 4 screenshot, tanpa framework.
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);

console.log('dossier written to ' + join(out, 'dossier.json'));
