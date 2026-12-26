import { parseInts } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { heap } from './steps.ts'

const topic: Topic = {
  hook: 'Selalu tahu siapa yang paling penting, meski antreannya terus berubah.',
  idea: [
    'Seperti ruang gawat darurat: pasien datang kapan saja, dan yang dilayani berikutnya selalu yang paling gawat, bukan yang paling dulu datang.',
    'Heap tidak mengurutkan semuanya. Ia hanya menjaga satu janji: tiap induk ≥ anaknya. Janji itu cukup untuk membuat yang terbesar selalu di akar, dan memperbaikinya hanya menyentuh satu jalur di pohon.',
  ],
  cost: { time: 'O(log n) per operasi', space: 'O(n)', why: 'Pohonnya selalu penuh dari kiri, jadi tingginya sekitar log₂ n. Naik atau turun paling banyak sejauh tinggi itu. Melihat akar O(1).' },
  when: [
    'Berulang kali mengambil yang terbesar atau terkecil, sementara elemen baru terus masuk.',
    'Penjadwalan: siapa yang selesai paling awal di antara yang sedang berjalan?',
    'Sebagai mesin di dalam Dijkstra dan Prim.',
  ],
  pitfalls: [
    { title: 'Arahnya terbalik', body: 'priority_queue<int> di C++ mengeluarkan yang terbesar dulu. Untuk yang terkecil, gunakan greater<int>, atau masukkan nilai negatifnya.' },
    { title: 'Menghapus dari tengah', body: 'priority_queue tidak bisa menghapus elemen sembarang. Biarkan saja di dalam, lalu buang saat ia muncul di puncak dan ternyata sudah tidak berlaku. Jika itu merepotkan, gunakan set.' },
    { title: 'Mengira isinya urut', body: 'Array heap tidak urut. Yang dijamin hanya elemen pertamanya.' },
  ],
  sources: [
    { label: 'USACO Guide: Priority Queues', url: 'https://usaco.guide/silver/priority-queues' },
    { label: "Competitive Programmer's Handbook, bab 4", url: 'https://cses.fi/book/book.pdf' },
  ],
  code,
  fields: [{ name: 'a', label: 'Bilangan yang masuk, berurutan', hint: '2 sampai 10 bilangan, masing-masing 1 sampai 99.' }],
  sample: { a: '4 7 3 9 6 12 5' },
  sampleSmall: { a: '4 7 3 9 6' },
  random: () => ({ a: Array.from({ length: rand(5, 7) }, () => rand(1, 30)).join(' ') }),
  play: ({ a }) => toPlay(heap(parseInts(a, { name: 'Bilangan', min: 1, max: 99 }, 2, 10)), (r) => r.join(' ')),
  quiz: 'Masukkan semuanya satu per satu ke max-heap. Bagaimana isi array heap-nya, dari indeks 0?',
}
export default topic
