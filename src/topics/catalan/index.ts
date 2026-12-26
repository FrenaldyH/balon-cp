import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { catalan } from './steps.ts'

const topic: Topic = {
  hook: 'Dua cara menghitung yang sering muncul dengan wajah berbeda.',
  idea: [
    'Stars and bars: bagikan 5 permen yang sama ke 3 anak. Tulis permen sebagai bintang dan batas antaranak sebagai garis, misalnya ★★|★|★★. Tiap pembagian adalah satu barisan, jadi cukup pilih tempat untuk 2 garis dari 7 simbol: C(7, 2) = 21.',
    'Catalan: berapa barisan dari n kurung buka dan n kurung tutup yang sah? Semua barisan ada C(2n, n). Yang salah dihitung dengan satu trik.',
    'Gambar barisan sebagai jalur: buka naik, tutup turun. Yang salah pasti pernah turun di bawah tanah. Balik semua kurung setelah saat itu, dan jalurnya berakhir di −2, bukan 0. Jalur seperti itu ada C(2n, n + 1), dan masing-masing berasal dari tepat satu barisan salah. Kurangkan.',
  ],
  cost: { time: 'O(n)', space: 'O(n)', why: 'Siapkan faktorial dan inversnya sekali, lalu tiap kombinasi O(1). Kode di sini menghitung satu kombinasi langsung, tanpa tabel.' },
  when: [
    'Stars and bars: membagi benda yang sama, atau menghitung solusi x₁ + x₂ + … + xₖ = n.',
    'Kalau tiap anak wajib dapat paling sedikit satu: C(n − 1, k − 1). Berikan satu dulu ke tiap anak.',
    'Catalan: kurung yang sah, bentuk binary tree dengan n simpul, jalur di grid yang tidak melewati diagonal, cara memotong segi banyak menjadi segitiga.',
  ],
  pitfalls: [
    { title: 'Bendanya harus sama', body: 'Kalau permennya berbeda-beda, jawabannya kᴺ untuk N permen, bukan stars and bars.' },
    { title: 'Batas atas', body: 'Kalau tiap anak paling banyak mendapat m permen, stars and bars menghitung terlalu banyak. Kurangi dengan inklusi-eksklusi.' },
    { title: 'Membagi dalam modulo', body: 'Rumus C(2n, n) / (n + 1) butuh invers dari n + 1. Bentuk pengurangan tidak butuh pembagian lagi, tapi ingat menambah MOD sebelum mengambil sisa.' },
  ],
  sources: [
    { label: 'cp-algorithms: Stars and bars', url: 'https://cp-algorithms.com/combinatorics/stars_and_bars.html' },
    { label: 'cp-algorithms: Catalan numbers', url: 'https://cp-algorithms.com/combinatorics/catalan-numbers.html' },
    { label: 'USACO Guide: Catalan Numbers', url: 'https://usaco.guide/adv/catalan' },
  ],
  code,
  fields: [{ name: 's', label: 'Barisan kurung', hint: '2 sampai 10 kurung, buka dan tutup sama banyak. Boleh tidak sah.' }],
  sample: { s: '())(()()' },
  sampleSmall: { s: '())(()' },
  random: () => {
    const n = rand(3, 5)
    return { s: [...'('.repeat(n), ...')'.repeat(n)].sort(() => Math.random() - 0.5).join('') }
  },
  play: (raw) => {
    const s = (raw.s ?? '').trim()
    if (!/^[()]{2,10}$/.test(s)) throw new Error(`Barisan: "${s || 'kosong'}" seharusnya 2 sampai 10 kurung ( dan ), tanpa spasi.`)
    const open = s.split('(').length - 1
    if (2 * open !== s.length) throw new Error(`Barisan: ada ${open} kurung buka dan ${s.length - open} kurung tutup, seharusnya sama banyak.`)
    return toPlay(catalan(s), String)
  },
  quiz: 'Ada berapa barisan kurung yang sah dengan panjang yang sama?',
}
export default topic
