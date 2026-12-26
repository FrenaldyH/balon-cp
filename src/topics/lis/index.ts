import { parseInts } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { lis } from './steps.ts'

const topic: Topic = {
  hook: 'Barisan naik terpanjang, tanpa membandingkan semua pasangan.',
  idea: [
    'Cara langsungnya: dp[i] adalah barisan naik terpanjang yang berakhir di i, dihitung dari semua j sebelum i yang nilainya lebih kecil. Benar, tetapi O(n²).',
    'Balik pertanyaannya. Untuk tiap panjang, ujung berapa yang paling kecil? Seperti antrean penawaran: jika dua barisan sama panjang, yang ujungnya lebih kecil selalu lebih mudah disambung, jadi yang lain boleh dilupakan.',
    'Deretan ujung itu selalu terurut naik. Karena itu tempat angka baru bisa dicari dengan binary search.',
  ],
  cost: { time: 'O(n log n)', space: 'O(n)', why: 'Tiap elemen melakukan satu binary search dan mengubah satu ujung.' },
  when: [
    'Memilih elemen sebanyak mungkin yang urutannya harus naik.',
    'Benda dua dimensi yang harus muat satu di dalam lainnya: urutkan menurut satu ukuran, lalu LIS di ukuran lainnya.',
    'Paling sedikit berapa elemen yang harus dibuang atau diubah supaya barisannya naik.',
  ],
  pitfalls: [
    { title: 'Deretan ujung bukan jawabannya', body: 'Isinya berasal dari barisan yang berbeda-beda. Panjangnya benar, tetapi untuk mencetak barisannya simpan juga elemen sebelumnya untuk tiap elemen.' },
    { title: 'Naik atau tidak turun', body: 'Untuk barisan yang boleh sama, ganti lower_bound dengan upper_bound. Tertukar di sini membuat jawaban salah hanya saat ada angka kembar.' },
    { title: 'Nilai sama saat mengurutkan pasangan', body: 'Jika ukuran pertama sama, urutkan ukuran kedua menurun. Tanpa itu, dua benda dengan ukuran pertama sama ikut terpilih bersama.' },
  ],
  sources: [
    { label: 'cp-algorithms: Longest increasing subsequence', url: 'https://cp-algorithms.com/dynamic_programming/longest_increasing_subsequence.html' },
    { label: 'USACO Guide: Longest Increasing Subsequence', url: 'https://usaco.guide/gold/lis' },
  ],
  code,
  fields: [{ name: 'a', label: 'Barisan', hint: '1 sampai 12 bilangan, masing-masing 0 sampai 99.' }],
  sample: { a: '8 3 4 6 5 2 0 7 9 1' },
  sampleSmall: { a: '6 3 4 8 5 2 7' },
  random: () => ({ a: Array.from({ length: rand(8, 10) }, () => rand(1, 30)).join(' ') }),
  play: (raw) => toPlay(lis(parseInts(raw.a, { name: 'Barisan', min: 0, max: 99 }, 1, 12)), String),
  quiz: 'Berapa panjang barisan naik terpanjang? Elemennya boleh tidak bersebelahan.',
}
export default topic
