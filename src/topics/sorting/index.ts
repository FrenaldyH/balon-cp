import { parseInts } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { bubbleSort } from './steps.ts'

const topic: Topic = {
  hook: 'Setelah data urut, banyak soal sulit menjadi mudah.',
  idea: [
    'Data acak seperti tumpukan kartu di lantai. Setelah diurutkan, yang nilainya berdekatan jadi bersebelahan, sehingga pertanyaan seperti "ada yang kembar?" cukup dijawab dengan melihat tetangga.',
    'Pada visualisasi ini bubble sort, karena gerakannya mudah dilihat. Tiap pertukaran memperbaiki tepat satu inversi, yaitu pasangan yang urutannya terbalik. Di kontes, panggil sort() bawaan; yang perlu Anda kuasai adalah menulis aturan urutannya.',
  ],
  cost: { time: 'O(n²), sort() O(n log n)', space: 'O(1)', why: 'Bubble sort membandingkan sekitar n²/2 pasang tetangga. sort() bawaan C++ dijamin O(n log n), dan tidak ada cara berbasis perbandingan yang lebih cepat dari itu.' },
  when: [
    'Jawabannya tidak bergantung pada urutan masukan.',
    'Perlu mencari nilai kembar, selisih terkecil, atau nilai tengah.',
    'Sebagai langkah pertama greedy, two pointers, atau binary search.',
    '"Berapa pertukaran tetangga paling sedikit supaya urut?": itu banyak inversi.',
  ],
  pitfalls: [
    { title: 'Pembanding dengan ≤', body: 'Fungsi pembanding harus mengembalikan false untuk dua elemen yang sama. Memakai <= melanggar syarat sort() dan bisa membuat program crash.' },
    { title: 'Kehilangan posisi asal', body: 'Jika jawaban harus dicetak menurut urutan masukan, urutkan pasangan (nilai, indeks), bukan nilainya saja.' },
    { title: 'Selisih yang meluap', body: 'Pembanding return a − b < 0 bisa meluap untuk nilai besar. Tulis a < b.' },
  ],
  sources: [
    { label: 'USACO Guide: Introduction to Sorting', url: 'https://usaco.guide/bronze/intro-sorting' },
    { label: 'USACO Guide: Custom Comparators', url: 'https://usaco.guide/silver/sorting-custom' },
    { label: "Competitive Programmer's Handbook, bab 3", url: 'https://cses.fi/book/book.pdf' },
  ],
  code,
  fields: [{ name: 'a', label: 'Array a', hint: '2 sampai 9 bilangan, masing-masing 1 sampai 99.' }],
  sample: { a: '5 2 8 1 6 3' },
  sampleSmall: { a: '5 2 8 1 6' },
  random: () => ({ a: Array.from({ length: rand(5, 6) }, () => rand(1, 20)).join(' ') }),
  play: ({ a }) => toPlay(bubbleSort(parseInts(a, { name: 'Array', min: 1, max: 99 }, 2, 9)), String),
  quiz: 'Berapa pertukaran tetangga yang dibutuhkan supaya array ini urut naik?',
}
export default topic
