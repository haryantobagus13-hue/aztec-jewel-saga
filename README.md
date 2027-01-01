# Aztec Jewel Saga

Game Match-3 bertema Aztec untuk browser mobile portrait 9:16.

## Aturan Kerja
- Kerjakan langsung pada branch `main`.
- Perbarui file di path yang sama; jangan membuat file duplikat.
- Periksa integrasi antar-modul sebelum menyatakan fitur selesai.
- Catat status implementasi dan verifikasi secara akurat. Jangan menyebut pengujian perangkat nyata jika belum dilakukan.

## Struktur dan Alur
- `index.html` memuat layar Splash, Menu, Map, Gameplay, dan Result serta entry module Canvas dan audio.
- `styles/theme.css` mengatur layout portrait, HUD, papan, dan input sentuh.
- `data/levels.json` menyimpan enam tipe gem dan konfigurasi level.
- `src/screens/` menangani splash, menu, peta level, navigasi/local save, dan hasil.
- `src/engine/` menangani pembuatan papan, swap, deteksi match, special gem, gravitasi, dan refill.
- `src/render/` menangani canvas, sprite fallback, partikel, dan screen shake.
- `src/audio/sfx.js` menangani efek suara dengan Web Audio API.

## Status Implementasi

### Integrasi dan alur layar
- [x] Entry point memuat `splash.js`, `canvas.js`, dan `sfx.js`.
- [x] Splash → Menu → Map → Gameplay → Result.
- [x] Penyimpanan progres, bintang, best score, dan pengaturan suara melalui `nav.js`.
- [x] Tombol Next Level, Retry, dan Back to Map membaca progres tersimpan terbaru.

### Gameplay Match-3
- [x] Papan awal 8×8 tanpa match otomatis.
- [x] Swap bersebelahan, pembatalan swap yang tidak menghasilkan match, dan hitungan moves.
- [x] Match horizontal/vertikal, special Line, Bomb, dan Prism.
- [x] Pertukaran Prism membersihkan semua gem dari warna target; Prism + Prism membersihkan papan.
- [x] Gravitasi, refill, cascade, skor, dan pemeriksaan target menang.
- [x] Pemeriksaan langkah valid setelah cascade; papan diacak ulang jika tidak ada langkah.
- [x] Efek partikel, floating score, squash/stretch, screen shake, dan fallback bentuk gem bila PNG belum tersedia.
- [x] Efek suara swap, invalid, match/cascade, special, shuffle, win, dan lose.

## Catatan Verifikasi
- Perubahan terbaru disimpan langsung di `main`; tidak ada branch baru.
- File engine dan renderer yang sebelumnya masih placeholder telah diisi.
- Jalur modul dan payload event level-start telah diperiksa terhadap pemanggilnya.
- Pengujian browser pada perangkat HP fisik belum dilakukan. Jangan anggap satu putaran penuh telah tervalidasi sebelum tes Splash → Menu → Map → Level 1 → Result → Next Level dijalankan pada browser target.
