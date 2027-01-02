# Aztec Jewel Saga — Rebuild & Quality Roadmap

## Visi Produk dan Target Kualitas

Aztec Jewel Saga dibangun ulang sebagai game match-3 mobile premium dengan identitas Aztec yang orisinal. Target kualitasnya **jauh melampaui** hasil visual pembanding yang pernah diberikan pengguna—bukan sekadar setara, sebanding, atau memenuhi standar minimum.

Pembanding hanya dipakai untuk mengidentifikasi kekurangan. Hasil akhir harus memiliki kualitas produksi yang lebih tinggi melalui aset orisinal, material yang meyakinkan, komposisi artistik yang matang, animasi responsif, audio berlapis, UI profesional, performa stabil, dan konsistensi seluruh layar.

Tidak boleh mengklaim target tercapai hanya karena kode berhasil di-commit. Klaim kualitas harus didukung pemeriksaan hasil render aktual dan pengujian pada perangkat Android.

## Prinsip Kerja Wajib

- Audit dependensi dan pemanggil sebelum mengubah atau menghapus kode.
- Refactor besar atau penggantian total diperbolehkan bila audit membuktikan fondasi lama menghambat kualitas; jangan mempertahankan arsitektur buruk hanya demi kompatibilitas.
- Pertahankan mekanik, progres, save, booster, dan kontrol yang sudah berfungsi kecuali ada pengganti yang telah diuji.
- Jangan membuat file duplikat atau menumpuk override CSS tanpa arsitektur yang jelas.
- Gunakan aset visual produksi yang benar-benar tersedia di repository; jangan menyamarkan placeholder sebagai aset final.
- Setiap tahap harus mencatat perubahan, alasan teknis, file terdampak, hasil verifikasi, masalah tersisa, dan checkpoint berikutnya.
- Verifikasi dengan mengambil ulang file dari GitHub setelah commit.
- Jangan mengklaim pengujian browser/HP, performa, atau kualitas visual jika belum benar-benar dilakukan.
- Kerjakan pada `main` saat ini; jangan membuat branch baru tanpa alasan kuat atau permintaan pengguna.
- Jangan menjalankan build/deploy berbiaya atau tindakan berbayar tanpa persetujuan.

## Baseline Repository dan Temuan Audit

Repository saat audit:
- Aplikasi web mobile portrait 9:16, entry point `index.html`.
- Folder `assets/gems/`, `assets/ui/`, `assets/map/`, dan `assets/audio/` belum berisi aset produksi; masing-masing hanya memiliki `.gitkeep`.
- `tools/generate-gems.mjs` tersedia, tetapi aset gem hasil generator belum tersedia di repository.
- `src/render/sprites.js` masih mengandalkan Canvas fallback untuk membentuk gem; belum ada pipeline material/aset final dengan kualitas produksi.
- `src/render/canvas.js` memegang terlalu banyak tanggung jawab render/gameplay dan perlu dipecah berdasarkan kontrak modul.
- `src/screens/gameplay.js` merupakan placeholder; tanggung jawab gameplay masih tersebar/berada di modul lain.
- `styles/theme.css` memuat styling global, gameplay, HUD, dan lapisan efek; konsistensi styling perlu dirancang ulang, bukan ditambal terus.
- `src/render/webgl-fx.js` menyediakan efek partikel WebGL sederhana, bukan sistem pencahayaan/material 3D lengkap.
- `data/levels.json` saat audit hanya menyediakan tiga level.
- Struktur engine yang sudah ada mencakup grid, match, cascade, booster, save/navigation, audio, partikel, dan screen shake. Modul-modul ini harus diaudit serta diuji sebelum diputuskan dipertahankan, dioptimalkan, atau diganti.

Catatan batas audit: temuan di atas adalah baseline yang terlihat dari file dan struktur repository pada saat audit. Belum ada pengujian visual end-to-end di perangkat Android pada checkpoint ini.

## Arah Visual Produksi

### 1. Gem dan Material
- Enam identitas gem memiliki siluet, potongan/faset, ukiran Aztec, warna, dan karakter material yang mudah dibedakan.
- Material harus memiliki highlight terarah, bevel berlapis, refleksi, transparansi/refraksi semu bila sesuai, contact shadow, ambient shading, micro-detail, dan respons cahaya yang konsisten.
- Hindari tampilan ikon datar, simbol generik, outline tebal, atau sekadar gradient sederhana.
- Siapkan aset resolusi memadai, atlas/cache, fallback yang tetap berkualitas, serta validasi loading dan kegagalan aset.

