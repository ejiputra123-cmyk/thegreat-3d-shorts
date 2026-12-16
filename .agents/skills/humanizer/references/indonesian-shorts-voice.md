# Indonesian Spoken Shorts Voice Guide (VideoAntigravity Adaptation)

Gunakan panduan ini **bersama** pola inti `humanizer` setiap kali menulis, mengedit, atau mereview **draf naskah narasi Bahasa Indonesia** untuk YouTube Shorts (`9:16`, durasi ~60–95 detik, target **~213–219 kata** untuk kalibrasi ElevenLabs, gaya explainer `@MimpibasahWNI`).

> **Aturan Kunci Verbatim (Wajib):** Humanize Pass **HANYA** dijalankan pada tahap penulisan/revisi draf **sebelum rekaman ElevenLabs**. Jika naskah dan audio voiceover sudah dikunci/direkam, **JANGAN** jalankan `humanizer` lagi—teks dan `*Subtitles.js` wajib tetap **100% verbatim** mengikuti audio yang sudah direkam.

## 1. Tujuan Suara (Voice Target)
- **Teman pintar yang lagi cerita seru di tongkrongan**, bukan dosen, bukan reporter berita kaku, dan bukan narator dokumenter terjemahan.
- **Lisan, bukan tertulis.** Naskah akan dibacakan TTS (ElevenLabs / Edge-TTS) atau voiceover manusia, lalu dipotong jadi subtitle **default 1–2 kata** per chunk (boleh 3 kata hanya untuk frasa pendek yang tidak enak dipisah, selaras dengan `style-bible.md` §6 & `reas-workflow.md` Gate 7).
- **Naskah mentah bersih (siap paste ke ElevenLabs):** dilarang menyelipkan timestamp, label babak, atau arahan kamera di dalam teks narasi mentah.
- **Fakta tetap akurat.** Jangan korbankan angka, nama lembaga, tahun, lokasi, atau sebab-akibat ilmiah demi gaya santai.

## 2. Pola AI-Slop Khas Bahasa Indonesia yang Wajib Dibuang

### A. Pembuka & Penutup Klise (Staged Openers & Closers)
Hindari pembuka dan penutup generik yang terasa seperti template AI:
- ❌ *"Tahukah kamu bahwa..."* / *"Pernahkah kamu bertanya-tanya..."*
- ❌ *"Mari kita selami lebih dalam..."* / *"Yuk, kita kupas tuntas..."*
- ❌ *"Pada akhirnya, ini menjadi pengingat bagi kita semua bahwa..."*
- ❌ *"Singkatnya..."* / *"Kesimpulannya..."* / *"Sungguh menakjubkan, bukan?"*

**Ganti dengan:** langsung lempar situasi konkret, kontras mengejutkan, atau pertanyaan pendek yang spesifik ke topiknya.
- ✅ *"Bayangin suara misterius dari dasar laut yang sempat bikin ilmuwan dunia merinding."*
- ✅ *"Tahun 1997, sensor laut NOAA menangkap sinyal aneh di Pasifik Selatan."*

### B. Kontras Buatan ("Bukan Hanya X, Melainkan Juga Y")
AI sangat sering memakai pola penyangkalan semu dalam bahasa Indonesia:
- ❌ *"Ini bukan sekadar suara biasa, melainkan fenomena alam yang luar biasa."*
- ❌ *"Bukan hanya besar, tapi juga sangat kuat."*
- ❌ *"Alih-alih monster laut, penyebabnya justru..."* (pakai hanya jika benar-benar mematahkan dugaan populer yang baru saja disebut).

**Ganti dengan:** langsung sebut faktanya tanpa drama penyangkalan kosong.
- ✅ *"Ternyata pelakunya bukan monster laut, tapi gunung es raksasa yang retak di Antartika."*

