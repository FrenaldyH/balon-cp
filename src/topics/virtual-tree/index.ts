import { parseParents, randomParents } from '../../engine/graph.ts'
import { parseInts } from '../../engine/input.ts'
import { rand, toPlay } from '../../engine/run.ts'
import type { Topic } from '../../engine/types.ts'
import code from './code.cpp?raw'
import { virtualTree } from './steps.ts'

const topic: Topic = {
  hook: 'Kalau hanya sedikit simpul yang ditanya, kecilkan dulu tree-nya.',
  idea: [
    'Tree-nya besar, tapi tiap pertanyaan hanya menyebut beberapa simpul. Menjalankan DP di seluruh tree untuk tiap pertanyaan terlalu lambat.',
    'Bayangkan peta kereta. Kalau hanya peduli lima kota, cukup gambar kelimanya dan stasiun tempat jalurnya bercabang. Stasiun lain di tengah jalur lurus tidak perlu digambar.',
    'Tempat bercabang itu selalu LCA dari dua simpul terpilih. Tidak perlu mencoba semua pasangan: urutkan menurut urutan DFS, dan LCA tetangga yang bersebelahan sudah mencakup semuanya. Jadi untuk k simpul, hasilnya paling banyak 2k − 1 simpul.',
  ],
  cost: { time: 'O(n log n) sekali, lalu O(k log n) per pertanyaan', space: 'O(n log n)', why: 'Untuk k simpul terpilih kita mengurutkan paling banyak 2k simpul dan menghitung sekitar 3k LCA. Jadi kalau total k kecil, seluruh soal cepat walau pertanyaannya banyak.' },
  when: [
    'Banyak pertanyaan, dan jumlah semua simpul yang disebut dibatasi, misalnya total 2·10⁵.',
    'Simpul dikelompokkan menurut warna, dan tiap warna butuh DP sendiri di tree.',
    'Jalur di antara simpul terpilih hanya butuh panjangnya, atau minimum maupun maksimumnya.',
  ],
  pitfalls: [
    { title: 'Bobot sisinya hilang', body: 'Satu sisi virtual mewakili jalur panjang. Panjangnya depth[anak] − depth[induk], sedangkan minimum atau maksimum perlu tabel lompatan.' },
    { title: 'LCA ikut terhitung', body: 'Simpul tambahan bukan simpul pilihan. Beri tanda mana yang terpilih, supaya DP tidak menghitungnya.' },
    { title: 'Membersihkan sisa lama', body: 'Hapus tanda dan daftar anak hanya untuk simpul yang dipakai. Mengosongkan array sepanjang n di tiap pertanyaan membuatnya lambat lagi.' },
  ],
  sources: [
    { label: 'USACO Guide: Virtual Tree', url: 'https://usaco.guide/plat/VT' },
    { label: 'OI Wiki: Virtual tree', url: 'https://oi-wiki.org/graph/virtual-tree/' },
  ],
  code,
  fields: [
    { name: 'parents', label: 'Induk', hint: 'Induk simpul 2, 3, 4, …, sebanyak 1 sampai 12 bilangan. Induk selalu bernomor lebih kecil.' },
    { name: 'chosen', label: 'Simpul terpilih', hint: '1 sampai 5 nomor simpul yang berbeda.' },
  ],
  sample: { parents: '1 1 2 2 3 4 4 5 6 6', chosen: '8 9 7 11' },
  sampleSmall: { parents: '1 1 2 2 3 3', chosen: '5 6 4' },
  random: () => {
    const parents = randomParents(rand(8, 10), 4)
    const nodes = Array.from({ length: parents.length }, (_, i) => i + 2).sort(() => Math.random() - 0.5)
    return { parents: parents.join(' '), chosen: nodes.slice(0, rand(3, 4)).join(' ') }
  },
  play: (raw) => {
    const parents = parseParents(raw.parents, 1, 12)
    const chosen = parseInts(raw.chosen, { name: 'Simpul terpilih', min: 1, max: parents.length + 1 }, 1, 5)
    if (new Set(chosen).size < chosen.length) throw new Error('Simpul terpilih: ada nomor yang ditulis dua kali.')
    return toPlay(virtualTree(parents, chosen), String)
  },
  quiz: 'Berapa simpul di virtual tree-nya, termasuk yang ditambahkan?',
}
export default topic