### 2. Papan dan Lingkungan Kuil
- Petak papan berupa batu kuil yang memiliki relief, tekstur, variasi permukaan, kedalaman, tepi aus, retakan terkontrol, dan pencahayaan.
- Bingkai papan memiliki konstruksi material berlapis dan ornamen Aztec orisinal.
- Latar menghadirkan atmosfer lingkungan kuil yang kaya—kedalaman, kabut/partikel halus, pencahayaan ambient dan aksen emas—tanpa mengurangi keterbacaan gameplay.

### 3. UI, Animasi, dan Audio
- Rancang satu design system konsisten untuk splash, menu, peta, gameplay, pause, result, dan dialog.
- HUD memiliki hierarki tipografi, ikon, meter, tombol, state aktif/nonaktif, dan feedback yang matang.
- Animasi gem mencakup swap, settle, match, cascade, special, kombo, kemenangan, dan kekalahan dengan timing serta easing yang disengaja.
- Pecahan kristal, kilau, shockwave, dan partikel harus mengikuti material serta warna gem; efek tidak boleh sekadar ramai.
- Audio memiliki lapisan feedback yang jelas untuk interaksi, match, combo, special, transisi, dan hasil.

## Roadmap Implementasi Baru

Urutan ini adalah satu-satunya roadmap aktif. Perbarui bagian ini ketika keputusan berubah; jangan menambahkan kembali rencana lama yang sudah tidak berlaku.

### Tahap 1 — Arsitektur dan kontrak modul
- Petakan seluruh import/export, event, state, DOM selector, canvas lifecycle, resize, input, dan dependensi silang.
- Tetapkan pemisahan yang jelas antara game state/controller, engine match-3, renderer, asset pipeline, UI/screen manager, audio, dan effects.
- Putuskan modul yang dipertahankan, dipecah, diganti, atau dihapus dengan alasan dan daftar dependensi.
- Tetapkan strategi rendering berdasarkan hasil uji perangkat dan kebutuhan visual; jangan memilih teknologi hanya karena terdengar canggih.
- **Gate:** peta arsitektur dan rencana migrasi lengkap; tidak ada kode lama yang dihapus sebelum dependensinya dipahami.

### Tahap 2 — Pipeline aset dan material gem
- Produksi enam gem orisinal dengan kualitas visual produksi.
- Siapkan tekstur, atlas, cache, fallback, dan asset manifest/loading yang tervalidasi.
- **Gate:** keenam gem tampil konsisten pada ukuran layar nyata, mudah dibedakan, dan tidak tampak seperti ikon datar.

### Tahap 3 — Renderer papan dan lingkungan
- Bangun renderer petak batu, bingkai, kedalaman, tekstur, bayangan, pencahayaan, dan latar kuil.
- Optimalkan batching, caching, resolusi render, dan penggunaan GPU untuk Android.
- **Gate:** papan terbaca jelas, material meyakinkan, dan performa terukur pada perangkat target.

### Tahap 4 — Design system dan seluruh layar
- Bangun ulang UI dan transisi untuk splash, menu, peta, gameplay, pause, result, dan dialog.
- Hapus styling tumpang tindih dan satukan token, komponen, layout, serta state visual.
- **Gate:** semua layar konsisten dan berfungsi pada berbagai rasio/resolusi HP.

### Tahap 5 — Animasi, VFX, dan audio
- Implementasikan animasi gem, pecahan, kombo, special effects, transisi sinematik ringan, dan audio berlapis.
- Pastikan efek memiliki batas performa dan tidak menghalangi input.
- **Gate:** seluruh feedback terasa responsif, sinkron, dan stabil.

### Tahap 6 — Gameplay, progres, dan konten
- Audit serta uji grid, swap, match, special gem, gravity, refill, cascade, shuffle, booster, score, win/lose, save, dan navigasi level.
- Perluas kurva level dan variasi tantangan dengan konfigurasi data yang mudah dipelihara.
- **Gate:** tidak ada regresi mekanik atau kehilangan progres dalam pengujian terstruktur.

