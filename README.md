# Balon

Situs belajar algoritma competitive programming dalam bahasa Indonesia. Setiap topik dilengkapi visualisasi langkah demi langkah dengan input kustom, implementasi C++, dan soal latihan dari tingkat pengenalan hingga ICPC World Finals.

Namanya dari tradisi ICPC: satu soal selesai, satu balon.

Kurikulumnya terdiri dari 133 topik. Jalankan `pnpm status` untuk melihat kelengkapan setiap topik.

Dibuat dengan React, TypeScript, dan Vite. Tidak ada backend: hasil build hanya file statis.

## Menjalankan

Butuh Node.js dan pnpm. `pnpm test:cpp` juga butuh `g++`.

| Perintah | Fungsi |
|---|---|
| `pnpm install` | Memasang dependensi |
| `pnpm dev` | Menjalankan server lokal, perubahan kode langsung terlihat |
| `pnpm lint` | Memeriksa kesalahan umum di kode |
| `pnpm test` | Menguji langkah visual terhadap brute force, juga kurikulum dan data soal |
| `pnpm test:cpp` | Menguji kode C++ yang tampil di halaman terhadap brute force, dengan ASan dan UBSan. Tambahkan nama topik untuk menguji itu saja |
| `pnpm problems` | Mencocokkan soal Codeforces dan CSES dengan daftar aslinya. Butuh internet |
| `pnpm status` | Menampilkan topik yang sudah dibuat dan tingkat soal yang masih kosong |
| `pnpm build` | Memeriksa tipe, lalu membuat `dist/` |
| `pnpm preview` | Melihat hasil build |

## Susunan

```text
src/
  curriculum.ts        133 topik: bab, tingkat, prasyarat
  contests.ts          topik tiap soal di kontes ICPC, dasar kolom Frekuensi
  engine/              tipe data, pemutar langkah, pembaca input
  stage/               panggung: array, graf, tree, grid, bidang, teks, tabel
  topics/<id>/         satu folder per topik
  pages/               daftar materi, topik, Soal (`#/gym`), Strategi (`#/kenali`), Sumber
  components/          logo, kode, tabel soal, sidebar, pemanasan, pencarian
  progress.ts          tanda AC di localStorage, ekspor dan impor
  index.css            warna dan semua gaya
scripts/               isi perintah problems, status, dan test:cpp
tests/                 tes langkah visual, dan tests/cpp/ untuk kode C++
.github/workflows/deploy.yml   terbit otomatis ke GitHub Pages
```

Algoritma ditulis sebagai generator yang menghasilkan langkah. Setiap langkah memuat gambar, satu kalimat penjelasan, dan baris kode yang sedang berjalan. Panggung hanya menggambar langkah itu, jadi tombol mundur cukup menampilkan langkah sebelumnya, dan langkahnya bisa diuji tanpa browser.

## Menambah topik

Pilih topik dari `pnpm status`. Id-nya sudah ada di `src/curriculum.ts`. Contoh paling pendek untuk ditiru: `src/topics/monotonic-stack/`.

1. **`src/topics/<id>/code.cpp`**: kode C++ yang tampil di halaman. Beri penanda `// @nama` di akhir baris yang akan menyala. Penanda dibuang sebelum kode ditampilkan atau disalin.
2. **`src/topics/<id>/steps.ts`**: generator langkahnya. `line` diisi nama penanda tadi. `ask` (boleh kosong) adalah pertanyaan Prediksi tentang apa yang terjadi berikutnya.
3. **`src/topics/<id>/index.ts`**: teks, sumber, contoh input, dan batas input.
4. **`src/topics/<id>/problems.json`**: soal latihan per tingkat.
5. **`tests/cpp/<id>.cpp`**: membandingkan `code.cpp` dengan brute force.
6. **Tes langkah**: di `tests/dasar.test.ts` untuk topik tingkat Dasar, atau satu berkas baru per tingkat. `tests/topics.test.ts` berisi 12 topik pertama, dan `tests/helpers.ts` alat bersama. Tambahkan brute force untuk hasil akhir generator, dan periksa bahwa jawaban `ask` cocok dengan langkah sesudahnya.

Folder baru terbaca otomatis. Setelah itu jalankan `pnpm lint`, `pnpm test`, `pnpm test:cpp <id>`, `pnpm problems`, dan coba topiknya di layar HP.

### Aturan isi

- Penjelasan, kompleksitas, dan jebakan diperiksa ke halaman yang benar-benar dibuka, lalu dicantumkan di `sources`.
- Warna punya arti yang sama di semua topik: merah-oranye sedang diproses, kuning kandidat, biru sudah pasti, garis putus dibuang.
- Satu langkah, satu kalimat pendek.

### Aturan soal

- `level` 1 sampai 6: pengenalan, variasi, gabungan, sulit, ICPC Regional, ICPC World Finals. Tingkatnya relatif terhadap topik, bukan rating.
- `via` adalah halaman yang menyatakan soal itu memakai topik tersebut. Tanpa halaman seperti itu, soalnya tidak dimasukkan.
- Tingkat yang tidak punya soal terbukti dibiarkan kosong. Halaman akan menampilkan "Belum ada soal terverifikasi untuk tingkat ini."

### Aturan frekuensi

- `src/contests.ts` memuat setiap soal dari kontes yang punya pembahasan dari panitia atau juri, beserta topik yang dipakai pembahasannya. Frekuensi dihitung dari sana.
- Untuk menambah kontes, masukkan semua soalnya, bukan hanya yang cocok dengan sebuah topik. Jika tidak, hitungannya condong.

## Menerbitkan

Setiap push ke `main` menjalankan lint, tes, dan build, lalu menerbitkan `dist/` ke GitHub Pages. Pengaturan yang perlu diaktifkan sekali di repository: Settings, Pages, Source, GitHub Actions.

## Melaporkan bug

Klik **Laporkan masalah** di bagian bawah situs, atau buka [Issues](https://github.com/FrenaldyH/balon-cp/issues). Sebutkan halamannya, serta input dan nomor langkahnya jika terkait visualisasi.

## Sumber dan lisensi

Teks, gambar, dan kode ditulis sendiri. Faktanya diperiksa ke [USACO Guide](https://usaco.guide/) (CC BY-NC-SA 4.0), [cp-algorithms](https://cp-algorithms.com/) (CC BY-SA 4.0), dan pembahasan resmi ICPC. Soal hanya ditautkan, tidak disalin. Daftar lengkapnya ada di halaman Sumber.

Font [Atkinson Hyperlegible](https://fontsource.org/fonts/atkinson-hyperlegible-next) memakai lisensi SIL Open Font License 1.1.
