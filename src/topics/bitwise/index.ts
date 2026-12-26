import { parseInt1 } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { combine } from './steps.ts'

const topic: Topic = {
  hook: 'Satu bilangan sebagai deretan saklar.',
  idea: [
    'Di dalam komputer, int adalah 32 saklar nyala atau mati. Operasi bit mengatur semua saklar sekaligus, dalam satu instruksi.',
    'Karena itu satu int bisa mewakili himpunan: bit ke-i menyala berarti elemen ke-i ikut. AND menjadi irisan, OR menjadi gabungan, dan loop dari 0 sampai 2ⁿ − 1 mengunjungi semua himpunan bagian.',
  ],
  cost: { time: 'O(1)', space: 'O(1)', why: 'AND, OR, XOR, dan geser masing-masing satu instruksi prosesor. Visualisasi mengerjakannya bit demi bit hanya supaya aturannya terlihat.' },
  when: [
    'n ≤ 20 dan semua himpunan bagian perlu dicoba.',
    'Soal menyebut XOR: ingat bahwa x ^ x = 0, jadi yang muncul genap kali saling menghapus.',
    'Bit-bitnya tidak saling memengaruhi: selesaikan tiap bit sebagai soal kecil sendiri.',
  ],
  pitfalls: [
    { title: 'Prioritas operator', body: 'x & 1 == 0 dibaca C++ sebagai x & (1 == 0). Selalu beri kurung: (x & 1) == 0.' },
    { title: '1 << 40 meluap', body: 'Angka 1 bertipe int, jadi geserannya harus kurang dari 32. Untuk bit yang lebih tinggi tulis 1LL << i.' },
    { title: 'XOR bukan penjumlahan', body: 'XOR membuang simpanan. Hubungannya: a + b = (a ^ b) + 2 × (a & b). Rumus ini sering menjadi kunci soal.' },
  ],
  sources: [
    { label: 'USACO Guide: Intro to Bitwise Operators', url: 'https://usaco.guide/silver/intro-bitwise' },
    { label: 'cp-algorithms: Bit manipulation', url: 'https://cp-algorithms.com/algebra/bit-manipulation.html' },
    { label: "Competitive Programmer's Handbook, bab 10", url: 'https://cses.fi/book/book.pdf' },
  ],
  code,
  fields: [
    { name: 'a', label: 'a', hint: '0 sampai 63.' },
    { name: 'b', label: 'b', hint: '0 sampai 63.' },
  ],
  sample: { a: '44', b: '27' },
  random: () => ({ a: String(rand(1, 63)), b: String(rand(1, 63)) }),
  play: (raw) => {
    const read = (name: 'a' | 'b') => parseInt1(raw[name], { name: `Bilangan ${name}`, min: 0, max: 63 })
    return toPlay(combine(read('a'), read('b')), (r) => r.join(' '))
  },
  quiz: 'Berapa a AND b, a OR b, dan a XOR b? Tulis tiga angka dalam basis sepuluh.',
}
export default topic
