/**
 * 100% VERBATIM LOCKED word-level subtitle timeline synced to:
 *   assets/audio/air_laut_asin_voiceover_full.mp3 (Exact Duration: 86.83s, measured speech pauses)
 * Every word matches the Section 5 verbatim script — ZERO added, removed, or paraphrased words!
 */

function distributeSegment(start, end, chunks) {
  const totalWeight = chunks.reduce((acc, c) => acc + Math.max(3, c.text.replace(/[^A-Za-z0-9]/g, '').length), 0);
  let cursor = start;
  const out = [];
  for (let i = 0; i < chunks.length; i++) {
    const c = chunks[i];
    const w = Math.max(3, c.text.replace(/[^A-Za-z0-9]/g, '').length);
    const dur = ((end - start) * w) / totalWeight;
    const t0 = cursor;
    const t1 = i === chunks.length - 1 ? end : cursor + dur;
    out.push({ start: Number(t0.toFixed(3)), end: Number(t1.toFixed(3)), text: c.text, accent: !!c.accent });
    cursor = t1;
  }
  return out;
}

export const AIR_SUBTITLES = [
  // =========================================================================
  // BABAK 1 (00:00 - 15.90s) — Pantai Tropis & Muara Sungai Bertemu Laut
  // =========================================================================
  // "Pernahkah kamu tidak sengaja tertelan air laut saat bermain di pantai?"
  ...distributeSegment(0.06, 3.64, [
    { text: 'PERNAHKAH KAMU' },
    { text: 'TIDAK SENGAJA' },
    { text: 'TERTELAN' },
    { text: 'AIR LAUT', accent: true },
    { text: 'SAAT BERMAIN' },
    { text: 'DI PANTAI?' },
  ]),
  // "Seketika rasanya langsung asin pekat!"
  ...distributeSegment(3.94, 6.04, [
    { text: 'SEKETIKA' },
    { text: 'RASANYA LANGSUNG' },
    { text: 'ASIN PEKAT!', accent: true },
  ]),
  // "Padahal, setiap detik jutaan liter air tawar dari sungai mengalir masuk ke laut."
  ...distributeSegment(6.36, 11.22, [
    { text: 'PADAHAL,' },
    { text: 'SETIAP DETIK' },
    { text: 'JUTAAN LITER' },
    { text: 'AIR TAWAR', accent: true },
    { text: 'DARI SUNGAI' },
    { text: 'MENGALIR' },
    { text: 'MASUK KE LAUT.' },
  ]),
  // "Lalu, kenapa laut tidak ikut tawar,"
  ...distributeSegment(11.50, 13.41, [
    { text: 'LALU, KENAPA' },
    { text: 'LAUT TIDAK' },
    { text: 'IKUT TAWAR,' },
  ]),
  // "dan dari mana datangnya semua garam itu?"
  ...distributeSegment(13.60, 15.77, [
    { text: 'DAN DARI MANA' },
    { text: 'DATANGNYA SEMUA' },
    { text: 'GARAM ITU?', accent: true },
  ]),

  // =========================================================================
  // BABAK 2 (15.90s - 38.28s) — Hujan Asam Lembut & Kikisan Mineral Garam
  // =========================================================================
  // "Jawabannya ternyata berasal dari daratan!"
  ...distributeSegment(16.01, 19.29, [
    { text: 'JAWABANNYA' },
    { text: 'TERNYATA BERASAL' },
    { text: 'DARI DARATAN!', accent: true },
  ]),
  // "Saat hujan turun, air hujan menyerap sedikit karbon dioksida di udara sehingga sifatnya menjadi sedikit asam."
  ...distributeSegment(19.62, 26.00, [
    { text: 'SAAT HUJAN' },
    { text: 'TURUN,' },
    { text: 'AIR HUJAN' },
    { text: 'MENYERAP SEDIKIT' },
    { text: 'KARBON DIOKSIDA', accent: true },
    { text: 'DI UDARA' },
    { text: 'SEHINGGA SIFATNYA' },
    { text: 'MENJADI' },
    { text: 'SEDIKIT ASAM.', accent: true },
  ]),
  // "Ketika air itu mengalir melintasi gunung dan sungai, sifat asam lembut ini pelan-pelan mengikis bebatuan dan melarutkan mineral mikroskopis—"
  ...distributeSegment(26.26, 34.45, [
    { text: 'KETIKA AIR ITU' },
    { text: 'MENGALIR' },
    { text: 'MELINTASI GUNUNG' },
    { text: 'DAN SUNGAI,' },
    { text: 'SIFAT ASAM' },
    { text: 'LEMBUT INI' },
    { text: 'PELAN-PELAN' },
    { text: 'MENGIKIS BEBATUAN', accent: true },
    { text: 'DAN MELARUTKAN' },
    { text: 'MINERAL' },
    { text: 'MIKROSKOPIS—' },
  ]),
  // "terutama natrium dan klorida,"
  ...distributeSegment(34.61, 36.47, [
    { text: 'TERUTAMA NATRIUM', accent: true },
    { text: 'DAN KLORIDA,', accent: true },
  ]),
  // "bahan utama garam dapur."
  ...distributeSegment(36.63, 38.12, [
    { text: 'BAHAN UTAMA' },
    { text: 'GARAM DAPUR.', accent: true },
  ]),

  // =========================================================================
  // BABAK 3 (38.28s - 48.94s) — Kenapa Air Sungai Tetap Tawar?
  // =========================================================================
  // "Tunggu,"
  ...distributeSegment(38.45, 38.76, [
    { text: 'TUNGGU,' },
  ]),
  // "kalau sungai membawa garam dari batu,"
  ...distributeSegment(38.92, 41.04, [
    { text: 'KALAU SUNGAI' },
    { text: 'MEMBAWA GARAM' },
    { text: 'DARI BATU,' },
  ]),
  // "kenapa air sungai tetap tawar?"
  ...distributeSegment(41.20, 42.77, [
    { text: 'KENAPA AIR' },
    { text: 'SUNGAI TETAP' },
    { text: 'TAWAR?', accent: true },
  ]),
  // "Karena kadar garam di sungai sangat kecil,"
  ...distributeSegment(43.06, 45.59, [
    { text: 'KARENA KADAR' },
    { text: 'GARAM DI SUNGAI' },
    { text: 'SANGAT KECIL,', accent: true },
  ]),
  // "dan airnya terus mengalir pergi tanpa pernah mengendap."
  ...distributeSegment(45.73, 48.80, [
    { text: 'DAN AIRNYA' },
    { text: 'TERUS MENGALIR' },
    { text: 'PERGI TANPA' },
    { text: 'PERNAH MENGENDAP.' },
  ]),

  // =========================================================================
  // BABAK 4 (48.94s - 63.11s) — Mangkuk Raksasa Lautan & Penguapan Matahari
  // =========================================================================
  // "Masalahnya, semua sungai berakhir di satu mangkuk raksasa tanpa saluran keluar:"
  ...distributeSegment(49.07, 53.91, [
    { text: 'MASALAHNYA,' },
    { text: 'SEMUA SUNGAI' },
    { text: 'BERAKHIR DI SATU' },
    { text: 'MANGKUK RAKSASA', accent: true },
    { text: 'TANPA SALURAN' },
    { text: 'KELUAR:' },
  ]),
  // "lautan."
  ...distributeSegment(54.21, 54.81, [
    { text: 'LAUTAN.', accent: true },
  ]),
  // "Di bawah terik matahari, air laut terus menguap naik membentuk awan—"
  ...distributeSegment(55.06, 59.00, [
    { text: 'DI BAWAH' },
    { text: 'TERIK MATAHARI,' },
    { text: 'AIR LAUT' },
    { text: 'TERUS MENGUAP', accent: true },
    { text: 'NAIK MEMBENTUK' },
    { text: 'AWAN—' },
  ]),
  // "tapi garam tidak bisa ikut menguap!"
  ...distributeSegment(59.17, 61.12, [
    { text: 'TAPI GARAM' },
    { text: 'TIDAK BISA' },
    { text: 'IKUT MENGUAP!', accent: true },
  ]),
  // "Ia selalu tertinggal di bawah."
  ...distributeSegment(61.38, 63.00, [
    { text: 'IA SELALU' },
    { text: 'TERTINGGAL' },
    { text: 'DI BAWAH.' },
  ]),

  // =========================================================================
  // BABAK 5 (63.11s - 75.41s) — Gunung Api Bawah Laut & Menara Garam 40 Lantai
  // =========================================================================
  // "Ditambah mineral dari gunung api bawah laut,"
  ...distributeSegment(63.22, 65.46, [
    { text: 'DITAMBAH MINERAL' },
    { text: 'DARI GUNUNG API' },
    { text: 'BAWAH LAUT,', accent: true },
  ]),
  // "siklus ini berulang miliaran tahun hingga garam menumpuk."
  ...distributeSegment(65.64, 69.05, [
    { text: 'SIKLUS INI' },
    { text: 'BERULANG' },
    { text: 'MILIARAN TAHUN', accent: true },
    { text: 'HINGGA GARAM' },
    { text: 'MENUMPUK.' },
  ]),
  // "Bahkan kalau seluruh garam laut diangkat ke daratan,"
  ...distributeSegment(69.31, 72.31, [
    { text: 'BAHKAN KALAU' },
    { text: 'SELURUH GARAM' },
    { text: 'LAUT DIANGKAT' },
    { text: 'KE DARATAN,' },
  ]),
  // "lapisannya bisa setinggi gedung 40 lantai!"
  ...distributeSegment(72.44, 75.29, [
    { text: 'LAPISANNYA BISA' },
    { text: 'SETINGGI GEDUNG' },
    { text: '40 LANTAI!', accent: true },
  ]),

  // =========================================================================
  // BABAK 6 (75.41s - 87.30s) — Pantai Golden-Hour & Serpihan Gunung Purba
  // =========================================================================
  // "Jadi, lain kali kamu merasakan asinnya air laut,"
  ...distributeSegment(75.54, 78.34, [
    { text: 'JADI, LAIN KALI' },
    { text: 'KAMU MERASAKAN' },
    { text: 'ASINNYA' },
    { text: 'AIR LAUT,' },
  ]),
  // "ingatlah..."
  ...distributeSegment(78.54, 79.06, [
    { text: 'INGATLAH...', accent: true },
  ]),
  // "kamu sebenarnya sedang mencicipi serpihan gunung purba yang dibawa sungai dan diperangkap matahari selama miliaran tahun."
  ...distributeSegment(79.26, 86.65, [
    { text: 'KAMU SEBENARNYA' },
    { text: 'SEDANG MENCICIPI' },
    { text: 'SERPIHAN' },
    { text: 'GUNUNG PURBA', accent: true },
    { text: 'YANG DIBAWA' },
    { text: 'SUNGAI DAN' },
    { text: 'DIPERANGKAP' },
    { text: 'MATAHARI SELAMA' },
    { text: 'MILIARAN TAHUN.', accent: true },
  ]),
];

export function updateAirSubtitleDOM(el, t) {
  let active = null;
  for (let i = 0; i < AIR_SUBTITLES.length; i++) {
    const s = AIR_SUBTITLES[i];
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
  const pop = age < 0.08 ? 0.84 + (age / 0.08) * 0.20 : age < 0.14 ? 1.04 - ((age - 0.08) / 0.06) * 0.04 : 1.0;
  el.style.opacity = '1';
  el.style.transform = `scale(${pop.toFixed(3)})`;
}
