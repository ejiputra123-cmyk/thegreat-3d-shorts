/**
 * 100% VERBATIM LOCKED word-level subtitle timeline synced to:
 *   assets/audio/madu_3000_tahun_voiceover_full.mp3 (Exact Duration: 88.8424s)
 * Every single word matches Section 5 verbatim — ZERO added, removed, or paraphrased words!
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

export const MADU_SUBTITLES = [
  // =========================================================================
  // BABAK 1 (00:00 - 18.60s) — Makam Firaun 3.000 Tahun vs Dapur Modern
  // =========================================================================
  // "Bayangkan, para arkeolog membuka makam Firaun di Mesir yang sudah tersegel 3.000 tahun."
  ...distributeSegment(0.08, 5.10, [
    { text: 'BAYANGKAN,' },
    { text: 'PARA ARKEOLOG' },
    { text: 'MEMBUKA MAKAM' },
    { text: 'FIRAUN DI MESIR' },
    { text: 'YANG SUDAH' },
    { text: 'TERSEGEL' },
    { text: '3.000 TAHUN.', accent: true },
  ]),
  // "Di dalam guci tanah liat, mereka menemukan madu kuno,"
  ...distributeSegment(5.15, 8.50, [
    { text: 'DI DALAM' },
    { text: 'GUCI TANAH LIAT,' },
    { text: 'MEREKA MENEMUKAN' },
    { text: 'MADU KUNO,', accent: true },
  ]),
  // "dan hebatnya, madu itu masih layak dimakan!"
  ...distributeSegment(8.55, 11.65, [
    { text: 'DAN HEBATNYA,' },
    { text: 'MADU ITU' },
    { text: 'MASIH LAYAK' },
    { text: 'DIMAKAN!', accent: true },
  ]),
  // "Sementara susu atau roti di dapur kita membusuk hanya dalam hitungan hari,"
  ...distributeSegment(11.75, 15.70, [
    { text: 'SEMENTARA SUSU' },
    { text: 'ATAU ROTI' },
    { text: 'DI DAPUR KITA' },
    { text: 'MEMBUSUK HANYA' },
    { text: 'DALAM HITUNGAN' },
    { text: 'HARI,', accent: true },
  ]),
  // "kenapa madu asli hampir mustahil basi?"
  ...distributeSegment(15.75, 18.55, [
    { text: 'KENAPA' },
    { text: 'MADU ASLI' },
    { text: 'HAMPIR MUSTAHIL' },
    { text: 'BASI?', accent: true },
  ]),

  // =========================================================================
  // BABAK 2 (18.60s - 41.86s) — 3 Senjata Alami & Osmosis Sarang Lebah
  // =========================================================================
  // "Rahasianya ada pada tiga senjata alami yang membuat bakteri mustahil bertahan hidup."
  ...distributeSegment(18.65, 23.68, [
    { text: 'RAHASIANYA' },
    { text: 'ADA PADA' },
    { text: 'TIGA SENJATA', accent: true },
    { text: 'ALAMI YANG' },
    { text: 'MEMBUAT BAKTERI' },
    { text: 'MUSTAHIL' },
    { text: 'BERTAHAN HIDUP.' },
  ]),
  // "Pertama, kadar air madu sangat rendah."
  ...distributeSegment(23.86, 26.20, [
    { text: 'PERTAMA,', accent: true },
    { text: 'KADAR AIR MADU' },
    { text: 'SANGAT RENDAH.', accent: true },
  ]),
  // "Di dalam sarang, lebah mengibaskan sayapnya terus-menerus untuk menguapkan air dari nektar bunga hingga tersisa cairan gula super pekat."
  ...distributeSegment(26.25, 34.10, [
    { text: 'DI DALAM SARANG,' },
    { text: 'LEBAH MENGIBASKAN' },
    { text: 'SAYAPNYA' },
    { text: 'TERUS-MENERUS' },
    { text: 'UNTUK MENGUAPKAN' },
    { text: 'AIR DARI' },
    { text: 'NEKTAR BUNGA' },
    { text: 'HINGGA TERSISA' },
    { text: 'CAIRAN GULA' },
    { text: 'SUPER PEKAT.', accent: true },
  ]),
  // "Begitu bakteri jatuh ke dalamnya, gula madu langsung menyedot seluruh air dari tubuh bakteri hingga mengering dan mati seketika."
  ...distributeSegment(34.15, 41.78, [
    { text: 'BEGITU BAKTERI' },
    { text: 'JATUH KE DALAMNYA,' },
    { text: 'GULA MADU' },
    { text: 'LANGSUNG MENYEDOT' },
    { text: 'SELURUH AIR' },
    { text: 'DARI TUBUH' },
    { text: 'BAKTERI HINGGA' },
    { text: 'MENGERING' },
    { text: 'DAN MATI' },
    { text: 'SEKETIKA.', accent: true },
  ]),

  // =========================================================================
  // BABAK 3 (41.86s - 57.20s) — Asam Alami & Hidrogen Peroksida
  // =========================================================================
  // "Kedua, madu secara alami bersifat cukup asam, menciptakan lingkungan yang terlalu ekstrem bagi mikroba pembusuk."
  ...distributeSegment(41.94, 48.56, [
    { text: 'KEDUA,', accent: true },
    { text: 'MADU SECARA' },
    { text: 'ALAMI BERSIFAT' },
    { text: 'CUKUP ASAM,', accent: true },
    { text: 'MENCIPTAKAN' },
    { text: 'LINGKUNGAN YANG' },
    { text: 'TERLALU EKSTREM' },
    { text: 'BAGI MIKROBA' },
    { text: 'PEMBUSUK.' },
  ]),
  // "Ketiga, saat mengolah nektar, lebah menambahkan enzim khusus yang menghasilkan hidrogen peroksida—zat antiseptik alami yang ikut membasmi kuman."
  ...distributeSegment(48.74, 57.15, [
    { text: 'KETIGA,', accent: true },
    { text: 'SAAT MENGOLAH' },
    { text: 'NEKTAR, LEBAH' },
    { text: 'MENAMBAHKAN' },
    { text: 'ENZIM KHUSUS', accent: true },
    { text: 'YANG MENGHASILKAN' },
    { text: 'HIDROGEN', accent: true },
    { text: 'PEROKSIDA—', accent: true },
    { text: 'ZAT ANTISEPTIK' },
    { text: 'ALAMI YANG' },
    { text: 'IKUT MEMBASMI' },
    { text: 'KUMAN.' },
  ]),

  // =========================================================================
  // BABAK 4 (57.20s - 74.98s) — Syarat Tutup Rapat & Madu Mengkristal
  // =========================================================================
  // "Tapi ada satu syarat mutlak: toplesnya harus tertutup rapat."
  ...distributeSegment(57.25, 59.20, [
    { text: 'TAPI ADA' },
    { text: 'SATU SYARAT' },
    { text: 'MUTLAK:' },
    { text: 'TOPLESNYA' },
  ]),
  ...distributeSegment(59.36, 61.20, [
    { text: 'HARUS' },
    { text: 'TERTUTUP RAPAT.', accent: true },
  ]),
  // "Karena madu mudah menyerap kelembapan udara, air yang masuk dari tutup terbuka atau sendok basah bisa memicu jamur."
  ...distributeSegment(61.25, 67.80, [
    { text: 'KARENA MADU' },
    { text: 'MUDAH MENYERAP' },
    { text: 'KELEMBAPAN UDARA,' },
    { text: 'AIR YANG MASUK' },
    { text: 'DARI TUTUP' },
    { text: 'TERBUKA ATAU' },
    { text: 'SENDOK BASAH' },
    { text: 'BISA MEMICU' },
    { text: 'JAMUR.', accent: true },
  ]),
  // "Dan tenang, kalau madu mengkristal di lemari, itu bukan basi—cukup rendam botolnya di air hangat agar kembali cair."
  ...distributeSegment(67.85, 74.90, [
    { text: 'DAN TENANG,' },
    { text: 'KALAU MADU' },
    { text: 'MENGKRISTAL', accent: true },
    { text: 'DI LEMARI,' },
    { text: 'ITU BUKAN BASI—', accent: true },
    { text: 'CUKUP RENDAM' },
    { text: 'BOTOLNYA DI' },
    { text: 'AIR HANGAT', accent: true },
    { text: 'AGAR KEMBALI' },
    { text: 'CAIR.' },
  ]),

  // =========================================================================
  // BABAK 5 (74.98s - 89.30s) — Tanggal Kedaluwarsa vs Emas Cair Abadi
  // =========================================================================
  // "Jadi, lain kali kamu melihat tanggal kedaluwarsa di botol madu murni, ingatlah..."
  ...distributeSegment(75.06, 79.60, [
    { text: 'JADI, LAIN KALI' },
    { text: 'KAMU MELIHAT' },
    { text: 'TANGGAL' },
    { text: 'KEDALUWARSA', accent: true },
    { text: 'DI BOTOL' },
    { text: 'MADU MURNI,' },
    { text: 'INGATLAH...', accent: true },
  ]),
  // "batas waktu itu biasanya hanya untuk kemasannya,"
  ...distributeSegment(79.65, 83.00, [
    { text: 'BATAS WAKTU' },
    { text: 'ITU BIASANYA' },
    { text: 'HANYA UNTUK' },
    { text: 'KEMASANNYA,', accent: true },
  ]),
  // "karena selama tertutup rapat, emas cair buatan lebah ini bisa hidup lebih lama dari sebuah peradaban."
  ...distributeSegment(83.05, 88.66, [
    { text: 'KARENA SELAMA' },
    { text: 'TERTUTUP RAPAT,' },
    { text: 'EMAS CAIR', accent: true },
    { text: 'BUATAN LEBAH INI' },
    { text: 'BISA HIDUP' },
    { text: 'LEBIH LAMA' },
    { text: 'DARI SEBUAH' },
    { text: 'PERADABAN.', accent: true },
  ]),
];

export function updateMaduSubtitleDOM(el, t) {
  let active = null;
  for (let i = 0; i < MADU_SUBTITLES.length; i++) {
    const s = MADU_SUBTITLES[i];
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
