/**
 * 100% VERBATIM LOCKED word-level subtitle timeline synced to:
 *   assets/audio/the_bloop_voiceover_full.mp3 (Exact Duration: 95.00s)
 * Speech clause boundaries calibrated directly via FFmpeg silencedetect + RMS dip analysis.
 * Video total duration: 95.50s (2865 frames @ 30fps, 0.50s tail hold).
 */

function distributeSegment(start, end, chunks) {
  const totalWeight = chunks.reduce(
    (acc, c) => acc + Math.max(3, (c.phonetic || c.text).replace(/[^A-Za-z0-9]/g, '').length),
    0
  );
  let cursor = start;
  const out = [];
  for (let i = 0; i < chunks.length; i++) {
    const c = chunks[i];
    const w = Math.max(3, (c.phonetic || c.text).replace(/[^A-Za-z0-9]/g, '').length);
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
  act1End: 19.10,
  act2End: 33.88,
  act3End: 47.82,
  act4End: 63.10,
  act5End: 81.08,
  total: 95.50,
};

export const BLOOP_SUBTITLES = [
  // =========================================================================
  // BABAK 1 (0.00 - 19.10s) — Ruang Sonar Pos NOAA 1997: Sinyal Aneh "The Bloop"
  // =========================================================================
  ...distributeSegment(0.05, 3.12, [
    { text: 'BAYANGKAN SEBUAH' },
    { text: 'SUARA MISTERIUS', accent: true },
    { text: 'DARI DASAR LAUT' },
  ]),
  ...distributeSegment(3.20, 5.67, [
    { text: 'YANG SEMPAT' },
    { text: 'BIKIN ILMUWAN' },
    { text: 'DUNIA MERINDING.', accent: true },
  ]),
  { start: 6.50, end: 7.91, text: 'TAHUN 1997,', accent: true },
  ...distributeSegment(8.22, 13.03, [
    { text: 'PARA PENELITI' },
    { text: 'KELAUTAN NOAA', accent: true },
    { text: 'MENANGKAP' },
    { text: 'SINYAL ANEH', accent: true },
    { text: 'DI SAMUDRA' },
    { text: 'PASIFIK SELATAN.' },
  ]),
  ...distributeSegment(13.73, 16.55, [
    { text: 'SUARANYA RENDAH,' },
    { text: 'BERGEMA HAMPIR' },
    { text: 'SATU MENIT,', accent: true },
  ]),
  ...distributeSegment(16.86, 18.56, [
    { text: 'DAN LANGSUNG' },
    { text: 'DIJULUKI' },
    { text: 'THE BLOOP.', accent: true },
  ]),

  // =========================================================================
  // BABAK 2 (19.10 - 33.88s) — Diorama Samudra Pasifik Cutaway: Hidrofon 5.000 km vs Paus Biru
  // =========================================================================
  { start: 19.58, end: 20.41, text: 'YANG BIKIN GEGER,', accent: true },
  ...distributeSegment(20.61, 25.19, [
    { text: 'SUARA ITU' },
    { text: 'TEREKAM SERENTAK' },
    { text: 'OLEH BEBERAPA' },
    { text: 'MIKROFON', accent: true },
    { text: 'BAWAH LAUT' },
    { text: 'YANG TERPISAH' },
  ]),
  ...distributeSegment(25.36, 27.00, [
    { text: 'SEJAUH' },
    { text: 'LIMA RIBU KILOMETER!', accent: true },
  ]),
  ...distributeSegment(27.73, 31.32, [
    { text: 'ARTINYA,' },
    { text: 'SUMBER SUARANYA' },
    { text: 'JAUH LEBIH KERAS', accent: true },
    { text: 'DARIPADA' },
    { text: 'PAUS BIRU,', accent: true },
  ]),
  ...distributeSegment(31.56, 33.45, [
    { text: 'HEWAN TERBESAR' },
    { text: 'YANG PERNAH' },
    { text: 'HIDUP DI BUMI.' },
  ]),

  // =========================================================================
  // BABAK 3 (33.88 - 47.82s) — Palung Laut Gelap: Pola Organik & Siluet Kraken
  // =========================================================================
  ...distributeSegment(34.31, 36.05, [
    { text: 'BAHKAN,' },
    { text: 'SAAT DIPUTAR' },
    { text: 'LEBIH CEPAT,' },
  ]),
  ...distributeSegment(36.31, 39.01, [
    { text: 'POLA GELOMBANGNYA' },
    { text: 'SEMPAT TERLIHAT' },
    { text: 'MIRIP SUARA' },
    { text: 'MAKHLUK HIDUP.', accent: true },
  ]),
  ...distributeSegment(39.81, 40.90, [
    { text: 'PUBLIK LANGSUNG' },
    { text: 'HEBOH.', accent: true },
  ]),
  ...distributeSegment(41.12, 43.92, [
    { text: 'JANGAN-JANGAN,' },
    { text: 'DI PALUNG LAUT' },
    { text: 'YANG GELAP' },
    { text: 'DAN DALAM,' },
  ]),
  ...distributeSegment(44.10, 47.41, [
    { text: 'ADA MONSTER LAUT', accent: true },
    { text: 'RAKSASA', accent: true },
    { text: 'YANG BELUM PERNAH' },
    { text: 'DITEMUKAN MANUSIA?' },
  ]),

  // =========================================================================
  // BABAK 4 (47.82 - 63.10s) — Pos Riset Antartika (2005–2012): Kecocokan Sinyal
  // =========================================================================
  ...distributeSegment(48.25, 51.60, [
    { text: 'SELAMA' },
    { text: 'BERTAHUN-TAHUN,' },
    { text: 'MISTERI INI' },
    { text: 'MENGGANTUNG' },
    { text: 'TANPA JAWABAN.' },
  ]),
  { start: 52.16, end: 53.46, text: 'SAMPAI AKHIRNYA,' },
  ...distributeSegment(53.70, 57.62, [
    { text: 'SETELAH MENYELIDIKI' },
    { text: 'ANTARA TAHUN' },
    { text: '2005 HINGGA 2012,', accent: true, phonetic: 'dua ribu lima hingga dua ribu dua belas' },
  ]),
  ...distributeSegment(57.90, 62.67, [
    { text: 'TIM ILMUWAN' },
    { text: 'YANG MENELITI' },
    { text: 'PERAIRAN ANTARTIKA', accent: true },
    { text: 'MENEMUKAN' },
    { text: 'KECOCOKAN SINYAL', accent: true },
    { text: 'YANG MENGEJUTKAN.' },
  ]),

  // =========================================================================
  // BABAK 5 (63.10 - 81.08s) — Patahan Gletser Antartika: Gempa Es Raksasa
  // =========================================================================
  { start: 63.53, end: 64.06, text: 'TERNYATA,' },
  ...distributeSegment(64.34, 66.00, [
    { text: 'THE BLOOP', accent: true },
    { text: 'BUKAN SUARA' },
    { text: 'MONSTER LAUT,' },
  ]),
  ...distributeSegment(66.31, 68.82, [
    { text: 'MELAINKAN SUARA' },
    { text: 'GEMPA ES RAKSASA!', accent: true },
  ]),
  ...distributeSegment(69.73, 72.10, [
    { text: 'KETIKA LEMPENGAN ES' },
    { text: 'SEBESAR KOTA', accent: true },
    { text: 'DI ANTARTIKA' },
  ]),
  ...distributeSegment(72.19, 73.79, [
    { text: 'RETAK DAN PATAH', accent: true },
    { text: 'DARI DASAR LAUT,' },
  ]),
  ...distributeSegment(74.18, 77.42, [
    { text: 'GESEKANNYA' },
    { text: 'MENGHASILKAN' },
    { text: 'DENTUMAN SUPER KUAT', accent: true },
    { text: 'BERFREKUENSI RENDAH' },
  ]),
  ...distributeSegment(77.71, 80.67, [
    { text: 'YANG SANGGUP' },
    { text: 'MERAMBAT' },
    { text: 'RIBUAN KILOMETER', accent: true },
    { text: 'MENEMBUS AIR LAUT.' },
  ]),

  // =========================================================================
  // BABAK 6 (81.08 - 95.50s) — Penutup: >80% Lautan Belum Terjelajahi
  // =========================================================================
  ...distributeSegment(81.47, 83.74, [
    { text: 'JADI, THE BLOOP', accent: true },
    { text: 'MEMANG BUKAN' },
    { text: 'MONSTER PURBA,' },
  ]),
  ...distributeSegment(84.07, 86.93, [
    { text: 'MELAINKAN BUKTI' },
    { text: 'BETAPA DAHSYATNYA', accent: true },
    { text: 'KEKUATAN ALAM.' },
  ]),
  { start: 87.67, end: 88.24, text: 'TAPI INGAT YA,' },
  ...distributeSegment(88.53, 92.25, [
    { text: 'LEBIH DARI' },
    { text: 'DELAPAN PULUH PERSEN', accent: true },
    { text: 'LAUTAN DI BUMI' },
    { text: 'MASIH BELUM' },
    { text: 'TERJELAJAHI...' },
  ]),
  ...distributeSegment(92.68, 94.95, [
    { text: 'SIAPA TAHU' },
    { text: 'APA LAGI YANG' },
    { text: 'BERSEMBUNYI', accent: true },
    { text: 'DI BAWAH SANA.' },
  ]),
];

export function updateBloopSubtitleDOM(el, t) {
  if (!el) return;
  let active = null;
  for (let i = 0; i < BLOOP_SUBTITLES.length; i++) {
    const item = BLOOP_SUBTITLES[i];
    if (t >= item.start && t <= item.end) {
      active = item;
      break;
    }
  }

  if (!active) {
    el.style.opacity = '0';
    el.textContent = '';
    el.classList.remove('accent');
    return;
  }

  const age = t - active.start;
  const pop = age < 0.085 ? 0.84 + (age / 0.085) * 0.22 : age < 0.14 ? 1.06 - ((age - 0.085) / 0.055) * 0.06 : 1.0;

  el.textContent = active.text;
  el.classList.toggle('accent', !!active.accent);
  el.style.opacity = '1';
  el.style.transform = `scale(${pop.toFixed(3)})`;
}
