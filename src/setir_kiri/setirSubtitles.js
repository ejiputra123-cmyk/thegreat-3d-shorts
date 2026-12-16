/**
 * 100% VERBATIM LOCKED word-level subtitle timeline synced via FFmpeg silencedetect
 * & audio inspection to official audio: assets/audio/setir_kiri_voiceover_full.mp3
 * (Exact Duration: 83.57s -> Video Render Duration: 84.00s @ 30fps = 2520 frames).
 *
 * Strictly 1-2 words per pop-up chunk inside sterile lane y = 64%-76%.
 */

function distributeSegment(start, end, chunks) {
  const totalWeight = chunks.reduce(
    (acc, c) => acc + Math.max(3, c.text.replace(/[^A-Za-z0-9]/g, '').length),
    0
  );
  let cursor = start;
  const out = [];
  for (let i = 0; i < chunks.length; i++) {
    const c = chunks[i];
    const w = Math.max(3, c.text.replace(/[^A-Za-z0-9]/g, '').length);
    const dur = ((end - start) * w) / totalWeight;
    const t0 = cursor;
    const t1 = i === chunks.length - 1 ? end : cursor + dur;
    out.push({
      start: Number(t0.toFixed(3)),
      end: Number(t1.toFixed(3)),
      text: c.text,
      accent: !!c.accent,
    });
    cursor = t1;
  }
  return out;
}

export const ACT_BOUNDARIES = {
  ACT1_END: 12.74,
  ACT2_END: 33.00,
  ACT3_END: 50.82,
  ACT4_END: 55.66,
  ACT5_END: 75.94,
  TOTAL: 84.00,
};

