# Aztec Jewel Saga

Game match-3 bertema Aztec dengan target tampilan portrait 9:16 untuk browser mobile.

## Aturan Kerja (Sumber Acuan)

- Kerjakan satu giliran/tahap pada satu waktu. Jangan menggabungkan Giliran 1, 2, dan 3.
- Gunakan branch `main`; jangan membuat branch baru tanpa instruksi khusus.
- Sebelum membuat atau mengubah file, periksa struktur repo dan isi file pada path yang tepat.
- Jika file sudah ada, perbarui file itu di tempat yang sama. Jangan membuat file duplikat atau nama alternatif.
- Setelah menyelesaikan satu file, periksa kecocokan import dan path sebelum melanjutkan ke file berikutnya.
- Jangan mengubah file di luar cakupan tahap tanpa persetujuan.
- Catat hasil, file yang dibuat/diubah, pemeriksaan, dan kendala pada catatan proyek ini.
- Rencana ini dicatat terlebih dahulu; jangan mulai implementasi sampai pengguna memberi instruksi untuk memulai.

## Tahapan Implementasi Terbaru

### Giliran 1 — Flow Layar & Peta
Buat atau lengkapi file berikut pada path yang sama:
- `src/screens/splash.js`
- `src/screens/menu.js`
- `src/screens/map.js`
- `src/screens/result.js`

Alur: Splash → Menu → Saga Map → Gameplay → Result. Gunakan transisi halus dan gaya visual obsidian Aztec dengan aksen emas. Saga Map harus dapat di-scroll dengan jalur berliku, node level 1–3, status lock/unlock, serta penyimpanan bintang 0–3 menggunakan `localStorage`. Jangan tinggalkan layar kosong atau placeholder kosong.

Sebelum pindah ke file berikutnya, validasi import dan hubungan antarlayar. Perhatikan bahwa `index.html` saat ini memuat entry point `src/screens/splash.js`.

### Giliran 2 — Engine & Juice Canvas
Setelah Giliran 1 selesai dan diperiksa, buat atau lengkapi:
- `src/engine/grid.js`
- `src/engine/match.js`
- `src/engine/cascade.js`
- `src/render/canvas.js`
- `src/render/particles.js`
- `src/render/shake.js`

Persyaratan: canvas HiDPI; swap dengan bounce saat langkah tidak valid; squash & stretch ketika gem jatuh; special gems Line, Sun Bomb, dan Totem Prism; floating score; screen shake mikro; fallback gambar ke `assets/gems/<nama>.png` bila aset terkait tersedia.

Periksa import dan kontrak fungsi antarmodul setelah tiap file. Jangan menganggap aset gambar sudah tersedia sebelum memeriksa foldernya.

### Giliran 3 — Audio Berantai
Setelah Giliran 2 selesai dan diperiksa, buat atau lengkapi:
- `src/audio/sfx.js`

Gunakan Web Audio API untuk suara swap, invalid, special, win, lose, serta cascade dengan pitch yang meningkat pada setiap rantai cascade. Sediakan slot opsional untuk memuat audio dari `assets/audio/` dan kontrol mute.

## Integrasi Sprite
Hubungkan full sprite atlas ke `src/render/sprites.js` hanya setelah enam aset gem bergaya Aztec tersedia di `assets/gems/`. Periksa isi folder sebelum integrasi; jangan membuat aset atau file duplikat secara asumtif.

## Kondisi Repo yang Sudah Dicatat
- `index.html` sudah berisi kerangka layar dan memuat `src/screens/splash.js` sebagai entry point.
- `styles/theme.css` sudah berisi tema dasar obsidian/emas dan layout portrait.
- `data/levels.json` sudah berisi enam jenis gem dan konfigurasi level 1–3.
- Struktur folder `src/`, `styles/`, `data/`, dan `assets/` telah disiapkan sebelumnya.
- Status tahap: Giliran 1 belum dimulai. Giliran 2 dan Giliran 3 menunggu penyelesaian tahap sebelumnya.