### C. Kata Transisi & Kata Pengisi Kaku (Stock AI Indonesian)
Kurangi atau ganti kata buku/terjemahan yang kaku saat diucapkan:
- ❌ *Menariknya, ...* / *Luar biasanya, ...* / *Faktanya, ...* / *Tak hanya itu, ...*
- ❌ *Di balik itu semua, ...* / *Namun demikian, ...* / *Oleh karena itu, ...*
- ❌ *Secara signifikan*, *sangat krusial*, *berperan penting*, *fenomena yang menakjubkan*, *lanskap*, *ekosistem* (jika dipakai metaforis).

**Ganti dengan bahasa lisan yang mengalir:**
- ✅ *Yang bikin geger, ...* / *Masalahnya, ...* / *Artinya, ...* / *Nah, ...* / *Tapi tunggu dulu, ...* / *Soalnya, ...* / *Makanya, ...*

### D. Tiga Serangkai Paksa (Forced Triads)
Hindari daftar 3 kata sifat/benda terus-menerus di setiap babak (*"cepat, akurat, dan efisien"*, *"gelap, dingin, dan mencekam"*). Pilih 1–2 detail visual yang paling kuat dan bisa digambar di diorama 3D.

### E. Kalimat Terlalu Panjang & Beranak-Pinak
Kalimat tertulis dengan 2–3 anak kalimat terdengar kehabisan napas saat dibaca TTS dan susah dipecah jadi beat visual 3–7 detik.
- **Target:** 6–14 kata per kalimat. Variasikan kalimat sangat pendek (3–5 kata) sebagai *punch* setelah kalimat sedang.
- **Contoh ritme bagus:** *"Pola gelombangnya sempat terlihat mirip suara makhluk hidup. Publik langsung heboh."*

## 3. Aturan Khusus ElevenLabs/TTS & Subtitle (Default 1–2 Kata)
1. **Target panjang ~213–219 kata** (naskah mentah bersih tanpa timestamp, tanpa label `[Babak 1]`, dan tanpa arahan kamera) agar pas dengan tempo baca ElevenLabs untuk Shorts ~60–95 detik.
2. **Tulis angka/singkatan ramah baca** di naskah TTS bila rawan salah ucap (misal: *"lima ribu kilometer"* di subtitle/VO, atau pastikan konsisten antara audio dan `*Subtitles.js`).
3. **Gunakan tanda koma dan titik untuk mengatur jeda napas TTS.** Koma = jeda singkat untuk penekanan (*"Yang bikin geger, suara itu terekam serentak..."*); titik = jeda ganti pikiran/kamera.
4. **Setiap kalimat harus punya jangkar visual.** Jika sebuah kalimat terlalu abstrak untuk divisualisasikan di diorama 3D, ubah jadi objek, aksi, atau perbandingan skala yang konkret (mis. *"lebih keras daripada paus biru"*).
5. **Satu babak (Act) = 1 perubahan informasi jelas** (Hook → Fakta/Skala → Dugaan/Mitos → Bukti/Investigasi → Jawaban Sebenarnya → Penutup/Refleksi Ringkas).

## 4. Checklist Cepat Sebelum Kunci Naskah (Humanize Gate)
Sebelum naskah dikunci untuk rekaman ElevenLabs dan masuk ke `*Subtitles.js`, cek 6 hal ini:
1. **Tes baca keras:** Apakah enak diucapkan dalam satu tarikan napas tanpa tersandung kata baku?
2. **Tes 3 detik pertama:** Apakah kalimat pertama langsung memancing rasa penasaran tanpa basa-basi *"Tahukah kamu"*?
3. **Tes anti-AI:** Sudah bebas dari *"bukan hanya... melainkan..."*, *"menariknya..."*, *"mari kita selami..."*, dan penutup moral klise?
4. **Tes akurasi:** Semua angka, tahun, satuan, dan klaim faktual masih utuh setelah ditulis ulang?
5. **Tes kalibrasi ElevenLabs:** Panjang berada di kisaran **~213–219 kata**, bersih tanpa timestamp/arahan kamera?
6. **Tes visual beat:** Setiap 3–7 detik naskah memberi momen visual yang jelas untuk diorama 3D dan perpindahan kamera?
