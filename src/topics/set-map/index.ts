import { parseInt1, parseInts } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { findPair } from './steps.ts'

const topic: Topic = {
  hook: 'Bertanya "sudah pernah lihat ini?" tanpa mencari dari awal.',
  idea: [
    'Set seperti daftar hadir: nama masuk sekali, dan memeriksa hadir atau tidak itu cepat. Map menambah catatan di tiap nama, misalnya berapa kali muncul atau di indeks berapa.',
    'Untuk mencari pasangan, jangan bandingkan semua elemen dua-dua. Sambil berjalan, simpan yang sudah lewat, lalu tanyakan langsung nilai yang dibutuhkan.',
  ],
  cost: { time: 'O(n log n)', space: 'O(n)', why: 'Tiap elemen dicari sekali dan disimpan sekali, masing-masing O(log n) di map. Dengan unordered_map rata-rata O(1).' },
  when: [
    'Menghitung banyak nilai berbeda, atau berapa kali tiap nilai muncul.',
    'Nilainya terlalu besar untuk menjadi indeks array, atau berupa string.',
    'Butuh nilai terdekat yang ≥ x sementara isinya terus berubah: gunakan lower_bound pada set.',
  ],
  pitfalls: [
    { title: 'mp[x] diam-diam menambah', body: 'Membaca mp[x] untuk kunci yang belum ada akan membuat kunci itu dengan nilai 0. Untuk sekadar memeriksa, gunakan mp.count(x) atau mp.find(x).' },
    { title: 'lower_bound yang salah', body: 'lower_bound(s.begin(), s.end(), x) pada set berjalan O(n), karena iterator set tidak bisa melompat. Gunakan s.lower_bound(x), yang O(log n).' },
    { title: 'Menghapus dari multiset', body: 'ms.erase(x) menghapus semua salinan x. Untuk satu salinan saja, tulis ms.erase(ms.find(x)).' },
  ],
  sources: [
    { label: 'USACO Guide: Introduction to Sets & Maps', url: 'https://usaco.guide/bronze/intro-sets' },
    { label: "Competitive Programmer's Handbook, bab 4", url: 'https://cses.fi/book/book.pdf' },
  ],
  code,
  fields: [
    { name: 'a', label: 'Array a', hint: '1 sampai 10 bilangan, masing-masing 1 sampai 99.' },
    { name: 'x', label: 'Target', hint: '1 sampai 198.' },
  ],
  sample: { a: '8 3 11 5 14 9 6', x: '17' },
  sampleSmall: { a: '8 3 11 5 9', x: '17' },
  random: () => ({ a: Array.from({ length: rand(5, 8) }, () => rand(1, 20)).join(' '), x: String(rand(10, 30)) }),
  play: (raw) => {
    const a = parseInts(raw.a, { name: 'Array', min: 1, max: 99 }, 1, 10)
    return toPlay(findPair(a, parseInt1(raw.x, { name: 'Target', min: 1, max: 198 })), String)
  },
  quiz: 'Pada indeks terkecil berapa (mulai 0) ada elemen yang punya pasangan di kirinya dengan jumlah sama dengan target? Tulis -1 jika tidak ada.',
}
export default topic
