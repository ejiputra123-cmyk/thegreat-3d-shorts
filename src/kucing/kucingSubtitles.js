/**
 * 100% VERBATIM LOCKED word-level subtitle timeline synced to:
 *   assets/audio/kucing_mendarat_voiceover_full.mp3 (Exact Duration: 87.17s, FFmpeg silencedetect pauses)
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

export const KUCING_SUBTITLES = [
  // =========================================================================
  // BABAK 1 (0.00 - 15.10s) — Ruang Keluarga: Kucing Terpeleset dari Lemari
  // =========================================================================
  ...distributeSegment(0.06, 2.58, [
    { text: 'PERNAH MELIHAT' },
    { text: 'KUCING TERPELESET', accent: true },
    { text: 'DARI LEMARI TINGGI,' },
  ]),
  ...distributeSegment(2.78, 8.25, [
    { text: 'LALU DALAM' },
    { text: 'SEKEJAP' },
    { text: 'MEMBALIKKAN TUBUH' },
    { text: 'DI UDARA' },
    { text: 'DAN MENDARAT MULUS', accent: true },
    { text: 'DENGAN KEEMPAT' },
    { text: 'KAKINYA SEPERTI' },
    { text: 'NINJA?', accent: true },
  ]),
  ...distributeSegment(8.53, 11.69, [
    { text: 'PADAHAL,' },
    { text: 'DI UDARA' },
    { text: 'TIDAK ADA PIJAKAN' },
    { text: 'UNTUK MENDORONG' },
    { text: 'TUBUH.' },
  ]),
  ...distributeSegment(11.97, 14.95, [
    { text: 'BAGAIMANA KUCING' },
    { text: 'BISA BERPUTAR' },
    { text: 'TANPA MELANGGAR' },
    { text: 'HUKUM FISIKA?', accent: true },
  ]),

  // =========================================================================
  // BABAK 2 (15.10 - 30.05s) — Lab Telinga Dalam: Giroskop Hidup
  // =========================================================================
  ...distributeSegment(15.24, 17.90, [
    { text: 'RAHASIANYA DISEBUT' },
    { text: 'REFLEKS MELURUSKAN', accent: true },
    { text: 'DIRI,' },
  ]),
  ...distributeSegment(18.08, 20.44, [
    { text: 'YANG DIMULAI' },
    { text: 'DARI TELINGA' },
    { text: 'BAGIAN DALAM' },
    { text: 'KUCING.' },
  ]),
  ...distributeSegment(20.69, 24.73, [
    { text: 'DI SANA TERDAPAT' },
    { text: 'ORGAN KESEIMBANGAN' },
    { text: 'SUPER CEPAT' },
    { text: 'BAK GIROSKOP', accent: true },
    { text: 'HIDUP.', accent: true },
  ]),
  ...distributeSegment(24.97, 29.92, [
    { text: 'BEGITU JATUH,' },
    { text: 'OTAKNYA LANGSUNG' },
    { text: 'TAHU DALAM' },
    { text: 'SEPERSEKIAN DETIK' },
    { text: 'MANA ARAH' },
    { text: 'ATAS DAN BAWAH.', accent: true },
  ]),

  // =========================================================================
  // BABAK 3 (30.05 - 50.86s) — Gerak Lambat Tahap 1: Depan Berputar Dulu
  // =========================================================================
  ...distributeSegment(30.18, 33.94, [
    { text: 'TRIK FISIKANYA' },
    { text: 'ADA PADA' },
    { text: 'TULANG BELAKANG', accent: true },
    { text: 'KUCING YANG' },
    { text: 'SANGAT LENTUR.' },
  ]),
  ...distributeSegment(34.20, 36.62, [
    { text: 'ALIH-ALIH BERPUTAR' },
    { text: 'SEBAGAI SATU' },
    { text: 'BATANG KAKU,' },
  ]),
  ...distributeSegment(36.81, 39.07, [
    { text: 'KUCING MEMBAGI' },
    { text: 'TUBUHNYA JADI' },
    { text: 'DUA BAGIAN:' },
  ]),
  ...distributeSegment(39.30, 40.49, [
    { text: 'DEPAN DAN', accent: true },
    { text: 'BELAKANG.', accent: true },
  ]),
  ...distributeSegment(40.76, 46.64, [
    { text: 'PERTAMA,' },
    { text: 'IA MENARIK' },
    { text: 'KEDUA KAKI DEPAN' },
    { text: 'RAPAT KE DADA', accent: true },
    { text: 'AGAR BAGIAN DEPAN' },
    { text: 'BERPUTAR CEPAT' },
    { text: 'MENGHADAP TANAH,' },
  ]),
  ...distributeSegment(46.86, 50.73, [
    { text: 'SEMENTARA KAKI' },
    { text: 'BELAKANG DIRENTANGKAN', accent: true },
    { text: 'LEBAR AGAR' },
    { text: 'TIDAK IKUT' },
    { text: 'TERPUTAR BALIK.' },
  ]),

  // =========================================================================
  // BABAK 4 (50.86 - 63.76s) — Tahap 2 + Analogi Atlet Seluncur Es
  // =========================================================================
  ...distributeSegment(51.00, 53.21, [
    { text: 'DETIK BERIKUTNYA,' },
    { text: 'IA BERTUKAR' },
    { text: 'POSISI:' },
  ]),
  ...distributeSegment(53.42, 58.94, [
    { text: 'KAKI DEPAN' },
    { text: 'DIRENTANGKAN,' },
    { text: 'LALU KAKI BELAKANG' },
    { text: 'DITARIK MASUK', accent: true },
    { text: 'AGAR PINGGULNYA' },
    { text: 'IKUT BERPUTAR' },
    { text: 'MENYUSUL,' },
  ]),
  ...distributeSegment(59.15, 63.61, [
    { text: 'PERSIS SEPERTI' },
    { text: 'ATLET SELUNCUR ES', accent: true },
    { text: 'YANG MENGATUR' },
    { text: 'KECEPATAN PUTARAN' },
    { text: 'DENGAN TANGANNYA!' },
  ]),

  // =========================================================================
  // BABAK 5 (63.76 - 78.13s) — Pendaratan Peredam Kejut + Pesan Keselamatan
  // =========================================================================
  ...distributeSegment(63.91, 68.11, [
    { text: 'SEBELUM MENYENTUH' },
    { text: 'LANTAI, KUCING' },
    { text: 'MELENGKUNGKAN PUNGGUNG', accent: true },
    { text: 'UNTUK MEMPERLAMBAT' },
    { text: 'JATUH,' },
  ]),
  ...distributeSegment(68.36, 71.19, [
    { text: 'LALU MENEKUK' },
    { text: 'KAKINYA YANG LENTUR' },
    { text: 'BAGAI PEREDAM KEJUT.', accent: true },
  ]),
  ...distributeSegment(71.48, 72.15, [
    { text: 'MESKI HEBAT,' },
  ]),
  ...distributeSegment(72.34, 76.04, [
    { text: 'KUCING TETAP BISA' },
    { text: 'TERLUKA JIKA JATUH' },
    { text: 'TERLALU TINGGI' },
    { text: 'ATAU RENDAH,' },
  ]),
  ...distributeSegment(76.27, 77.99, [
    { text: 'JADI JANGAN' },
    { text: 'PERNAH DICOBA YA!', accent: true },
  ]),

  // =========================================================================
  // BABAK 6 (78.13 - 87.60s) — Penutup: Fisikawan Mungil
  // =========================================================================
  ...distributeSegment(78.27, 78.90, [
    { text: 'SINGKATNYA,' },
  ]),
  ...distributeSegment(79.10, 86.90, [
    { text: 'SETIAP KALI' },
    { text: 'KUCING MENDARAT' },
    { text: 'MULUS DI DEPANMU,' },
    { text: 'KAMU SEDANG' },
    { text: 'MENYAKSIKAN' },
    { text: 'FISIKAWAN MUNGIL', accent: true },
    { text: 'MEMECAHKAN TEKA-TEKI' },
    { text: 'GERAK UDARA' },
    { text: 'KURANG DARI' },
    { text: 'SETENGAH DETIK.', accent: true },
  ]),
];

export function updateKucingSubtitleDOM(el, t) {
  let active = null;
  for (let i = 0; i < KUCING_SUBTITLES.length; i++) {
    const s = KUCING_SUBTITLES[i];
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