### Tahap 7 — QA Android dan rilis
- Uji sentuhan, orientasi/rasio, safe area, resize, lifecycle, audio, penyimpanan, loading, serta kondisi aset gagal.
- Ukur frame pacing, penggunaan memori, waktu muat, dan stabilitas pada beberapa perangkat Android target.
- Periksa visual aktual di HP; dokumentasikan screenshot dan hasil uji.
- **Gate:** semua blocker ditutup, hasil visual dan performa terverifikasi, dan tidak ada klaim pengujian yang belum dilakukan.

## Format Catatan Setiap Checkpoint

Untuk setiap perubahan, catat:
1. Tahap dan tujuan.
2. File yang diubah/dibuat/dihapus.
3. Masalah awal dan akar penyebab.
4. Solusi yang diterapkan.
5. Commit SHA.
6. Verifikasi yang benar-benar dijalankan dan hasilnya.
7. Yang belum diuji atau masih gagal.
8. Langkah berikutnya yang spesifik.

## Status Saat Ini

- [x] Audit awal struktur repository dan file inti dilakukan.
- [x] Baseline temuan serta roadmap rebuild baru ditetapkan.
- [ ] Pemetaan lengkap dependensi dan kontrak modul.
- [ ] Pipeline aset gem produksi.
- [ ] Renderer papan dan lingkungan produksi.
- [ ] Design system dan seluruh layar.
- [ ] Animasi, VFX, dan audio produksi.
- [ ] QA gameplay dan konten.
- [ ] QA visual/performa pada perangkat Android.

**Checkpoint aktif: Tahap 1 — pemetaan dependensi dan kontrak modul.**

Belum ada rebuild visual yang dinyatakan selesai. Target akhir tetap jauh melampaui hasil pembanding, dan hanya boleh dinilai dari hasil produk yang benar-benar terlihat serta teruji.

## Checkpoint Implementasi — Tahap 1 dan Awal Tahap 2

### Pemetaan dependensi yang telah dilakukan
- `index.html` memuat `splash.js`, `canvas.js`, dan `sfx.js` sebagai entry module.
- `splash.js` menginisialisasi menu, map, result, dan menyuntikkan CSS layar; ini membuat style system terpecah antara `styles/theme.css` dan runtime injection.
- `map.js` bergantung pada `nav.js`, memuat `data/levels.json`, lalu mengirim event `aztec:level-start`.
- `canvas.js` menjadi controller utama: memakai engine grid/match/cascade/booster, nav/save, sprite atlas, particles, shake, HUD meter, dan WebGL FX; event DOM juga diikat langsung di constructor.
- `result.js` memakai nav dan map, menyimpan best score/stars/unlock, lalu menangani hasil level.
- `sfx.js` membaca save dari nav dan mendengar event sound/SFX.
- `engine/grid.js` menyediakan board/tile/swap/move validation; `match.js` mendeteksi grup dan merencanakan special; `cascade.js` memperluas special clear dan gravity/refill; `booster.js` menangani hint dan area booster.
- `render/canvas.js` mengintegrasikan semua sistem di atas; `sprites.js` memuat gambar gem; `particles.js`, `shake.js`, `hud-meter.js`, dan `webgl-fx.js` adalah subsistem render terpisah.

### Risiko teknis yang teridentifikasi
- `src/screens/gameplay.js` kosong/placeholder, sementara controller gameplay ada di renderer; batas tanggung jawab belum sehat.
- `src/screens/splash.js` menyuntikkan stylesheet runtime dan berisi markup splash; style system tersebar.
- `src/render/canvas.js` menggabungkan input, lifecycle, state, gameplay orchestration, HUD, animasi tile, Canvas drawing, VFX, dan audio event.
- `assets/gems/` sebelumnya tidak memiliki aset nyata; loader hanya jatuh ke fallback Canvas.
- `tools/generate-gems.mjs` menghasilkan PNG melalui Sharp, tetapi pipeline itu tidak menjadi sumber aset committed yang dipakai runtime.
- `data/levels.json` hanya memiliki 3 level.
- `webgl-fx.js` menangani particle points, bukan material/lighting gem; efek WebGL harus dianggap VFX tambahan, bukan renderer material utama.

