import { parseInt1, parseInts } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { smallestLimit } from './steps.ts'

const topic: Topic = {
  hook: 'Pilih satu calon jawaban, lalu periksa apakah cukup.',
  idea: [
    'Mencari nilai terbaik secara langsung sering sulit, tetapi memeriksa satu tebakan sering mudah. "Jika tiap bagian boleh berjumlah paling banyak 20, apakah 3 bagian cukup?" bisa dijawab dengan sekali jalan.',
    'Kuncinya jawaban ya dan tidak itu teratur: setelah satu batas cukup, semua batas yang lebih besar juga cukup. Deretnya tidak, tidak, tidak, ya, ya. Tinggal mencari ya yang pertama dengan binary search.',
  ],
  cost: { time: 'O(n log S)', space: 'O(1)', why: 'S adalah lebar rentang jawaban. Tiap tebakan diperiksa O(n), dan rentangnya terbagi dua tiap kali. Untuk S sebesar 10¹⁸ pun hanya sekitar 60 tebakan.' },
  when: [
    'Kalimatnya "minimalkan nilai maksimum" atau "maksimalkan nilai minimum".',
    'Bertanya "berapa waktu paling singkat sampai ...", dan lebih banyak waktu tidak pernah merugikan.',
    'Diberi jawabannya, Anda bisa memeriksa kebenarannya dengan cepat.',
  ],
  pitfalls: [
    { title: 'Tidak monoton', body: 'Sebelum menulis kode, pastikan: jika x cukup, apakah x + 1 pasti cukup? Jika tidak, cara ini memberi jawaban acak.' },
    { title: 'Batas awal salah', body: 'lo harus tidak lebih besar dari jawaban, dan hi harus pasti cukup. Di soal ini lo tidak boleh di bawah elemen terbesar, karena elemen itu tidak muat di bagian mana pun.' },
    { title: 'Loop tak berhenti', body: 'Pasangannya hi = mid dengan lo = mid + 1, dan mid dibulatkan ke bawah. Jika memakai lo = mid, mid harus dibulatkan ke atas.' },
  ],
  sources: [
    { label: 'USACO Guide: Binary Search', url: 'https://usaco.guide/silver/binary-search' },
    { label: 'cp-algorithms: Binary search', url: 'https://cp-algorithms.com/num_methods/binary_search.html' },
  ],
  code,
  fields: [
    { name: 'a', label: 'Array a', hint: '2 sampai 10 bilangan, masing-masing 1 sampai 99.' },
    { name: 'k', label: 'Banyak bagian', hint: '1 sampai 9.' },
  ],
  sample: { a: '2 4 7 3 5 1 8 6', k: '3' },
  sampleSmall: { a: '2 4 7 3 5', k: '3' },
  random: () => ({ a: Array.from({ length: rand(5, 8) }, () => rand(1, 9)).join(' '), k: String(rand(2, 4)) }),
  play: ({ a, k }) => toPlay(smallestLimit(parseInts(a, { name: 'Array', min: 1, max: 99 }, 2, 10), parseInt1(k, { name: 'Banyak bagian', min: 1, max: 9 })), String),
  quiz: 'Array dipotong menjadi paling banyak sekian bagian berurutan. Berapa nilai terkecil yang mungkin untuk jumlah bagian terbesarnya?',
}
export default topic
