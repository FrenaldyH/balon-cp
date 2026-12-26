import { parseInt1, parseInts } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { countBelow } from './steps.ts'

const topic: Topic = {
  hook: 'Segment tree yang tiap simpulnya menyimpan daftar terurut.',
  idea: [
    'Pertanyaannya: berapa angka di rentang ini yang lebih kecil dari x? Jika rentangnya terurut, satu binary search cukup. Sayangnya rentangnya bisa mulai dan berakhir di mana saja.',
    'Segment tree memecah rentang apa pun menjadi sekitar 2 log n blok yang sudah disiapkan. Jika tiap blok disimpan dalam keadaan terurut, tinggal satu binary search per blok, lalu jumlahkan.',
    'Menyiapkannya persis merge sort yang semua hasil antaranya disimpan, tidak dibuang. Dari situlah namanya.',
  ],
  cost: { time: 'O(n log n), lalu O(log² n)', space: 'O(n log n)', why: 'Tiap elemen tersimpan sekali di tiap tingkat. Satu pertanyaan memakai O(log n) blok, masing-masing satu binary search.' },
  when: [
    'Banyak angka di rentang yang lebih kecil, lebih besar, atau di antara dua nilai.',
    'Pertanyaan harus dijawab saat itu juga (online). Jika semua pertanyaan boleh dibaca dulu, urutkan pertanyaannya dan gunakan Fenwick tree: lebih cepat dan lebih hemat memori.',
    'Array tidak berubah.',
  ],
  pitfalls: [
    { title: 'lower_bound atau upper_bound', body: 'lower_bound menghitung yang lebih kecil dari x. Untuk yang lebih kecil atau sama, gunakan upper_bound.' },
    { title: 'Ada pembaruan', body: 'Mengubah satu angka berarti memperbaiki daftar di setiap leluhurnya. Daftar biasa harus digeser, jadi butuh struktur lain.' },
    { title: 'Mencari angka terkecil ke-k', body: 'Bisa dengan binary search jawaban di atas struktur ini, tetapi log-nya menjadi tiga. Wavelet tree atau persistent segment tree lebih cepat.' },
  ],
  sources: [{ label: 'cp-algorithms: Segment tree, bagian "Saving the entire subarrays in each vertex"', url: 'https://cp-algorithms.com/data_structures/segment_tree.html' }],
  code,
  fields: [
    { name: 'a', label: 'Array', hint: '4 atau 8 bilangan, masing-masing 0 sampai 99.' },
    { name: 'range', label: 'Rentang: kiri dan kanan', hint: 'Indeks mulai dari 0, kedua ujung termasuk.' },
    { name: 'x', label: 'Hitung yang lebih kecil dari', hint: '0 sampai 100.' },
  ],
  sample: { a: '6 2 9 4 7 1 8 3', range: '1 6', x: '5' },
  sampleSmall: { a: '6 2 9 4', range: '1 3', x: '5' },
  random: () => {
    const l = rand(0, 3)
    return { a: Array.from({ length: 8 }, () => rand(1, 20)).join(' '), range: `${l} ${rand(l + 3, 7)}`, x: String(rand(6, 15)) }
  },
  play: (raw) => {
    const a = parseInts(raw.a, { name: 'Array', min: 0, max: 99 }, 4, 8)
    if (a.length !== 4 && a.length !== 8) throw new Error(`Array: ada ${a.length} angka, seharusnya 4 atau 8 supaya pohonnya penuh.`)
    const [l, r] = parseInts(raw.range, { name: 'Rentang', min: 0, max: a.length - 1 }, 2, 2)
    if (l > r) throw new Error(`Rentang: ujung kiri ${l} melewati ujung kanan ${r}.`)
    return toPlay(countBelow(a, [l, r], parseInt1(raw.x, { name: 'Pembanding', min: 0, max: 100 })), String)
  },
  quiz: 'Berapa angka di rentang itu yang lebih kecil dari pembandingnya?',
}
export default topic
