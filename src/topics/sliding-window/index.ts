import { parseInt1, parseInts } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { windowMax } from './steps.ts'

const topic: Topic = {
  hook: 'Jendela bergeser satu langkah, jawabannya ikut diperbarui.',
  idea: [
    'Dua jendela yang bersebelahan hampir sama: satu elemen masuk dari kanan, satu keluar dari kiri. Untuk jumlah, cukup tambah yang masuk dan kurangi yang keluar.',
    'Untuk nilai terbesar itu tidak cukup, karena begitu yang terbesar keluar kita harus tahu penggantinya. Simpan antrean calon di deque.',
    'Bayangkan pemain cadangan yang diurutkan. Kalau datang pemain yang lebih muda dan tidak kalah kuat, pemain lama di belakang tidak akan pernah dipanggil lagi, jadi boleh dicoret. Yang tersisa selalu menurun dari depan ke belakang.',
  ],
  cost: { time: 'O(n)', space: 'O(k)', why: 'Tiap indeks masuk deque sekali dan keluar paling banyak sekali, jadi seluruh perulangan while berjumlah paling banyak n.' },
  when: [
    'Semua subarray dengan panjang tetap k: jumlah, terbesar, terkecil, atau banyak nilai berbeda.',
    'Subarray terpanjang atau terpendek dengan syarat, kalau memanjangkan jendela hanya membuat syaratnya makin sulit atau makin mudah.',
    'DP yang mengambil nilai terbaik dari k keadaan sebelumnya.',
  ],
  pitfalls: [
    { title: 'Menyimpan nilai, bukan indeks', body: 'Tanpa indeks, kita tidak tahu kapan sebuah calon keluar dari jendela.' },
    { title: 'Memakai priority_queue tanpa pembersihan', body: 'Heap juga bisa, O(n log n), asalkan yang paling atas dibuang selama indeksnya sudah di luar jendela.' },
    { title: 'Jendela pertama', body: 'Jawaban baru dicatat setelah k elemen masuk, yaitu saat i ≥ k − 1.' },
  ],
  sources: [
    { label: 'USACO Guide: Sliding Window', url: 'https://usaco.guide/gold/sliding-window' },
    { label: 'cp-algorithms: Minimum stack and queue', url: 'https://cp-algorithms.com/data_structures/stack_queue_modification.html' },
  ],
  code,
  fields: [
    { name: 'a', label: 'Array', hint: '2 sampai 12 bilangan, masing-masing 0 sampai 99.' },
    { name: 'k', label: 'Panjang jendela', hint: '1 sampai panjang array.' },
  ],
  sample: { a: '4 2 7 3 5 1 6 2 8 3', k: '4' },
  sampleSmall: { a: '4 2 7 3 1 5', k: '3' },
  random: () => ({ a: Array.from({ length: rand(8, 11) }, () => rand(1, 20)).join(' '), k: String(rand(3, 4)) }),
  play: (raw) => {
    const a = parseInts(raw.a, { name: 'Array', min: 0, max: 99 }, 2, 12)
    return toPlay(windowMax(a, parseInt1(raw.k, { name: 'Panjang jendela', min: 1, max: a.length })), (best) => best.join(' '))
  },
  quiz: 'Tulis nilai terbesar tiap jendela, dari kiri ke kanan.',
}
export default topic
