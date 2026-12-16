/**
 * 100% VERBATIM LOCKED word-level subtitle timeline synced via FFmpeg silencedetect
 * to official audio: assets/audio/uang_kertas_voiceover_full.mp3 (Exact Duration: 85.710s).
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

export const UANG_SUBTITLES = [
  // =========================================================================
  // BABAK 1 (0.00 - 13.30s) — Ruang Laundry: Misteri Uang di Mesin Cuci
  // =========================================================================
  ...distributeSegment(0.128, 2.919, [
    { text: 'PERNAH GAK' },
    { text: 'KAMU LUPA' },
    { text: 'MENGELUARKAN' },
    { text: 'UANG', accent: true },
    { text: 'DARI SAKU' },
    { text: 'CELANA,' },
  ]),
  ...distributeSegment(2.991, 4.679, [
    { text: 'LALU IKUT' },
    { text: 'TERCUCI' },
    { text: 'DI MESIN', accent: true },
    { text: 'CUCI?', accent: true },
  ]),
  ...distributeSegment(5.060, 5.696, [
    { text: 'ANEHNYA,' },
  ]),
  ...distributeSegment(5.817, 6.798, [
    { text: 'PAS CUCIAN' },
    { text: 'SELESAI,' },
  ]),
  ...distributeSegment(6.913, 9.879, [
    { text: 'STRUK BELANJA' },
    { text: 'DI SAKU' },
    { text: 'YANG SAMA' },
    { text: 'SUDAH HANCUR', accent: true },
    { text: 'JADI BUBUR,', accent: true },
  ]),
  ...distributeSegment(10.168, 12.143, [
    { text: 'TAPI UANG' },
    { text: 'KERTASNYA' },
    { text: 'MALAH' },
    { text: 'MASIH UTUH.', accent: true },
  ]),
  ...distributeSegment(12.518, 13.075, [
    { text: 'KOK BISA?', accent: true },
  ]),

  // =========================================================================
  // BABAK 2 (13.30 - 32.88s) — Meja Lab Material: Bubur Kayu & Serat Pendek
  // =========================================================================
  ...distributeSegment(13.503, 14.744, [
    { text: 'JAWABANNYA' },
    { text: 'SEDERHANA.' },
  ]),
  ...distributeSegment(15.087, 16.857, [
    { text: 'MESKI KITA' },
    { text: 'MENYEBUTNYA' },
    { text: 'UANG KERTAS,', accent: true },
  ]),
  ...distributeSegment(16.978, 20.904, [
    { text: 'BENDA YANG' },
    { text: 'ADA DI' },
    { text: 'DOMPETMU ITU' },
    { text: 'SEBENARNYA' },
    { text: 'BUKAN TERBUAT', accent: true },
    { text: 'DARI KERTAS' },
    { text: 'BIASA.', accent: true },
  ]),
  ...distributeSegment(21.323, 24.822, [
    { text: 'KERTAS BUKU' },
    { text: 'ATAU STRUK' },
    { text: 'BELANJA' },
    { text: 'DIBUAT DARI' },
    { text: 'BUBUR KAYU.', accent: true },
  ]),
  ...distributeSegment(25.186, 26.377, [
    { text: 'SERAT KAYU' },
    { text: 'ITU PENDEK,', accent: true },
  ]),
  ...distributeSegment(26.677, 28.449, [
    { text: 'KAKU,', accent: true },
    { text: 'DAN MUDAH' },
    { text: 'MENYERAP AIR.' },
  ]),
  ...distributeSegment(28.812, 30.271, [
    { text: 'BEGITU BASAH' },
    { text: 'ATAU TERGESEK,' },
  ]),
  ...distributeSegment(30.460, 32.684, [
    { text: 'IKATAN SERATNYA' },
    { text: 'LANGSUNG BUYAR', accent: true },
    { text: 'DAN SOBEK.', accent: true },
  ]),

  // =========================================================================
  // BABAK 3 (32.88 - 49.20s) — Workshop Tekstil: Serat Kapas & Linen
  // =========================================================================
  ...distributeSegment(33.078, 33.661, [
    { text: 'SEBALIKNYA,' },
  ]),
  ...distributeSegment(33.911, 35.537, [
    { text: 'MAYORITAS' },
    { text: 'UANG KERTAS' },
    { text: 'DI DUNIA,' },
  ]),
  ...distributeSegment(35.643, 37.086, [
    { text: 'TERMASUK' },
    { text: 'RUPIAH', accent: true },
    { text: 'DAN DOLAR,', accent: true },
  ]),
  ...distributeSegment(37.290, 38.917, [
    { text: 'DIBUAT DARI' },
    { text: 'SERAT KAPAS,', accent: true },
  ]),
  ...distributeSegment(39.198, 41.605, [
    { text: 'BAHAN YANG' },
    { text: 'SAMA DENGAN' },
    { text: 'KAOS YANG', accent: true },
    { text: 'KAMU PAKAI' },
    { text: 'SEKARANG,' },
  ]),
  ...distributeSegment(41.871, 43.626, [
    { text: 'KADANG DICAMPUR' },
    { text: 'SEDIKIT' },
    { text: 'SERAT LINEN.', accent: true },
  ]),
  ...distributeSegment(43.986, 45.926, [
    { text: 'SERAT KAPAS' },
    { text: 'JAUH LEBIH' },
    { text: 'PANJANG,', accent: true },
  ]),
  ...distributeSegment(46.047, 49.014, [
    { text: 'LENTUR,', accent: true },
    { text: 'DAN SALING' },
    { text: 'MENGIKAT ERAT' },
    { text: 'SEPERTI' },
    { text: 'ANYAMAN KAIN.', accent: true },
  ]),

  // =========================================================================
  // BABAK 4 (49.20 - 56.55s) — Mesin Uji Lipat Mekanik: Tahan Air & 4.000x
  // =========================================================================
  ...distributeSegment(49.369, 52.217, [
    { text: 'ITULAH SEBABNYA' },
    { text: 'UANG TIDAK' },
    { text: 'GAMPANG HANCUR', accent: true },
    { text: 'KENA AIR' },
  ]),
  ...distributeSegment(52.420, 54.166, [
    { text: 'DAN BISA' },
    { text: 'DILIPAT' },
    { text: 'BOLAK-BALIK' },
  ]),
  ...distributeSegment(54.268, 56.339, [
    { text: 'SAMPAI EMPAT', accent: true },
    { text: 'RIBU KALI', accent: true },
    { text: 'SEBELUM' },
    { text: 'AKHIRNYA ROBEK.' },
  ]),

  // =========================================================================
  // BABAK 5 (56.55 - 75.60s) — Ruang Inspeksi Forensik: 4 Fitur Anti-Pemalsuan
  // =========================================================================
  ...distributeSegment(56.750, 57.747, [
    { text: 'BUKAN CUMA' },
    { text: 'SOAL AWET.' },
  ]),
  ...distributeSegment(58.110, 63.045, [
    { text: 'BAHAN SERAT' },
    { text: 'KAPAS JUGA' },
    { text: 'JADI TEMPAT' },
    { text: 'SEMPURNA' },
    { text: 'UNTUK MENANAM' },
    { text: 'BERBAGAI FITUR' },
    { text: 'ANTI PEMALSUAN.', accent: true },
  ]),
  ...distributeSegment(63.407, 66.359, [
    { text: 'MULAI DARI' },
    { text: 'TANDA AIR', accent: true },
    { text: 'YANG DIBENTUK' },
    { text: 'LANGSUNG DARI' },
    { text: 'KETEBALAN SERAT,' },
  ]),
  ...distributeSegment(66.702, 68.659, [
    { text: 'BENANG PENGAMAN', accent: true },
    { text: 'YANG DISELIPKAN' },
    { text: 'DI DALAMNYA,' },
  ]),
  ...distributeSegment(69.015, 71.388, [
    { text: 'TINTA TIMBUL', accent: true },
    { text: 'YANG TERASA' },
    { text: 'KASAR SAAT' },
    { text: 'DIRABA,' },
  ]),
  ...distributeSegment(71.658, 75.395, [
    { text: 'SAMPAI POLA' },
    { text: 'RAHASIA YANG', accent: true },
    { text: 'BARU MENYALA' },
    { text: 'DI BAWAH' },
    { text: 'SINAR' },
    { text: 'ULTRAVIOLET.', accent: true },
  ]),

  // =========================================================================
  // BABAK 6 (75.60 - 86.00s) — Penutup: Kain Kapas Berteknologi Tinggi
  // =========================================================================
  ...distributeSegment(75.795, 79.086, [
    { text: 'JADI, LAIN' },
    { text: 'KALI KAMU' },
    { text: 'MEROGOH DOMPET' },
    { text: 'DAN MEMEGANG' },
    { text: 'SELEMBAR UANG,' },
  ]),
  ...distributeSegment(79.307, 79.795, [
    { text: 'INGAT YA.', accent: true },
  ]),
  ...distributeSegment(80.118, 82.275, [
    { text: 'KAMU SEBENARNYA' },
    { text: 'BUKAN SEDANG' },
    { text: 'MEMEGANG KERTAS,' },
  ]),
  ...distributeSegment(82.539, 84.566, [
    { text: 'MELAINKAN' },
    { text: 'SELEMBAR' },
    { text: 'KAIN KAPAS', accent: true },
  ]),
  ...distributeSegment(84.703, 85.541, [
    { text: 'BERTEKNOLOGI', accent: true },
    { text: 'TINGGI.', accent: true },
  ]),
];

export function updateUangSubtitleDOM(el, t) {
  let active = null;
  for (let i = 0; i < UANG_SUBTITLES.length; i++) {
    const s = UANG_SUBTITLES[i];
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
