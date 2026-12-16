/**
 * 100% VERBATIM LOCKED word-level subtitle timeline synced to:
 *   assets/audio/ban_hitam_voiceover_full.mp3 (Exact Duration: 88.1894s, 25 measured speech segments)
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

export const BAN_HITAM_SUBTITLES = [
  // =========================================================================
  // BABAK 1 (00:00 - 19.40s) — Jalan Raya Warna-Warni -> 1910 Ban Putih Polos
  // =========================================================================
  // [00] 0.08s - 1.82s: "Coba perhatikan jalanan di sekitarmu."
  ...distributeSegment(0.08, 1.82, [
    { text: 'COBA PERHATIKAN' },
    { text: 'JALANAN' },
    { text: 'DI SEKITARMU.' },
  ]),
  // [01] 2.14s - 4.32s: "Mobil dan motor punya warna bodi beragam:"
  ...distributeSegment(2.14, 4.32, [
    { text: 'MOBIL DAN' },
    { text: 'MOTOR PUNYA' },
    { text: 'WARNA BODI' },
    { text: 'BERAGAM:', accent: true },
  ]),
  // [02] 4.60s - 7.40s: "merah, biru, putih, sampai kuning mencolok."
  ...distributeSegment(4.60, 7.40, [
    { text: 'MERAH,', accent: true },
    { text: 'BIRU,', accent: true },
    { text: 'PUTIH,', accent: true },
    { text: 'SAMPAI KUNING' },
    { text: 'MENCOLOK.', accent: true },
  ]),
  // [03] 7.78s - 10.52s: "Tapi anehnya, semua bannya tetap berwarna hitam."
  ...distributeSegment(7.78, 10.52, [
    { text: 'TAPI ANEHNYA,' },
    { text: 'SEMUA BANNYA' },
    { text: 'TETAP BERWARNA' },
    { text: 'HITAM.', accent: true },
  ]),
  // [04] 10.84s - 14.06s: "Banyak orang mengira alasannya cuma biar tidak gampang terlihat kotor."
  ...distributeSegment(10.84, 14.06, [
    { text: 'BANYAK ORANG' },
    { text: 'MENGIRA' },
    { text: 'ALASANNYA CUMA' },
    { text: 'BIAR TIDAK' },
    { text: 'GAMPANG TERLIHAT' },
    { text: 'KOTOR.', accent: true },
  ]),
  // [05] 14.34s - 16.72s: "Padahal, lebih dari 100 tahun lalu,"
  ...distributeSegment(14.34, 16.72, [
    { text: 'PADAHAL,' },
    { text: 'LEBIH DARI' },
    { text: '100 TAHUN', accent: true },
    { text: 'LALU,' },
  ]),
  // [06] 16.88s - 19.20s: "ban mobil justru berwarna putih polos!"
  ...distributeSegment(16.88, 19.20, [
    { text: 'BAN MOBIL' },
    { text: 'JUSTRU BERWARNA' },
    { text: 'PUTIH POLOS!', accent: true },
  ]),

  // =========================================================================
  // BABAK 2 (19.40s - 36.68s) — Kebun Karet & Rapuhnya Ban Putih Murni
  // =========================================================================
  // [07] 19.56s - 23.34s: "Aslinya, karet alam berasal dari getah pohon yang berwarna putih susu."
  ...distributeSegment(19.56, 23.34, [
    { text: 'ASLINYA,' },
    { text: 'KARET ALAM' },
    { text: 'BERASAL DARI' },
    { text: 'GETAH POHON' },
    { text: 'YANG BERWARNA' },
    { text: 'PUTIH SUSU.', accent: true },
  ]),
  // [08] 23.62s - 28.12s: "Karena itulah mobil-mobil klasik awal abad ke-20 melaju dengan ban putih bersih."
  ...distributeSegment(23.62, 28.12, [
    { text: 'KARENA ITULAH' },
    { text: 'MOBIL-MOBIL' },
    { text: 'KLASIK AWAL' },
    { text: 'ABAD KE-20' },
    { text: 'MELAJU DENGAN' },
    { text: 'BAN PUTIH' },
    { text: 'BERSIH.', accent: true },
  ]),
  // [09] 28.52s - 30.88s: "Masalahnya, ban karet murni sangat lemah:"
  ...distributeSegment(28.52, 30.88, [
    { text: 'MASALAHNYA,' },
    { text: 'BAN KARET' },
    { text: 'MURNI' },
    { text: 'SANGAT LEMAH:', accent: true },
  ]),
  // [10] 31.14s - 34.00s: "baru dipakai beberapa ribu kilometer, bannya langsung retak,"
  ...distributeSegment(31.14, 34.00, [
    { text: 'BARU DIPAKAI' },
    { text: 'BEBERAPA RIBU' },
    { text: 'KILOMETER,' },
    { text: 'BANNYA LANGSUNG' },
    { text: 'RETAK,', accent: true },
  ]),
  // [11] 34.24s - 36.52s: "cepat botak, dan gampang pecah kepanasan."
  ...distributeSegment(34.24, 36.52, [
    { text: 'CEPAT BOTAK,' },
    { text: 'DAN GAMPANG' },
    { text: 'PECAH', accent: true },
    { text: 'KEPANASAN.', accent: true },
  ]),

  // =========================================================================
  // BABAK 3 (36.68s - 51.60s) — Pabrik Mixer Karbon Hitam & Uji Gesekan
  // =========================================================================
  // [12] 36.82s - 42.50s: "Segalanya berubah ketika para insinyur mencampurkan bubuk khusus bernama karbon hitam ke dalam adonan karet."
  ...distributeSegment(36.82, 42.50, [
    { text: 'SEGALANYA' },
    { text: 'BERUBAH' },
    { text: 'KETIKA PARA' },
    { text: 'INSINYUR' },
    { text: 'MENCAMPURKAN' },
    { text: 'BUBUK KHUSUS' },
    { text: 'BERNAMA' },
    { text: 'KARBON HITAM', accent: true },
    { text: 'KE DALAM' },
    { text: 'ADONAN KARET.' },
  ]),
  // [13] 42.84s - 44.42s: "Hasilnya luar biasa."
  ...distributeSegment(42.84, 44.42, [
    { text: 'HASILNYA' },
    { text: 'LUAR BIASA.', accent: true },
  ]),
  // [14] 44.74s - 51.46s: "Pertama, karbon hitam mengikat struktur karet sehingga daya tahannya melonjak berkali-kali lipat melawan gesekan aspal kasar."
  ...distributeSegment(44.74, 51.46, [
    { text: 'PERTAMA,', accent: true },
    { text: 'KARBON HITAM' },
    { text: 'MENGIKAT' },
    { text: 'STRUKTUR KARET' },
    { text: 'SEHINGGA' },
    { text: 'DAYA TAHANNYA' },
    { text: 'MELONJAK', accent: true },
    { text: 'BERKALI-KALI' },
    { text: 'LIPAT MELAWAN' },
    { text: 'GESEKAN' },
    { text: 'ASPAL KASAR.', accent: true },
  ]),

  // =========================================================================
  // BABAK 4 (51.60s - 65.22s) — Lab Uji Termal & Pelindung Sinar UV
  // =========================================================================
  // [15] 51.74s - 57.60s: "Kedua, karbon hitam bekerja seperti pendingin alami yang menyebarkan panas berlebih saat kendaraan melaju kencang,"
  ...distributeSegment(51.74, 57.60, [
    { text: 'KEDUA,', accent: true },
    { text: 'KARBON HITAM' },
    { text: 'BEKERJA SEPERTI' },
    { text: 'PENDINGIN ALAMI', accent: true },
    { text: 'YANG MENYEBARKAN' },
    { text: 'PANAS BERLEBIH' },
    { text: 'SAAT KENDARAAN' },
    { text: 'MELAJU KENCANG,' },
  ]),
  // [16] 57.76s - 58.76s: "mencegah ban meledak."
  ...distributeSegment(57.76, 58.76, [
    { text: 'MENCEGAH BAN' },
    { text: 'MELEDAK.', accent: true },
  ]),
  // [17] 59.10s - 65.04s: "Ketiga, ia menjadi pelindung dari sinar ultraviolet matahari yang biasanya membuat karet cepat getas dan retak."
  ...distributeSegment(59.10, 65.04, [
    { text: 'KETIGA,', accent: true },
    { text: 'IA MENJADI' },
    { text: 'PELINDUNG DARI' },
    { text: 'SINAR ULTRAVIOLET', accent: true },
    { text: 'MATAHARI YANG' },
    { text: 'BIASANYA MEMBUAT' },
    { text: 'KARET CEPAT' },
    { text: 'GETAS DAN' },
    { text: 'RETAK.', accent: true },
  ]),

  // =========================================================================
  // BABAK 5 (65.22s - 77.56s) — Showroom Ban: Hitam Legam vs Ban Warna Mahal
  // =========================================================================
  // [18] 65.38s - 70.56s: "Karena karbon hitam pekat mendominasi campuran, warna ban pun otomatis berubah menjadi hitam legam."
  ...distributeSegment(65.38, 70.56, [
    { text: 'KARENA KARBON' },
    { text: 'HITAM PEKAT' },
    { text: 'MENDOMINASI' },
    { text: 'CAMPURAN,' },
    { text: 'WARNA BAN PUN' },
    { text: 'OTOMATIS BERUBAH' },
    { text: 'MENJADI' },
    { text: 'HITAM LEGAM.', accent: true },
  ]),
  // [19] 70.88s - 73.90s: "Memang, hari ini kita bisa saja membuat ban berwarna cerah,"
  ...distributeSegment(70.88, 73.90, [
    { text: 'MEMANG,' },
    { text: 'HARI INI' },
    { text: 'KITA BISA SAJA' },
    { text: 'MEMBUAT BAN' },
    { text: 'BERWARNA CERAH,', accent: true },
  ]),
  // [20] 74.10s - 77.42s: "tapi harganya jauh lebih mahal dan jauh lebih cepat aus."
  ...distributeSegment(74.10, 77.42, [
    { text: 'TAPI HARGANYA' },
    { text: 'JAUH LEBIH' },
    { text: 'MAHAL', accent: true },
    { text: 'DAN JAUH LEBIH' },
    { text: 'CEPAT AUS.', accent: true },
  ]),

  // =========================================================================
  // BABAK 6 (77.56s - 88.70s) — Jalan Tol Golden-Hour & Zirah Karbon
  // =========================================================================
  // [21] 77.72s - 80.48s: "Jadi, lain kali melihat ban hitam berputar di aspal,"
  ...distributeSegment(77.72, 80.48, [
    { text: 'JADI,' },
    { text: 'LAIN KALI' },
    { text: 'MELIHAT' },
    { text: 'BAN HITAM' },
    { text: 'BERPUTAR' },
    { text: 'DI ASPAL,' },
  ]),
  // [22] 80.64s - 81.12s: "ingatlah..."
  ...distributeSegment(80.64, 81.12, [
    { text: 'INGATLAH...', accent: true },
  ]),
  // [23] 81.36s - 83.18s: "warna hitam itu bukan soal gaya,"
  ...distributeSegment(81.36, 83.18, [
    { text: 'WARNA HITAM' },
    { text: 'ITU BUKAN' },
    { text: 'SOAL GAYA,', accent: true },
  ]),
  // [24] 83.38s - 88.02s: "melainkan zirah karbon yang diam-diam menjaga setiap perjalananmu tetap aman."
  ...distributeSegment(83.38, 88.02, [
    { text: 'MELAINKAN' },
    { text: 'ZIRAH KARBON', accent: true },
    { text: 'YANG DIAM-DIAM' },
    { text: 'MENJAGA SETIAP' },
    { text: 'PERJALANANMU' },
    { text: 'TETAP AMAN.', accent: true },
  ]),
];

export function updateBanSubtitleDOM(el, t) {
  let active = null;
  for (let i = 0; i < BAN_HITAM_SUBTITLES.length; i++) {
    const s = BAN_HITAM_SUBTITLES[i];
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
