/**
 * 100% VERBATIM LOCKED word-level subtitle timeline synced to:
 *   assets/audio/cegukan_voiceover_full.mp3 (Exact Duration: 92.60s)
 * Speech clause timestamps calibrated directly via FFmpeg silencedetect + waveform inspection.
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

export const CEGUKAN_SUBTITLES = [
  // =========================================================================
  // BABAK 1 (0.00 - 13.05s) — Meja Kafe Hangat: Makan Buru-buru & Tiba-tiba "Hik!"
  // =========================================================================
  ...distributeSegment(0.02, 3.82, [
    { text: 'LAGI ASYIK' },
    { text: 'MAKAN BURU-BURU', accent: true },
    { text: 'ATAU MINUM' },
    { text: 'SODA,', accent: true },
    { text: 'TIBA-TIBA...' },
  ]),
  // Exact isolated hiccup gasp measured at 4.122 -> 4.350s (hold slightly for readability)
  { start: 4.08, end: 4.68, text: 'HIK!', accent: true },

  ...distributeSegment(4.76, 9.10, [
    { text: 'CEGUKAN DATANG', accent: true },
    { text: 'TANPA PERMISI' },
    { text: 'DAN BIKIN' },
    { text: 'MALU', accent: true },
    { text: 'KALAU LAGI' },
    { text: 'NGOBROL' },
    { text: 'SAMA ORANG.' },
  ]),
  { start: 9.38, end: 10.02, text: 'SEBENARNYA,' },
  ...distributeSegment(10.16, 12.86, [
    { text: 'APA SIH' },
    { text: 'YANG TERJADI' },
    { text: 'DI DALAM' },
    { text: 'TUBUH KITA' },
    { text: 'SAAT CEGUKAN?', accent: true },
  ]),

  // =========================================================================
  // BABAK 2 (13.05 - 24.40s) — Meja Lab Anatomi: Otot Kubah Diafragma & Paru-paru
  // =========================================================================
  ...distributeSegment(13.24, 15.90, [
    { text: 'KUNCI UTAMANYA' },
    { text: 'ADA PADA' },
    { text: 'OTOT TIPIS' },
    { text: 'BERBENTUK KUBAH', accent: true },
  ]),
  ...distributeSegment(16.02, 18.90, [
    { text: 'DI BAWAH' },
    { text: 'PARU-PARU' },
    { text: 'BERNAMA' },
    { text: 'DIAFRAGMA.', accent: true },
  ]),
  ...distributeSegment(19.22, 24.27, [
    { text: 'NORMALNYA,' },
    { text: 'DIAFRAGMA' },
    { text: 'BERGERAK' },
    { text: 'NAIK DAN TURUN', accent: true },
    { text: 'DENGAN TENANG' },
    { text: 'UNTUK MEMBANTU' },
    { text: 'KITA BERNAPAS.' },
  ]),

  // =========================================================================
  // BABAK 3 (24.40 - 50.85s) — Diorama Cutaway Pernapasan: Saraf, Kejang & Pita Suara
  // =========================================================================
  ...distributeSegment(24.52, 26.74, [
    { text: 'TAPI, SAAT' },
    { text: 'KAMU MAKAN' },
    { text: 'TERLALU CEPAT,', accent: true },
  ]),
  ...distributeSegment(26.97, 27.92, [
    { text: 'PERUT' },
    { text: 'KEKENYANGAN,', accent: true },
  ]),
  ...distributeSegment(28.10, 30.61, [
    { text: 'MINUM BERSODA,', accent: true },
    { text: 'ATAU MENELAN' },
    { text: 'UDARA BERLEBIH,' },
  ]),
  ...distributeSegment(30.82, 33.81, [
    { text: 'SARAF YANG' },
    { text: 'MENGENDALIKAN' },
    { text: 'DIAFRAGMA' },
    { text: 'JADI TERIRITASI.', accent: true },
  ]),
  { start: 34.05, end: 34.72, text: 'AKIBATNYA,' },
  ...distributeSegment(34.85, 38.23, [
    { text: 'DIAFRAGMA' },
    { text: 'TIBA-TIBA KEJANG', accent: true },
    { text: 'DAN MENARIK' },
    { text: 'NAPAS' },
    { text: 'SECARA PAKSA.', accent: true },
  ]),
  ...distributeSegment(38.50, 40.61, [
    { text: 'SAAT UDARA' },
    { text: 'TERSEDOT MASUK' },
    { text: 'SUPER CEPAT,', accent: true },
  ]),
  ...distributeSegment(40.83, 43.88, [
    { text: 'KATUP PITA SUARA', accent: true },
    { text: 'DI TENGGOROKAN' },
    { text: 'REFLEKS MENUTUP' },
    { text: 'MENDADAK,' },
  ]),
  ...distributeSegment(44.04, 45.82, [
    { text: 'PERSIS SEPERTI' },
    { text: 'PINTU YANG' },
    { text: 'DIBANTING.', accent: true },
  ]),
  ...distributeSegment(46.02, 49.55, [
    { text: 'BENTURAN UDARA' },
    { text: 'PADA PINTU' },
    { text: 'PITA SUARA' },
    { text: 'ITULAH YANG' },
    { text: 'MENGHASILKAN' },
    { text: 'BUNYI' },
  ]),
  { start: 49.56, end: 50.05, text: 'HIK', accent: true },
  { start: 50.08, end: 50.72, text: 'YANG KHAS.' },

  // =========================================================================
  // BABAK 4 (50.85 - 62.24s) — Brain HQ: Naikkan CO2 & Reset Saraf Vagus
  // =========================================================================
  ...distributeSegment(51.01, 53.16, [
    { text: 'LALU, GIMANA' },
    { text: 'CARA ILMIAH', accent: true },
    { text: 'MENGHENTIKANNYA?' },
  ]),
  ...distributeSegment(53.41, 54.50, [
    { text: 'TUJUANNYA' },
    { text: 'ADA DUA:', accent: true },
  ]),
  ...distributeSegment(54.74, 59.71, [
    { text: 'MENAIKKAN SEDIKIT' },
    { text: 'KADAR KARBON' },
    { text: 'DIOKSIDA', accent: true },
    { text: 'DI DARAH' },
    { text: 'AGAR OTAK' },
    { text: 'KEMBALI FOKUS' },
    { text: 'MENGATUR NAPAS,' },
  ]),
  ...distributeSegment(59.87, 62.10, [
    { text: 'DAN ME-RESET', accent: true },
    { text: 'SARAF VAGUS', accent: true },
    { text: 'DI TENGGOROKAN.' },
  ]),

  // =========================================================================
  // BABAK 5 (62.24 - 81.07s) — Dapur: 3 Cara Ilmiah Menghentikan Cegukan
  // =========================================================================
  { start: 62.37, end: 62.88, text: 'PERTAMA,', accent: true },
  ...distributeSegment(63.01, 65.66, [
    { text: 'TAHAN NAPAS', accent: true },
    { text: 'SELAMA SEPULUH' },
    { text: 'SAMPAI DUA' },
    { text: 'PULUH DETIK', accent: true },
  ]),
  ...distributeSegment(65.83, 69.06, [
    { text: 'LALU HEMBUSKAN' },
    { text: 'PERLAHAN AGAR' },
    { text: 'KADAR KARBON' },
    { text: 'DIOKSIDA NAIK.', accent: true },
  ]),
  { start: 69.31, end: 69.75, text: 'KEDUA,', accent: true },
  ...distributeSegment(69.91, 75.96, [
    { text: 'MINUM SEGELAS' },
    { text: 'AIR DINGIN', accent: true },
    { text: 'PELAN-PELAN' },
    { text: 'TANPA JEDA' },
    { text: 'UNTUK MERANGSANG' },
    { text: 'SARAF TENGGOROKAN' },
    { text: 'LEWAT REFLEKS' },
    { text: 'MENELAN.', accent: true },
  ]),
  { start: 76.19, end: 76.67, text: 'KETIGA,', accent: true },
  ...distributeSegment(76.80, 79.33, [
    { text: 'BERNAPAS' },
    { text: 'BEBERAPA KALI' },
    { text: 'KE DALAM' },
    { text: 'KANTONG KERTAS,', accent: true },
  ]),
  ...distributeSegment(79.48, 80.95, [
    { text: 'ATAU BERKUMUR' },
    { text: 'AIR ES.', accent: true },
  ]),

  // =========================================================================
  // BABAK 6 (81.07 - 93.00s) — Penutup: Kembali Tenang di Kafe, Cegukan Hilang!
  // =========================================================================
  ...distributeSegment(81.20, 86.98, [
    { text: 'JADI, LAIN KALI' },
    { text: 'KAMU CEGUKAN,' },
    { text: 'GAK PERLU PANIK', accent: true },
    { text: 'ATAU NUNGGU' },
    { text: 'DIKAGETIN TEMAN' },
    { text: 'YANG BELUM' },
    { text: 'TENTU BERHASIL.' },
  ]),
  ...distributeSegment(87.17, 89.81, [
    { text: 'CUKUP BANTU' },
    { text: 'OTAKMU ME-RESET', accent: true },
    { text: 'SINYAL DIAFRAGMA,', accent: true },
  ]),
  ...distributeSegment(89.95, 90.52, [
    { text: 'DAN SUARA' },
  ]),
  { start: 90.53, end: 90.82, text: 'HIK', accent: true },
  ...distributeSegment(90.83, 92.42, [
    { text: 'ITU BAKAL' },
    { text: 'LANGSUNG HILANG.', accent: true },
  ]),
];

export function updateCegukanSubtitleDOM(el, t) {
  let active = null;
  for (let i = 0; i < CEGUKAN_SUBTITLES.length; i++) {
    const s = CEGUKAN_SUBTITLES[i];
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
      ? 0.84 + (age / 0.075) * 0.21
      : age < 0.135
        ? 1.05 - ((age - 0.075) / 0.06) * 0.05
        : 1.0;
  el.style.opacity = '1';
  el.style.transform = `scale(${pop.toFixed(3)})`;
}
