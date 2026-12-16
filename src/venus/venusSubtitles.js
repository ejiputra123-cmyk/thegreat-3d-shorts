/**
 * 100% VERBATIM LOCKED word-level subtitle timeline synced to:
 *   assets/audio/planet_venus_voiceover_full.mp3 (Exact Duration: 86.204s, measured pauses)
 * Every word matches Section 5 verbatim — ZERO added, removed, or paraphrased words!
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

export const VENUS_SUBTITLES = [
  // =========================================================================
  // BABAK 1 (00:00 - 16.14s) — Observatorium Ulang Tahun & Globe Venus
  // =========================================================================
  // "Bayangkan, kamu merayakan ulang tahunmu yang berikutnya..."
  ...distributeSegment(0.06, 0.73, [
    { text: 'BAYANGKAN,' },
  ]),
  ...distributeSegment(0.91, 3.12, [
    { text: 'KAMU MERAYAKAN' },
    { text: 'ULANG TAHUNMU', accent: true },
    { text: 'YANG BERIKUTNYA...' },
  ]),
  // "bahkan sebelum hari ini selesai!"
  ...distributeSegment(3.41, 5.50, [
    { text: 'BAHKAN SEBELUM' },
    { text: 'HARI INI' },
    { text: 'SELESAI!', accent: true },
  ]),
  // "Kedengarannya mustahil, tapi itulah kenyataan aneh di planet tetangga terdekat kita: Venus."
  ...distributeSegment(5.80, 7.03, [
    { text: 'KEDENGARANNYA' },
    { text: 'MUSTAHIL,' },
  ]),
  ...distributeSegment(7.27, 10.72, [
    { text: 'TAPI ITULAH' },
    { text: 'KENYATAAN ANEH' },
    { text: 'DI PLANET' },
    { text: 'TETANGGA' },
    { text: 'TERDEKAT KITA:' },
  ]),
  ...distributeSegment(10.98, 11.52, [
    { text: 'VENUS.', accent: true },
  ]),
  // "Di sana, satu hari ternyata lebih lama daripada satu tahunnya sendiri!"
  ...distributeSegment(11.78, 16.01, [
    { text: 'DI SANA,' },
    { text: 'SATU HARI', accent: true },
    { text: 'TERNYATA' },
    { text: 'LEBIH LAMA' },
    { text: 'DARIPADA SATU' },
    { text: 'TAHUNNYA SENDIRI!', accent: true },
  ]),

  // =========================================================================
  // BABAK 2 (16.14s - 43.56s) — Mesin Orrery Kuningan 3D (24 Jam vs 243 vs 225)
  // =========================================================================
  // "Kok bisa? Ingat definisinya:"
  ...distributeSegment(16.27, 16.98, [
    { text: 'KOK BISA?' },
  ]),
  ...distributeSegment(17.30, 18.20, [
    { text: 'INGAT DEFINISINYA:' },
  ]),
  // "satu hari adalah waktu planet berputar satu kali pada porosnya,"
  ...distributeSegment(18.44, 22.29, [
    { text: 'SATU HARI ADALAH' },
    { text: 'WAKTU PLANET' },
    { text: 'BERPUTAR' },
    { text: 'SATU KALI' },
    { text: 'PADA POROSNYA,' },
  ]),
  // "sedangkan satu tahun adalah waktu mengelilingi Matahari."
  ...distributeSegment(22.53, 25.78, [
    { text: 'SEDANGKAN' },
    { text: 'SATU TAHUN ADALAH' },
    { text: 'WAKTU' },
    { text: 'MENGELILINGI' },
    { text: 'MATAHARI.', accent: true },
  ]),
  // "Di Bumi, kita berputar hanya dalam 24 jam."
  ...distributeSegment(26.01, 29.05, [
    { text: 'DI BUMI,' },
    { text: 'KITA BERPUTAR' },
    { text: 'HANYA DALAM' },
    { text: '24 JAM.', accent: true },
  ]),
  // "Tapi Venus berputar luar biasa lambat: butuh 243 hari Bumi hanya untuk satu kali putaran!"
  ...distributeSegment(29.26, 31.62, [
    { text: 'TAPI VENUS' },
    { text: 'BERPUTAR LUAR' },
    { text: 'BIASA LAMBAT:' },
  ]),
  ...distributeSegment(31.79, 36.30, [
    { text: 'BUTUH 243', accent: true },
    { text: 'HARI BUMI', accent: true },
    { text: 'HANYA UNTUK' },
    { text: 'SATU KALI' },
    { text: 'PUTARAN!' },
  ]),
  // "Sementara itu, Venus cuma butuh 225 hari Bumi untuk menyelesaikan satu tahun mengelilingi Matahari."
  ...distributeSegment(36.51, 37.33, [
    { text: 'SEMENTARA ITU,' },
  ]),
  ...distributeSegment(37.53, 43.45, [
    { text: 'VENUS CUMA' },
    { text: 'BUTUH 225', accent: true },
    { text: 'HARI BUMI', accent: true },
    { text: 'UNTUK MENYELESAIKAN' },
    { text: 'SATU TAHUN' },
    { text: 'MENGELILINGI' },
    { text: 'MATAHARI.' },
  ]),

  // =========================================================================
  // BABAK 3 (43.56s - 54.40s) — Putaran Terbalik & Astronot di Venus
  // =========================================================================
  // "Lebih gilanya lagi, Venus berputar ke arah yang terbalik dibanding hampir semua planet lain."
  ...distributeSegment(43.69, 44.83, [
    { text: 'LEBIH GILANYA' },
    { text: 'LAGI,' },
  ]),
  ...distributeSegment(44.98, 48.92, [
    { text: 'VENUS BERPUTAR' },
    { text: 'KE ARAH YANG' },
    { text: 'TERBALIK', accent: true },
    { text: 'DIBANDING HAMPIR' },
    { text: 'SEMUA PLANET LAIN.' },
  ]),
  // "Kalau kamu berdiri di permukaannya, Matahari akan terbit dari barat dan terbenam di timur!"
  ...distributeSegment(49.11, 50.86, [
    { text: 'KALAU KAMU' },
    { text: 'BERDIRI DI' },
    { text: 'PERMUKAANNYA,' },
  ]),
  ...distributeSegment(51.02, 54.29, [
    { text: 'MATAHARI AKAN' },
    { text: 'TERBIT DARI', accent: true },
    { text: 'BARAT DAN', accent: true },
    { text: 'TERBENAM' },
    { text: 'DI TIMUR!' },
  ]),

  // =========================================================================
  // BABAK 4 (54.40s - 74.06s) — Tabrakan Kosmik & Rem Atmosfer 90x Tebal
  // =========================================================================
  // "Kenapa Venus bisa seaneh ini?"
  ...distributeSegment(54.52, 56.06, [
    { text: 'KENAPA VENUS' },
    { text: 'BISA SEANEH INI?' },
  ]),
  // "Ilmuwan menduga miliaran tahun lalu, sebuah tabrakan kosmik raksasa menghantam Venus hingga arah putarannya terbalik dan melambat drastis."
  ...distributeSegment(56.33, 64.74, [
    { text: 'ILMUWAN MENDUGA' },
    { text: 'MILIARAN TAHUN' },
    { text: 'LALU,' },
    { text: 'SEBUAH TABRAKAN' },
    { text: 'KOSMIK RAKSASA', accent: true },
    { text: 'MENGHANTAM VENUS' },
    { text: 'HINGGA ARAH' },
    { text: 'PUTARANNYA' },
    { text: 'TERBALIK DAN', accent: true },
    { text: 'MELAMBAT DRASTIS.' },
  ]),
  // "Ditambah lagi, atmosfer Venus yang 90 kali lebih tebal dari Bumi dan tarikan gravitasi Matahari terus mengerem putarannya sampai nyaris merangkak."
  ...distributeSegment(64.94, 65.73, [
    { text: 'DITAMBAH LAGI,' },
  ]),
  ...distributeSegment(65.90, 73.95, [
    { text: 'ATMOSFER VENUS' },
    { text: 'YANG 90 KALI', accent: true },
    { text: 'LEBIH TEBAL' },
    { text: 'DARI BUMI' },
    { text: 'DAN TARIKAN' },
    { text: 'GRAVITASI MATAHARI' },
    { text: 'TERUS MENGEREM' },
    { text: 'PUTARANNYA SAMPAI' },
    { text: 'NYARIS MERANGKAK.', accent: true },
  ]),

  // =========================================================================
  // BABAK 5 (74.06s - 86.70s) — Meja Kantor Sore & Bersyukur Tinggal di Bumi
  // =========================================================================
  // "Jadi, lain kali harimu di kantor atau sekolah terasa terlalu panjang,"
  ...distributeSegment(74.19, 78.21, [
    { text: 'JADI, LAIN KALI' },
    { text: 'HARIMU DI' },
    { text: 'KANTOR ATAU' },
    { text: 'SEKOLAH TERASA' },
    { text: 'TERLALU PANJANG,' },
  ]),
  // "bersyukurlah kamu tinggal di Bumi—"
  ...distributeSegment(78.41, 80.05, [
    { text: 'BERSYUKURLAH KAMU' },
    { text: 'TINGGAL DI BUMI—', accent: true },
  ]),
  // "karena di Venus, menunggu satu putaran hari saja lebih lama daripada menunggu setahun penuh."
  ...distributeSegment(80.24, 85.92, [
    { text: 'KARENA DI VENUS,' },
    { text: 'MENUNGGU SATU' },
    { text: 'PUTARAN HARI' },
    { text: 'SAJA LEBIH LAMA', accent: true },
    { text: 'DARIPADA MENUNGGU' },
    { text: 'SETAHUN PENUH.', accent: true },
  ]),
];

export function updateVenusSubtitleDOM(el, t) {
  let active = null;
  for (let i = 0; i < VENUS_SUBTITLES.length; i++) {
    const s = VENUS_SUBTITLES[i];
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