### Perubahan implementasi pertama
- Menambahkan enam aset vektor gem orisinal ke `assets/gems/`: jade, turquoise, ruby, amber, amethyst, dan sunstone.
- Setiap aset memiliki siluet, facet planes, garis pantulan, rim, bayangan, dan glyph Aztec khusus.
- `src/render/sprites.js` sekarang memuat `assets/gems/<type>.svg?v=2` dan tetap menyediakan fallback Canvas bila aset gagal dimuat.
- File dibuat pada path aset yang memang sudah disiapkan; tidak ada folder/file duplikat.

### Verifikasi checkpoint
- [x] Enam file SVG berhasil dibuat pada `main`.
- [x] Loader sprite diarahkan ke SVG baru.
- [x] Commit dibuat dan file sumber dibaca ulang untuk memverifikasi path loader.
- [ ] Render SVG di browser Android belum diuji.
- [ ] Kualitas visual aktual pada HP belum diverifikasi.
- [ ] Belum ada klaim bahwa target kualitas akhir tercapai.

### Commit checkpoint
- Aset gem: `70daac6`, `21acc2a`, `fd49857`, `109a06e`, `233cd2e`, `48cce0e`.
- Loader sprite awal: `9a40f17` (kemudian diperbaiki pada checkpoint berikutnya).

**Checkpoint berikutnya:** validasi aset di runtime dan mulai memecah controller gameplay dari renderer tanpa merusak mekanik yang sudah ada.


## Checkpoint Perbaikan Runtime Gem — 2 Januari 2027

### Temuan dari screenshot Android
- Screenshot HP memperlihatkan gem masih tampil sebagai ikon datar yang sama; penggantian aset sebelumnya belum menghasilkan perubahan visual yang diharapkan.
- Audit langsung menemukan markup SVG rusak pada keenam aset: beberapa elemen dekoratif memiliki tag `<path>` tersarang secara keliru di dalam atribut `d`. Kegagalan pemuatan gambar tidak terlihat karena loader mengabaikan `onerror` dan renderer otomatis memakai fallback Canvas.
- Ini menjelaskan mengapa tampilan HP masih sama: screenshot menunjukkan fallback, bukan SVG yang dimaksudkan.

### Perbaikan yang diterapkan
- Memperbaiki markup dekoratif keenam aset SVG tanpa menggandakan file.
- Menaikkan URL aset menjadi `?v=2`, import sprite atlas menjadi `?v=8`, dan entry renderer di `index.html` menjadi `?v=8` untuk memaksa cache baru.
- Mekanik match-3, board, input, skor, dan booster tidak diubah pada perbaikan ini.

### Verifikasi
- [x] Keenam file SVG diperbarui pada path aset yang sama.
- [x] Loader membaca URL SVG versi 2.
- [x] Renderer mengimpor sprite atlas versi 8.
- [x] `index.html` memuat renderer versi 8.
- [ ] Rendering aktual di browser HP belum diverifikasi setelah perbaikan.
- [ ] Target visual premium belum dinyatakan tercapai; perlu evaluasi screenshot terbaru dari perangkat.

Commit perbaikan SVG: `e93578f`, `04579ea`, `da7e021`, `c4131b9`, `cdaf4d4`, `a40dcb0`.
Commit cache/runtime: `42b064d`, `10178ac`, `6fd64d3`.


## Audit Menyeluruh Kode — 2 Januari 2027

### Kesimpulan audit
Perubahan SVG sebelumnya **belum menghasilkan perubahan desain gameplay yang berarti**. Screenshot Android terbaru mengonfirmasi bahwa komposisi layar, panel HUD, board, tombol, dan gaya ikon masih sama. Perbaikan markup SVG hanya memperbaiki validitas aset; bukan redesign visual.

