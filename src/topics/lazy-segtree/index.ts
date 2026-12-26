import { parseInts } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { lazyAdd } from './steps.ts'

const topic: Topic = {
  hook: 'Ubah seluruh rentang sekaligus, dan tunda pekerjaan sampai benar-benar dibutuhkan.',
  idea: [
    'Segment tree biasa cepat mengubah satu elemen. Kalau yang diubah 100.000 elemen sekaligus, semua daunnya harus dikunjungi, dan keunggulannya hilang.',
    'Bayangkan atasan yang menerima tugas untuk semua bawahannya. Ia mencatat hasil akhirnya di laporannya sendiri, menempelkan catatan "tambah 5 untuk kalian semua", lalu berhenti. Catatan itu baru diteruskan kalau ada yang bertanya langsung ke bawahannya.',
    'Jadi simpul yang tertutup penuh cukup diubah jumlahnya dan diberi titipan. Titipan turun satu tingkat hanya ketika kita harus lewat di bawahnya.',
  ],
  cost: { time: 'O(log n) per operasi', space: 'O(n)', why: 'Seperti query biasa, paling banyak 4 simpul dikunjungi di tiap tingkat. Meneruskan titipan hanya menambah pekerjaan O(1) di simpul yang memang dilewati.' },
  when: [
    'Rentang diubah dan rentang ditanya, dengan n dan q sekitar 2·10⁵.',
    'Perubahannya bisa ditumpuk menjadi satu catatan: tambah, isi dengan nilai, balik 0 dan 1.',
    'Sweep line yang menambah lalu mengurangi rentang, sambil menanyakan maksimum.',
  ],
  pitfalls: [
    { title: 'Lupa meneruskan titipan', body: 'Setiap kali turun, push dulu. Ini berlaku juga di query, bukan hanya di update.' },
    { title: 'Dua jenis perubahan', body: 'Kalau ada "isi" dan "tambah", urutannya penting: isi menghapus titipan tambah yang lama, sedangkan tambah menumpuk di atas isi.' },
    { title: 'Panjang rentang', body: 'Jumlah bertambah x dikali banyak elemen. Untuk minimum atau maksimum cukup bertambah x.' },
  ],
  sources: [
    { label: 'cp-algorithms: Segment Tree', url: 'https://cp-algorithms.com/data_structures/segment_tree.html' },
    { label: 'USACO Guide: Range Update Range Query', url: 'https://usaco.guide/plat/RURQ' },
  ],
  code,
  fields: [
    { name: 'a', label: 'Array a', hint: 'Tepat 4 atau 8 bilangan, 0 sampai 99, supaya pohonnya penuh. Kodenya sendiri menerima panjang berapa pun.' },
    { name: 'add', label: 'Penambahan', hint: 'Indeks kiri, indeks kanan (mulai 0, keduanya ikut), lalu nilai yang ditambahkan (1 sampai 20).' },
    { name: 'ask', label: 'Rentang yang dijumlah', hint: 'Dua indeks, kiri lalu kanan.' },
  ],
  sample: { a: '5 3 7 1 4 8 2 6', add: '2 7 3', ask: '1 5' },
  sampleSmall: { a: '5 3 7 1', add: '1 3 4', ask: '0 2' },
  random: () => {
    const [l, from] = [rand(0, 4), rand(0, 5)]
    return { a: Array.from({ length: 8 }, () => rand(1, 12)).join(' '), add: `${l} ${rand(l + 2, 7)} ${rand(1, 9)}`, ask: `${from} ${rand(from + 1, 7)}` }
  },
  play: (raw) => {
    const a = parseInts(raw.a, { name: 'Array', min: 0, max: 99 }, 4, 8)
    if (a.length !== 4 && a.length !== 8) throw new Error(`Array: ada ${a.length} angka, seharusnya tepat 4 atau 8.`)
    const add = parseInts(raw.add, { name: 'Penambahan', min: 0, max: 20 }, 3, 3)
    const range = parseInts(raw.ask, { name: 'Rentang', min: 0, max: a.length - 1 }, 2, 2)
    if (add[1] >= a.length) throw new Error(`Penambahan: indeks ${add[1]} di luar array, paling besar ${a.length - 1}.`)
    if (add[2] < 1) throw new Error('Penambahan: nilai yang ditambahkan paling kecil 1.')
    if (add[0] > add[1] || range[0] > range[1]) throw new Error('Rentang: indeks kiri harus ≤ indeks kanan.')
    return toPlay(lazyAdd(a, add, range), String)
  },
  quiz: 'Berapa jumlah rentang yang ditanya, setelah penambahan?',
}
export default topic
