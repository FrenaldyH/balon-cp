import { parseInt1, parseInts } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { kthSmallest } from './steps.ts'

const topic: Topic = {
  hook: 'Angka terkecil ke-k di rentang mana pun, dengan memutuskan satu bit per langkah.',
  idea: [
    'Untuk satu array, "yang terkecil ke-k" cukup diurutkan. Kalau rentangnya berganti di tiap pertanyaan, mengurutkan ulang terlalu mahal.',
    'Tentukan jawabannya bit demi bit, dari yang terbesar. Di rentang itu, semua angka yang bit teratasnya 0 pasti lebih kecil dari yang bitnya 1. Kalau yang berbit 0 ada paling sedikit k, jawabannya di sana. Kalau tidak, lewati mereka semua dan cari di yang berbit 1.',
    'Supaya bisa dilanjutkan, tiap tingkat menyusun ulang barisannya: yang berbit 0 ke kiri, yang berbit 1 ke kanan, tanpa mengubah urutan di dalamnya. Karena itu satu rentang tetap menjadi satu rentang di tiap kelompok, dan batas barunya cukup dihitung dari banyaknya bit 0 sebelum posisi itu.',
    'Kalau tiap kelompok digambar sebagai simpul, bentuknya tree dengan nilai yang makin sempit ke bawah. Menyimpannya sebagai baris seperti di sini sering disebut wavelet matrix.',
  ],
  cost: { time: 'O(log C) per pertanyaan', space: 'O(n log C)', why: 'C adalah banyak nilai yang mungkin. Ada log C baris, dan tiap baris menyimpan satu prefix sum. Kompres nilainya dulu supaya log C ≤ log n.' },
  when: [
    'Angka terkecil ke-k di rentang l..r, dan array-nya tidak berubah.',
    'Banyak angka yang lebih kecil dari x, atau di antara x dan y, di sebuah rentang.',
    'Persistent segment tree bisa, tapi memorinya terlalu besar.',
  ],
  pitfalls: [
    { title: 'Pembagian yang tidak stabil', body: 'std::partition boleh mengacak urutan. Yang dibutuhkan stable_partition, supaya rentangnya tetap bersambung.' },
    { title: 'Batas rentang', body: 'Kode ini memakai l sampai r − 1. Mencampurnya dengan rentang yang ujungnya ikut adalah sumber salah yang paling sering.' },
    { title: 'Nilai negatif atau sampai 10⁹', body: 'Kompres koordinat dulu. Nilai negatif tidak bisa dibaca bit demi bit seperti ini.' },
    { title: 'Array-nya berubah', body: 'Struktur ini hanya untuk data tetap. Kalau ada perubahan, pakai CDQ, sqrt decomposition, atau segment tree yang berisi Fenwick.' },
  ],
  sources: [{ label: 'USACO Guide: Wavelet Tree', url: 'https://usaco.guide/adv/wavelet' }],
  code,
  fields: [
    { name: 'a', label: 'Angka', hint: '1 sampai 8 angka, masing-masing 0 sampai 7.' },
    { name: 'q', label: 'Rentang', hint: 'Posisi kiri dan kanan, dihitung dari 0, keduanya ikut.' },
    { name: 'k', label: 'Urutan ke-', hint: 'k: 1 berarti yang terkecil. Paling besar sebanyak angka di rentang.' },
  ],
  sample: { a: '3 6 1 5 7 2 5 0', q: '1 6', k: '3' },
  sampleSmall: { a: '3 6 1 5 7 2', q: '1 4', k: '2' },
  random: () => {
    const n = rand(6, 8)
    const l = rand(0, 2)
    const r = rand(l + 2, n - 1)
    return { a: Array.from({ length: n }, () => rand(0, 7)).join(' '), q: `${l} ${r}`, k: String(rand(1, r - l + 1)) }
  },
  play: (raw) => {
    const a = parseInts(raw.a, { name: 'Angka', min: 0, max: 7 }, 1, 8)
    const [l, r] = parseInts(raw.q, { name: 'Rentang', min: 0, max: a.length - 1 }, 2, 2)
    if (l > r) throw new Error('Rentang: posisi kiri harus ≤ posisi kanan.')
    return toPlay(kthSmallest(a, l, r, parseInt1(raw.k, { name: 'Urutan ke-', min: 1, max: r - l + 1 })), String)
  },
  quiz: 'Berapa angka terkecil ke-k di rentang itu?',
}
export default topic
