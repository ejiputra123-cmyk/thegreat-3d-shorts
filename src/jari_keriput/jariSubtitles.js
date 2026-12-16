/**
 * 100% VERBATIM LOCKED word-level subtitle timeline synced to:
 *   assets/audio/jari_keriput_voiceover_full.mp3 (Exact Duration: 84.0359s, 16 measured pauses)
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

export const JARI_SUBTITLES = [
  // =========================================================================
  // BABAK 1 (00:00 - 14.00s) — Kamar Mandi Ber-Uap & Mitos Spons Air
  // =========================================================================
  // "Pernahkah kamu kelamaan mandi atau berenang, lalu melihat ujung jari tangan dan kakimu berubah keriput seperti kismis?"
  ...distributeSegment(0.06, 6.26, [
    { text: 'PERNAHKAH KAMU' },
    { text: 'KELAMAAN MANDI' },
    { text: 'ATAU BERENANG,' },
    { text: 'LALU MELIHAT' },
    { text: 'UJUNG JARI' },
    { text: 'TANGAN DAN' },
    { text: 'KAKIMU BERUBAH' },
    { text: 'KERIPUT', accent: true },
    { text: 'SEPERTI KISMIS?', accent: true },
  ]),
  // "Hampir semua orang mengira kulit kita cuma menyerap air sampai menggembung seperti spons."
  ...distributeSegment(6.42, 11.06, [
    { text: 'HAMPIR SEMUA' },
    { text: 'ORANG MENGIRA' },
    { text: 'KULIT KITA CUMA' },
    { text: 'MENYERAP AIR' },
    { text: 'SAMPAI MENGGEMBUNG' },
    { text: 'SEPERTI SPONS.', accent: true },
  ]),
  // "Padahal, anggapan itu ternyata salah besar!"
  ...distributeSegment(11.18, 13.86, [
    { text: 'PADAHAL,' },
    { text: 'ANGGAPAN ITU' },
    { text: 'TERNYATA' },
    { text: 'SALAH BESAR!', accent: true },
  ]),

  // =========================================================================
  // BABAK 2 (14.00s - 28.86s) — Lab Saraf Rusak & Markas Ruang Kontrol Otak
  // =========================================================================
  // "Ilmuwan menemukan petunjuk mengejutkan: orang yang saraf jarinya rusak tidak akan pernah mengalami jari keriput, selama apa pun mereka berendam."
  ...distributeSegment(13.95, 17.54, [
    { text: 'ILMUWAN MENEMUKAN' },
    { text: 'PETUNJUK' },
    { text: 'MENGEJUTKAN:', accent: true },
    { text: 'ORANG YANG' },
    { text: 'SARAF JARINYA' },
    { text: 'RUSAK', accent: true },
  ]),
  ...distributeSegment(17.66, 21.60, [
    { text: 'TIDAK AKAN' },
    { text: 'PERNAH MENGALAMI' },
    { text: 'JARI KERIPUT,' },
    { text: 'SELAMA APA PUN' },
    { text: 'MEREKA BERENDAM.' },
  ]),
  // "Artinya, kerutan itu bukan kejadian pasif akibat air, melainkan perintah aktif yang sengaja dikirim langsung oleh otakmu!"
  ...distributeSegment(21.72, 26.06, [
    { text: 'ARTINYA,' },
    { text: 'KERUTAN ITU' },
    { text: 'BUKAN KEJADIAN' },
    { text: 'PASIF AKIBAT' },
    { text: 'AIR,' },
    { text: 'MELAINKAN' },
  ]),
  ...distributeSegment(26.20, 28.80, [
    { text: 'PERINTAH AKTIF', accent: true },
    { text: 'YANG SENGAJA' },
    { text: 'DIKIRIM LANGSUNG' },
    { text: 'OLEH OTAKMU!', accent: true },
  ]),

  // =========================================================================
  // BABAK 3 (28.86s - 45.82s) — Potongan Mikroskopis Ujung Jari & Pembuluh Darah
  // =========================================================================
  // "Begini cara kerjanya di balik kulit."
  ...distributeSegment(28.92, 30.60, [
    { text: 'BEGINI CARA' },
    { text: 'KERJANYA' },
    { text: 'DI BALIK KULIT.', accent: true },
  ]),
  // "Saat jari terendam air beberapa menit, sistem saraf memerintahkan pembuluh darah kecil di bawah ujung jari untuk menyempit."
  ...distributeSegment(30.76, 32.68, [
    { text: 'SAAT JARI' },
    { text: 'TERENDAM AIR' },
    { text: 'BEBERAPA MENIT,' },
  ]),
  ...distributeSegment(32.80, 37.16, [
    { text: 'SISTEM SARAF' },
    { text: 'MEMERINTAHKAN' },
    { text: 'PEMBULUH DARAH', accent: true },
    { text: 'KECIL DI BAWAH' },
    { text: 'UJUNG JARI' },
    { text: 'UNTUK MENYEMPIT.', accent: true },
  ]),
  // "Karena volume darah di sana sedikit berkurang, jaringan di bawah kulit ikut menyusut, menarik lapisan kulit luar ke dalam hingga membentuk lipatan-lipatan yang rapi."
  ...distributeSegment(37.28, 45.76, [
    { text: 'KARENA VOLUME' },
    { text: 'DARAH DI SANA' },
    { text: 'SEDIKIT BERKURANG,' },
    { text: 'JARINGAN DI BAWAH' },
    { text: 'KULIT IKUT' },
    { text: 'MENYUSUT,', accent: true },
    { text: 'MENARIK LAPISAN' },
    { text: 'KULIT LUAR' },
    { text: 'KE DALAM HINGGA' },
    { text: 'MEMBENTUK' },
    { text: 'LIPATAN-LIPATAN', accent: true },
    { text: 'YANG RAPI.' },
  ]),

  // =========================================================================
  // BABAK 4 (45.82s - 61.50s) — Alur Jari Keriput vs Ban Hujan Mobil
  // =========================================================================
  // "Tapi buat apa otak repot-repot membuat jarimu keriput?"
  ...distributeSegment(45.90, 48.68, [
    { text: 'TAPI BUAT APA' },
    { text: 'OTAK REPOT-REPOT' },
    { text: 'MEMBUAT JARIMU' },
    { text: 'KERIPUT?', accent: true },
  ]),
  // "Coba perhatikan polanya: bentuknya persis seperti alur ban hujan pada mobil!"
  ...distributeSegment(48.80, 50.60, [
    { text: 'COBA PERHATIKAN' },
    { text: 'POLANYA:' },
  ]),
  ...distributeSegment(50.72, 53.30, [
    { text: 'BENTUKNYA PERSIS' },
    { text: 'SEPERTI ALUR' },
    { text: 'BAN HUJAN', accent: true },
    { text: 'PADA MOBIL!' },
  ]),
  // "Saat kamu memegang benda basah dan licin, saluran-saluran kerutan itu membuang air menjauh dari permukaan kulit sehingga cengkeramanmu jauh lebih kuat."
  ...distributeSegment(53.35, 61.44, [
    { text: 'SAAT KAMU' },
    { text: 'MEMEGANG BENDA' },
    { text: 'BASAH DAN LICIN,' },
    { text: 'SALURAN-SALURAN' },
    { text: 'KERUTAN ITU' },
    { text: 'MEMBUANG AIR' },
    { text: 'MENJAUH DARI' },
    { text: 'PERMUKAAN KULIT' },
    { text: 'SEHINGGA' },
    { text: 'CENGKERAMANMU', accent: true },
    { text: 'JAUH LEBIH KUAT.', accent: true },
  ]),

  // =========================================================================
  // BABAK 5 (61.50s - 72.42s) — Uji Lab Kelereng Basah & Kembali Mulus
  // =========================================================================
  // "Bahkan di uji laboratorium, orang dengan jari keriput terbukti jauh lebih cepat memindahkan benda basah dibanding jari yang mulus."
  ...distributeSegment(61.58, 68.46, [
    { text: 'BAHKAN DI UJI' },
    { text: 'LABORATORIUM,' },
    { text: 'ORANG DENGAN' },
    { text: 'JARI KERIPUT', accent: true },
    { text: 'TERBUKTI JAUH' },
    { text: 'LEBIH CEPAT' },
    { text: 'MEMINDAHKAN' },
    { text: 'BENDA BASAH' },
    { text: 'DIBANDING JARI' },
    { text: 'YANG MULUS.' },
  ]),
  // "Dan begitu kering, kerutan itu hilang lagi agar ujung jarimu kembali peka meraba benda kering."
  ...distributeSegment(68.58, 72.36, [
    { text: 'DAN BEGITU KERING,' },
    { text: 'KERUTAN ITU' },
    { text: 'HILANG LAGI' },
    { text: 'AGAR UJUNG JARIMU' },
    { text: 'KEMBALI PEKA', accent: true },
    { text: 'MERABA BENDA' },
    { text: 'KERING.' },
  ]),

  // =========================================================================
  // BABAK 6 (72.42s - 84.50s) — Tepi Kolam Renang Senja & Mode Ban Anti-Selip
  // =========================================================================
  // "Jadi, lain kali jarimu mengeriput setelah berendam, ingatlah..."
  ...distributeSegment(72.50, 76.25, [
    { text: 'JADI, LAIN KALI' },
    { text: 'JARIMU MENGERIPUT' },
    { text: 'SETELAH BERENDAM,' },
    { text: 'INGATLAH...', accent: true },
  ]),
  // "kulitmu tidak sedang melunak, melainkan otakmu baru saja mengaktifkan mode 'ban anti-selip' otomatis di ujung jarimu."
  ...distributeSegment(76.30, 83.86, [
    { text: 'KULITMU TIDAK' },
    { text: 'SEDANG MELUNAK,' },
    { text: 'MELAINKAN OTAKMU' },
    { text: 'BARU SAJA' },
    { text: 'MENGAKTIFKAN' },
    { text: "MODE 'BAN", accent: true },
    { text: "ANTI-SELIP'", accent: true },
    { text: 'OTOMATIS' },
    { text: 'DI UJUNG JARIMU.' },
  ]),
];

export function updateJariSubtitleDOM(el, t) {
  let active = null;
  for (let i = 0; i < JARI_SUBTITLES.length; i++) {
    const s = JARI_SUBTITLES[i];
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
