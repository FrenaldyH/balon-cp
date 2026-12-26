import { parseInts } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { slopeTrick } from './steps.ts'

const topic: Topic = {
  hook: 'Simpan satu kurva utuh hanya dengan mengingat di mana ia menekuk.',
  idea: [
    'Soalnya: naikkan atau turunkan angka satu per satu supaya barisannya tidak pernah turun, dengan langkah sesedikit mungkin. DP-nya jelas: f(y) = ongkos termurah jika angka terakhir paling besar y. Masalahnya, y bisa sampai 10⁹.',
    'Untungnya f selalu berbentuk mangkuk yang tersusun dari garis lurus. Seperti rute lurus di peta: tidak perlu mencatat tiap meter, cukup catat tikungannya.',
    'Dua operasi sudah cukup. Menambah |x − y| berarti memasukkan dua tikungan di x. Mengambil "paling besar y" berarti membuang bagian yang naik, yaitu tikungan terbesar. Priority queue melakukan keduanya.',
  ],
  cost: { time: 'O(n log n)', space: 'O(n)', why: 'Tiap angka memasukkan dua titik ke priority queue dan membuang satu. Besarnya angka tidak berpengaruh.' },
  when: [
    'DP dengan nilai sebagai keadaan, dan fungsinya cembung (mangkuk) dengan kemiringan bilangan bulat.',
    'Ongkosnya berupa jumlah nilai mutlak atau max(0, sesuatu).',
    'Bagian naiknya juga dibutuhkan, misalnya angka boleh turun sampai batas tertentu: simpan dua priority queue, kiri dan kanan.',
  ],
  pitfalls: [
    { title: 'Harus naik ketat', body: 'Jika a[i] harus lebih kecil dari a[i + 1], ganti dulu a[i] menjadi a[i] − i. Setelah itu soalnya kembali menjadi "tidak turun".' },
    { title: 'Fungsinya tidak cembung', body: 'Jumlah dua mangkuk tetap mangkuk, tetapi nilai terkecil dari dua mangkuk belum tentu. Jika DP-nya memilih yang terkecil dari dua kurva, periksa dulu.' },
    { title: 'Ongkos meluap', body: 'Titiknya muat di int, tetapi jumlah ongkosnya sampai 2·10⁵ × 10⁹. Gunakan long long.' },
  ],
  sources: [
    { label: 'USACO Guide: Slope Trick', url: 'https://usaco.guide/adv/slope-trick' },
    { label: 'OI Wiki: Slope trick (Mandarin)', url: 'https://oi-wiki.org/dp/opt/slope-trick/' },
  ],
  code,
  fields: [{ name: 'a', label: 'Angka', hint: '1 sampai 7 angka, masing-masing 0 sampai 20.' }],
  sample: { a: '6 13 9 10 4 15' },
  sampleSmall: { a: '6 13 9 10 4' },
  random: () => ({ a: Array.from({ length: rand(4, 6) }, () => rand(0, 20)).join(' ') }),
  play: (raw) => toPlay(slopeTrick(parseInts(raw.a, { name: 'Angka', min: 0, max: 20 }, 1, 7)), String),
  quiz: 'Paling sedikit berapa langkah ±1 supaya barisannya tidak pernah turun?',
}
export default topic