### Temuan per area
- **Entry dan UI:** `index.html` masih memiliki struktur gameplay lama. `styles/theme.css` masih menentukan layout/panel/tombol lama. `splash.js` menambahkan CSS runtime dalam jumlah besar, sehingga styling terpecah antara stylesheet dan injected style.
- **Renderer:** `src/render/canvas.js` masih menjadi controller + renderer monolitik. Background board, cell slot, frame, dan animasi dasar tetap digambar dengan Canvas lama. `src/render/sprites.js` menggambar ikon vektor sederhana; SVG yang baru secara bentuk dan bahasa visual masih sangat dekat dengan fallback Canvas. Karena itu, file yang valid sekalipun tidak otomatis membuat perubahan visual besar.
- **Pipeline aset:** `tools/generate-gems.mjs` menghasilkan PNG melalui Sharp, tetapi runtime memuat SVG. Pipeline produksi dan runtime tidak memiliki satu sumber aset yang konsisten. Callback `img.onerror` kosong dan fallback tidak memberi diagnostic, sehingga kegagalan aset tidak terlihat.
- **Aset:** direktori `assets/ui`, `assets/map`, dan `assets/audio` belum berisi aset produk (hanya placeholder `.gitkeep`). Belum ada tekstur batu, panel UI khusus, ilustrasi map, atau sound asset khusus.
- **Engine match-3:** `grid.js`, `match.js`, `cascade.js`, dan `booster.js` sudah memiliki pemisahan fungsi dasar dan tidak perlu ditulis ulang hanya demi visual. Perlu pengujian edge case untuk perpotongan match T/L, special creation/trigger chain, board tanpa langkah valid, serta refill.
- **Konten/progres:** `data/levels.json` hanya berisi 3 level. Map menampilkan node berdasarkan data tersebut. Ini membatasi konten, bukan penyebab langsung tampilan screenshot.
- **Efek:** `webgl-fx.js` hanya membuat partikel titik WebGL; bukan renderer material gem. Partikel Canvas juga sederhana. Efek ini tidak dapat menggantikan pencahayaan, tekstur, bevel, refleksi, dan animasi material.
- **Arsitektur layar:** `src/screens/gameplay.js` masih placeholder 27 byte; gameplay benar-benar berada di `render/canvas.js`. Pemisahan tanggung jawab belum selesai.
- **Audio:** `sfx.js` menghasilkan tone sintetis Web Audio; belum ada musik atau sound effect berbasis file audio.

### Prioritas rebuild yang benar
1. Tetapkan satu pipeline aset runtime (jangan campur generator PNG dengan loader SVG tanpa alasan); tambahkan pemeriksaan load/error yang terlihat saat development.
2. Redesign visual gem dari geometri/material, bukan hanya mengganti format file: siluet dan facet yang lebih kaya, bevel berlapis, highlight terarah, shadow/contact, inner refraction, glow selektif, dan animasi responsif.
3. Redesign board/cell sebagai permukaan batu bertekstur dengan kedalaman, relief, tepi, ambient shading, dan ornamen yang konsisten.
4. Bangun ulang HUD, kontrol, map, splash, dan result screen sebagai satu sistem visual, tanpa CSS runtime duplikatif.
5. Pisahkan controller gameplay dari renderer secara bertahap sambil mempertahankan kontrak engine.
6. Tambahkan pengujian otomatis engine dan validasi browser/Android. Jangan tandai visual selesai sebelum screenshot perangkat menunjukkan perubahan yang jelas.

### Status
- [x] Seluruh 46 entri repository dipetakan; tidak ada direktori sumber yang dilewati.
- [x] Seluruh modul runtime, engine, layar, aset, data, dan generator yang ada telah dibaca.
- [x] Penyebab mengapa screenshot tetap terlihat sama diidentifikasi.
- [ ] Belum dilakukan redesign visual besar.
- [ ] Belum dilakukan pengujian browser atau Android.
- [ ] Belum ada klaim bahwa kualitas premium/target akhir tercapai.

**Aturan checkpoint:** jangan mengulang audit ini pada perubahan berikutnya kecuali ada file/fitur baru atau perubahan arsitektur yang membuat temuan di atas tidak berlaku. Gunakan temuan audit ini sebagai dasar implementasi selanjutnya.


## Rebuild Visual Tahap 1 — Gem Material & Temple Board — 2 Januari 2027

### Implementasi
- Mengganti renderer gem yang sebelumnya bergantung pada SVG eksternal/fallback menjadi renderer Canvas prosedural berlapis: siluet, rim bevel, facet crown, inner bezel, highlight specular, glow, dan glyph per jenis batu.
- Membuat material enam gem dengan palet dan cahaya berbeda (jade, turquoise, ruby, amber, amethyst, sunstone).
- Memperbarui permukaan papan menjadi slab obsidian bergradasi, slot batu ber-bevel, garis ukiran, dan mineral flecks deterministik.
- Mekanik grid/match/cascade/booster/input tidak diubah.
- Runtime cache dinaikkan: sprite renderer v9, entry canvas v9, stylesheet v7.

### Commit
- Gem renderer: `8846235`
- Temple board surface: `151252a`
- Renderer cache: `234cb0a`
- Mobile entry/cache: `7869d43`