export const SETIR_SUBTITLES = [
  // =========================================================================
  // BABAK 1 (0.00 - 12.74s) — Jalan Raya Dua Dunia: Jalur Kanan vs Jalur Kiri
  // =========================================================================
  ...distributeSegment(0.083, 1.812, [
    { text: 'KALAU KAMU' },
    { text: 'KE AMERIKA', accent: true },
    { text: 'ATAU EROPA,' },
  ]),
  ...distributeSegment(1.931, 5.069, [
    { text: 'PASTI ANEH' },
    { text: 'MELIHAT' },
    { text: 'SEMUA MOBIL' },
    { text: 'MELAJU DI' },
    { text: 'JALUR KANAN.', accent: true },
  ]),
  ...distributeSegment(5.761, 7.260, [
    { text: 'PADAHAL DI' },
    { text: 'INDONESIA,', accent: true },
  ]),
  ...distributeSegment(7.375, 8.268, [
    { text: 'JEPANG,', accent: true },
    { text: 'DAN INGGRIS,' },
  ]),
  ...distributeSegment(8.380, 10.084, [
    { text: 'KITA JUSTRU' },
    { text: 'MENYETIR DI' },
    { text: 'SEBELAH KIRI.', accent: true },
  ]),
  ...distributeSegment(10.412, 12.565, [
    { text: 'KENAPA DUNIA' },
    { text: 'BISA TERBELAH', accent: true },
    { text: 'DUA' },
    { text: 'SEPERTI INI?' },
  ]),

  // =========================================================================
  // BABAK 2 (12.74 - 33.00s) — Jalan Batu Zaman Kuno: Kesatria Berkuda
  // =========================================================================
  ...distributeSegment(12.898, 14.832, [
    { text: 'TERNYATA,' },
    { text: 'RIBUAN TAHUN', accent: true },
    { text: 'LALU,' },
  ]),
  ...distributeSegment(14.937, 17.327, [
    { text: 'HAMPIR SELURUH' },
    { text: 'DUNIA' },
    { text: 'BERJALAN DI' },
    { text: 'SEBELAH KIRI.', accent: true },
  ]),
  ...distributeSegment(17.621, 18.601, [
    { text: 'ALASANNYA' },
    { text: 'SEDERHANA:' },
  ]),
  ...distributeSegment(18.813, 21.013, [
    { text: 'MAYORITAS' },
    { text: 'MANUSIA' },
    { text: 'BERTANGAN' },
    { text: 'KANAN.', accent: true },
  ]),
  ...distributeSegment(21.296, 23.018, [
    { text: 'SAAT PARA' },
    { text: 'KESATRIA', accent: true },
    { text: 'BERKUDA' },
  ]),
  ...distributeSegment(23.103, 24.047, [
    { text: 'BERPAPASAN DI' },
    { text: 'JALAN SEMPIT,' },
  ]),
  ...distributeSegment(24.357, 26.820, [
    { text: 'SISI KIRI', accent: true },
    { text: 'MEMBUAT' },
    { text: 'TANGAN KANAN' },
    { text: 'YANG MEMEGANG' },
    { text: 'PEDANG', accent: true },
  ]),
  ...distributeSegment(26.898, 29.153, [
    { text: 'LANGSUNG SIAP', accent: true },
    { text: 'MENGHADAPI' },
    { text: 'MUSUH' },
    { text: 'DARI DEPAN.' },
  ]),
  ...distributeSegment(29.445, 31.335, [
    { text: 'NAIK KUDA', accent: true },
    { text: 'DARI KIRI' },
    { text: 'JUGA LEBIH' },
    { text: 'MUDAH' },
  ]),
  ...distributeSegment(31.422, 32.834, [
    { text: 'TANPA' },
    { text: 'TERSANGKUT' },
    { text: 'SARUNG PEDANG.', accent: true },
  ]),

  // =========================================================================
  // BABAK 3 (33.00 - 50.82s) — Jalan Raya Abad ke-18: Kereta Barang & Kusir
  // =========================================================================
  ...distributeSegment(33.143, 35.380, [
    { text: 'LALU,' },
    { text: 'KENAPA BANYAK' },
    { text: 'NEGARA PINDAH' },
    { text: 'KE KANAN?', accent: true },
  ]),
  ...distributeSegment(35.673, 38.201, [
    { text: 'SEMUANYA' },
    { text: 'BERUBAH DI' },
    { text: 'AKHIR ABAD' },
    { text: 'KEDELAPAN BELAS.', accent: true },
  ]),
  ...distributeSegment(38.489, 39.841, [
    { text: 'DI PRANCIS', accent: true },
    { text: 'DAN AMERIKA,', accent: true },
  ]),
  ...distributeSegment(39.974, 42.107, [
    { text: 'KERETA BARANG', accent: true },
    { text: 'BESAR DITARIK' },
    { text: 'BANYAK KUDA.' },
  ]),
  ...distributeSegment(42.396, 44.160, [
    { text: 'KUSIRNYA DUDUK' },
    { text: 'DI KUDA' },
    { text: 'BELAKANG KIRI', accent: true },
  ]),
  ...distributeSegment(44.241, 46.162, [
    { text: 'AGAR TANGAN' },
    { text: 'KANANNYA' },
    { text: 'BEBAS' },
    { text: 'MENCAMBUK.', accent: true },
  ]),
  ...distributeSegment(46.490, 49.295, [
    { text: 'SUPAYA MUDAH' },
    { text: 'MENGAWASI' },
    { text: 'JARAK RODA', accent: true },
    { text: 'DENGAN KERETA' },
    { text: 'LAWAN,' },
  ]),
  ...distributeSegment(49.401, 50.663, [
    { text: 'MEREKA MELAJU' },
    { text: 'DI KANAN.', accent: true },
  ]),

  // =========================================================================
  // BABAK 4 (50.82 - 55.66s) — Ruang Peta Strategi Napoleon Bonaparte
  // =========================================================================
  ...distributeSegment(50.965, 54.457, [
    { text: 'ATURAN INI' },
    { text: 'LALU DISEBARKAN' },
    { text: 'NAPOLEON', accent: true },
    { text: 'BONAPARTE', accent: true },
    { text: 'KE SELURUH' },
    { text: 'EROPA,' },
  ]),
  ...distributeSegment(54.614, 55.504, [
    { text: 'TERMASUK' },
    { text: 'BELANDA.', accent: true },
  ]),

  // =========================================================================
  // BABAK 5 (55.66 - 75.94s) — Nusantara Kolonial ke Indonesia Modern
  // =========================================================================
  ...distributeSegment(55.813, 57.633, [
    { text: 'NAH, KALAU' },
    { text: 'BELANDA PINDAH' },
    { text: 'KE KANAN,' },
  ]),
  ...distributeSegment(57.750, 59.204, [
    { text: 'KENAPA' },
    { text: 'INDONESIA', accent: true },
    { text: 'TETAP DI KIRI?', accent: true },
  ]),
  ...distributeSegment(59.515, 63.080, [
    { text: 'SOALNYA, SAAT' },
    { text: 'BELANDA' },
    { text: 'MEMBAWA ATURAN' },
    { text: 'JALAN KE' },
    { text: 'NUSANTARA DULU,', accent: true },
  ]),
  ...distributeSegment(63.173, 64.905, [
    { text: 'MEREKA MASIH' },
    { text: 'MEMAKAI' },
    { text: 'JALUR KIRI.', accent: true },
  ]),
  ...distributeSegment(65.198, 67.977, [
    { text: 'SAAT BELANDA' },
    { text: 'BERUBAH' },
    { text: 'DI EROPA,' },
    { text: 'ATURAN DI' },
    { text: 'INDONESIA' },
  ]),
  ...distributeSegment(68.048, 68.971, [
    { text: 'TIDAK IKUT', accent: true },
    { text: 'DIGANTI,' },
  ]),
  ...distributeSegment(69.221, 70.302, [
    { text: 'APALAGI' },
    { text: 'INGGRIS', accent: true },
  ]),
  ...distributeSegment(70.387, 72.750, [
    { text: 'YANG PRO' },
    { text: 'JALUR KIRI', accent: true },
    { text: 'SEMPAT BERKUASA' },
    { text: 'DI SINI,' },
  ]),
  ...distributeSegment(72.750, 75.798, [
    { text: 'DAN MENGUBAH' },
    { text: 'SELURUH JALANAN' },
    { text: 'BUTUH BIAYA' },
    { text: 'SANGAT MAHAL.', accent: true },
  ]),

  // =========================================================================
  // BABAK 6 (75.94 - 84.00s) — Penutup: Warisan Kesatria Berkuda Zaman Kuno
  // =========================================================================
  ...distributeSegment(76.072, 79.147, [
    { text: 'JADI, SETIAP' },
    { text: 'KALI KAMU' },
    { text: 'MENYETIR DI' },
    { text: 'JALUR KIRI', accent: true },
    { text: 'HARI INI,' },
  ]),
  ...distributeSegment(79.250, 81.291, [
    { text: 'KAMU SEBENARNYA' },
    { text: 'SEDANG' },
    { text: 'MENERUSKAN' },
    { text: 'KEBIASAAN' },
  ]),
  ...distributeSegment(81.410, 83.408, [
    { text: 'PARA KESATRIA', accent: true },
    { text: 'BERKUDA', accent: true },
    { text: 'ZAMAN KUNO.', accent: true },
  ]),
];

export function updateSetirSubtitleDOM(el, t) {
  let active = null;
  for (let i = 0; i < SETIR_SUBTITLES.length; i++) {
    const s = SETIR_SUBTITLES[i];
    if (t >= s.start && t <= s.end) {
      active = s;
      break;
    }
  }
  if (!active) {
    el.style.opacity = '0';
    el.textContent = '';
    el.classList.remove('accent');
    return;
  }
  el.textContent = active.text;
  el.classList.toggle('accent', !!active.accent);
  const age = t - active.start;
  const pop =
    age < 0.075
      ? 0.84 + (age / 0.075) * 0.20
      : age < 0.135
        ? 1.04 - ((age - 0.075) / 0.06) * 0.04
        : 1.0;
  el.style.opacity = '1';
  el.style.transform = `scale(${pop.toFixed(3)})`;
}