### Verifikasi dan batasan
- [x] Runtime tidak lagi perlu menunggu file SVG untuk menggambar gem; renderer prosedural langsung menggambar gem.
- [x] Board renderer menggunakan permukaan batu dan detail slot baru.
- [x] Import renderer dan entry HTML menggunakan cache version baru.
- [ ] Belum diuji di browser nyata/Android; tidak boleh menyatakan visual sudah berhasil sebelum screenshot perangkat diperiksa.
- [ ] HUD, map, menu, result, animasi gem, audio, dan efek combo masih perlu tahap rebuild berikutnya.


## Checkpoint Refactor UI — Penghapusan Styling Lama yang Tumpang Tindih

- **Masalah:** `styles/theme.css` sebelumnya berisi styling generik lama, aturan gameplay awal, lalu override HUD/board dan aturan WebGL yang ditambahkan bertahap. Beberapa selector berulang dan saling menimpa, sehingga desain sulit dikendalikan dan perubahan visual tidak konsisten.
- **Tindakan:** stylesheet lama diganti dengan satu set aturan terpadu untuk fondasi aplikasi, gameplay, HUD, meter target, bingkai papan, kontrol, pause overlay, safe area, dan breakpoint layar kecil/pendek. Selector yang dipakai oleh `index.html` dan controller dipertahankan.
- **File diubah:** `styles/theme.css`, `index.html` (cache stylesheet dinaikkan ke v8).
- **Commit:** `79b2f0075c73f87a8aee27479356643e099c6de4` (stylesheet), `2da1c385968d9f46a1f11353775cbf44eb893d05` (cache).
- **Verifikasi:** file diambil ulang dari GitHub setelah commit; selector utama yang dibutuhkan gameplay dipertahankan. Belum ada pengujian render browser/Android, sehingga hasil visual belum dinyatakan lolos.
- **Yang belum disentuh:** CSS runtime di `src/screens/splash.js` masih menjadi sistem terpisah untuk menu/map/result; renderer gem dan papan masih perlu refactor material yang lebih mendalam. Kode engine match-3 tidak dihapus karena masih menjadi fondasi mekanik.
- **Checkpoint berikutnya:** konsolidasikan styling menu/map/result dari runtime injection ke design system tanpa mengubah kontrak DOM/event; setelah itu refactor renderer gem dan board secara terukur.


## Checkpoint Rebuild Material Gem dan Lantai Papan

- **Target:** mengganti pendekatan ikon datar dan petak generik dengan material kristal berfaset dan lantai kuil berlapis.
- **`src/render/sprites.js`:** palet material enam gem diperbarui; siluet diperjelas; ditambahkan girdle/bevel bertingkat, facet segitiga, crown table, pavilion shading, mineral inclusions deterministik, softbox reflection, sacred-geometry engraving, dan socket bevel.
- **`src/render/canvas.js`:** permukaan board diganti menjadi slab basalt berlapis, stone courses, inset socket lip, bevel, chisel marks, grain deterministik, relief sun-stone, dan stepped-fret perimeter. Kontrak controller, input, engine, dan `drawGem(..., parity)` tetap dipertahankan.
- **Cache:** sprites module dinaikkan ke v10 dan entry canvas ke v8.
- **Commit:** `5120c77ef7c8d9ed43b6b17324cdc1a06d258020` (gem), `20b486790ce3db6f62040f638655455eda4b38b9` (board), `e70010dcb6a94cf787f0ffe097cf8b19196dd1f9` (module cache), `6219f94c836e4a5f4a4c88221940f33834d9c8f9` (entry cache).
- **Verifikasi:** perubahan di-commit ke `main`; kontrak `drawGem` dan argumen parity dipertahankan. Belum dijalankan pada browser/HP; kualitas visual, kompatibilitas Canvas API, dan frame pacing masih menunggu pengujian nyata.
- **Sisa pekerjaan:** menu/map/result masih memakai runtime-injected CSS lama; HUD gameplay dan latar layar masih perlu art direction terpadu; board saat ini masih procedural Canvas dan belum menggunakan texture asset produksi.
- **Checkpoint berikutnya:** konsolidasikan runtime CSS layar splash/menu/map/result, lalu implementasikan backdrop kuil berlapis dan VFX material. Jalankan uji visual di HP sebelum menyatakan tahap selesai.


## Checkpoint Crystal Readability dan Optimasi Mobile

- **Masukan pengujian HP:** versi sebelumnya lebih baik, tetapi permata terlalu ramai/kontras dan browser terasa lag.
- **Arah visual:** enam tipe kristal disederhanakan menjadi bidang faset besar dengan pantulan lebar, warna lebih lembut, dan ukiran mikro yang dihilangkan. Siluet tiap tipe tetap berbeda.
- **Cache permata:** `SpriteAtlas` sekarang membuat bitmap per tipe/parity/special sekali, menyimpannya pada cache terbatas, lalu memakai `drawImage` pada frame berikutnya. Gradient, clipping, dan path tidak dibuat ulang untuk 64 batu setiap frame.
- **Cache papan:** lantai kuil dan slot statis dipra-render ke offscreen canvas, hanya dibangun ulang saat ukuran atau jumlah baris/kolom berubah.
- **Mobile performance:** backing-store DPR dibatasi maksimum 1.5 (sebelumnya 2.5) untuk mengurangi pixel fill-rate; pass WebGL particle overlay yang berjalan tiap frame dan menduplikasi partikel Canvas dihapus dari jalur gameplay.
- **File:** `src/render/sprites.js`, `src/render/canvas.js`, `index.html`.
- **Commit:** `69d71f69df63741d7fa02f4cacdf97d4cb82a36e` (atlas), `bdcbffcb6560857def53e037656245ad3fa50716` (board cache), `e3196f2511215d72b31701107a6f9127ba7252fd` (DPR/WebGL), `760184684636655868be490fce743b2b6bf0e41c` dan `c1c6e8ebb88addf4f0519981fcb93d78e31e4044` (cache bust).
- **Verifikasi:** file sudah diambil ulang dari GitHub; drawGem tetap memakai signature yang sama. Belum ada pengukuran FPS/profiling browser nyata, jadi peningkatan performa masih harus dikonfirmasi di HP.
- **Catatan risiko:** OffscreenCanvas digunakan bila tersedia, dengan fallback HTMLCanvasElement. Efek WebGL dilepas dari gameplay; efek burst tetap memakai ParticlePool Canvas.


## Checkpoint Refactor Crystal Renderer — 2 Januari 2027

### Arah visual baru
- Screenshot uji HP menunjukkan hasil sebelumnya masih tampak seperti badge/lencana: ikon permata terlalu kecil, detail pusat terlalu ramai, dan gem menggambar socket sendiri di atas socket papan.
- `src/render/sprites.js` diganti menjadi satu atlas Canvas kristal transparan: enam potongan/siluet berbeda, bidang faset lebar, table reflection, highlight studio, rim presisi, dan bloom lembut yang dibuat sekali per sprite. Tidak ada glyph/ukiran pusat pada batu standar.
- Renderer gem sekarang hanya menggambar kristal; bingkai slot berasal dari papan. Ini menghilangkan dua lapis bingkai yang saling menumpuk.

### Pembersihan kode tumpang tindih
- Menghapus `src/render/webgl-fx.js` yang sudah tidak dipakai oleh gameplay.
- Menghapus `src/screens/gameplay.js`, file placeholder kosong yang tidak diimpor.
- Menghapus enam SVG gem lama karena renderer runtime tidak lagi memuatnya.
- Menghapus selector `#webgl-fx-canvas` dari `styles/theme.css`.
- Engine grid/match/cascade/booster, controller gameplay, HUD, input, dan progres save tetap dipertahankan.

### Performa
- Board base dan sprite kristal tetap menggunakan cache bitmap.
- Render papan dibatasi 30 draw frame/detik; loop animasi dan update partikel tetap memakai requestAnimationFrame agar gerakan tidak tergantung timer kasar.
- DPR canvas maksimum 1.5 tetap dipakai.

### File dan commit
- `src/render/sprites.js`: `eb499ed2e6170a6d3793698d08cf40d3fe906210`.
- `src/render/canvas.js` frame cap: `b4c1d9b7a9be402302c195c66b3ea499fc74a19a`.
- Hapus styling WebGL: `9546445d0d4fceb97f9be11e672dfa90013c4658`.
- Entry/cache: `94687d4200d018d1eae2a0bed85b3a49c485a383`, `e62e97de36ddaa889f306391a55a929b71040ba9`.
- Hapus renderer WebGL dan placeholder: `af9244290aa8baa65b105aebb007915ce09743c0`, `551b80aa35a4828db928839cb5d7a70468c76d3d`.
- Hapus enam SVG lama: `b3bfecc1c28d97f062812a5b0cb30ef453ef4708`, `c987a821f8322409860d30e1d3142402f1e70f92`, `8ee49d36a0bab7de0bf15bf989479016748906ee`, `84208a07674765fe769bfdbe7ccd9e41a55dd1da`, `60cd56279c745ecd10133e8cf82946ab66170152`, `fc70d6e3dd32aa9090cb1549f4c95b642e36a91f`.

### Verifikasi dan batasan
- [x] Kontrak `drawGem(ctx,tile,x,y,size,scaleX,scaleY,isSelected,parity)` dipertahankan agar controller tidak perlu diubah.
- [x] Entry HTML menggunakan canvas v12; canvas mengimpor atlas v12; stylesheet v9.
- [x] File lama yang dihapus telah dipastikan tidak menjadi dependensi langsung dari entry gameplay.
- [ ] Belum ada screenshot browser setelah refactor ini dan belum ada pengukuran FPS perangkat. Uji HP tetap wajib sebelum menyatakan hasil visual/performa lolos.
- **Checkpoint aktif:** crystal atlas transparan + board socket tunggal; catatan tahap sebelumnya adalah sejarah, bukan implementasi renderer aktif.


## Checkpoint Dark Cinematic Gemstones — 2 Januari 2027

- **Arah seni:** suasana obsidian gelap, antique gold yang lebih redup, dan permata menjadi titik fokus dengan volume optik yang lebih kuat.
- **`src/render/sprites.js`:** keenam mineral kini memiliki palet, siluet, dan facet topology tersendiri: jade/step emerald, turquoise/radial round, ruby/cushion crown, amber/octagonal sun, amethyst/kite chevron, sunstone/marquise flame. Ditambah dark pavilion, girdle/bevel, pantulan softbox, internal caustic dan bloom terkendali. Ukiran pusat permanen dihilangkan.
- **`src/render/canvas.js`:** warna dasar papan digeser ke obsidian/charcoal, vignette diperkuat, detail emas dikurangi agar tidak bersaing dengan batu.
- **`styles/theme.css`:** latar gameplay, header, HUD dan frame papan dibuat lebih gelap; aksen emas lebih antik dan rendah saturasi. Kontras teks utama tetap dijaga.
- **Cache bust:** entry HTML menggunakan CSS v10 dan canvas v13; canvas mengimpor sprites v13.
- **Commit:** atlas `dadc5b1`; papan `94f7624`; UI `561c404`; cache entry `99ebf62`; cache atlas `df2d711`.
- **Kompatibilitas:** nama enam jenis gem diverifikasi sama dengan `DEFAULT_GEMS`; signature `drawGem` dipertahankan.
- **Belum diverifikasi:** belum ada screenshot render dari browser sesudah commit atau benchmark FPS di perangkat. Warna dan bentuk masih perlu penilaian visual dari HP sebelum dianggap final.


## Checkpoint Mineral Geometry Renderer v14 — 2 Januari 2027

- Renderer permata v13 yang menghasilkan bentuk visual seragam seperti ikon diganti, bukan ditumpuk, dengan geometri potongan mineral individual.
- `src/render/sprites.js`: enam cut profile berbeda (emerald, brilliant, cushion, octagon, kite, marquise); tiap sisi crown dibangun sebagai facet dengan shading arah softbox, girdle/pavilion gelap, table facet, caustic lembut, bevel dan satu specular highlight.
- Menghilangkan simbol/glyph pusat, ring glow berlebihan, dan outline dekoratif bergaya badge. Ukuran atlas dinaikkan ke 256px untuk downsampling lebih bersih; hasil tetap dicache per tipe dan special, sehingga geometri tidak dibuat ulang tiap frame.
- `src/render/canvas.js` mengimpor atlas `sprites.js?v=14`; `index.html` memuat gameplay `canvas.js?v=14`.
- **Status verifikasi:** perubahan berhasil di-commit. Belum ada screenshot pasca-render atau pengukuran FPS pada HP; klaim AAA-realistic maupun performa belum dapat dinyatakan lulus sebelum inspeksi perangkat.
