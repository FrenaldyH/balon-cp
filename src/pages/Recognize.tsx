/** From the limits and the wording of a problem to a technique. */
import { Out } from '../components/Ladder.tsx'
import { entry } from '../curriculum.ts'
import { usePageReady } from '../router.ts'
import { built } from '../topics.ts'

const GUIDE = 'https://usaco.guide/bronze/time-comp'
const BOOK = 'https://cses.fi/book/book.pdf'

/** Limits from the USACO Guide table; `topics` are ones that usually run in that time. */
const LIMITS = [
  { n: '10', cost: 'O(n!)', means: 'Periksa semua urutan.', topics: ['complete-search', 'recursion'] },
  { n: '20', cost: 'O(2ⁿ · n)', means: 'Periksa semua himpunan bagian.', topics: ['bitmask-dp', 'meet-in-the-middle'] },
  { n: '80', cost: 'O(n⁴)', means: 'Empat loop bersarang, atau DP dengan tiga keadaan.', topics: ['interval-dp'] },
  { n: '400', cost: 'O(n³)', means: 'Tiga loop bersarang.', topics: ['floyd-warshall', 'interval-dp', 'max-flow'] },
  { n: '7.500', cost: 'O(n²)', means: 'Semua pasangan.', topics: ['knapsack', 'lcs', 'grid-paths'] },
  { n: '70.000', cost: 'O(n √n)', means: 'Bagi menjadi blok sebesar √n.', topics: ['sqrt', 'mo'] },
  { n: '500.000', cost: 'O(n log n)', means: 'Pengurutan atau struktur data.', topics: ['segment-tree', 'dijkstra', 'binary-search', 'convex-hull', 'lca'] },
  { n: '5.000.000', cost: 'O(n)', means: 'Satu kali penelusuran data.', topics: ['monotonic-stack', 'kmp', 'bfs', 'sieve'] },
  { n: '10¹⁸', cost: 'O(log n)', means: 'Tidak menelusuri setiap angka: bagi dua, atau gunakan rumus.', topics: ['binary-search', 'modular', 'matrix-exp'] },
]

const SIGNS = [
  { text: '"Minimalkan nilai maksimum dari …"', topic: 'binary-search-answer', why: 'Pilih satu calon jawaban, lalu periksa apakah cukup.' },
  { text: '"Berapa toko yang harganya paling banyak x?", untuk 100.000 nilai x', topic: 'binary-search', why: 'Urutkan sekali, lalu tiap pertanyaan membuang separuh kemungkinan.' },
  { text: '"Jumlah angka di dalam persegi panjang", 200.000 pertanyaan', topic: 'prefix-sum-2d', why: 'Isinya tidak berubah, jadi bisa disiapkan di awal.' },
  { text: '"Paling banyak ada berapa pelanggan sekaligus?"', topic: 'event-sweep', why: 'Banyaknya hanya berubah saat ada yang datang atau pergi.' },
  { text: '"Koordinat sampai 10⁹", tetapi titiknya hanya 200.000', topic: 'coordinate-compression', why: 'Yang penting urutannya, bukan nilainya.' },
  { text: '"Untuk tiap elemen, yang lebih besar terdekat di kanannya"', topic: 'monotonic-stack', why: 'Elemen yang sudah dikalahkan tidak pernah dibutuhkan lagi.' },
  { text: '"Langkah paling sedikit untuk mengubah A menjadi B"', topic: 'bfs', why: 'Tiap langkah bernilai sama, jadi keadaan adalah simpul.' },
  { text: '"Ada berapa pulau di peta ini?"', topic: 'flood-fill', why: 'Tiap sel yang belum terisi memulai satu wilayah baru.' },
  { text: '"Bagi murid menjadi dua tim, tanpa dua orang yang bermusuhan setim"', topic: 'bipartite', why: 'Satu penempatan menentukan semua orang yang terhubung dengannya.' },
  { text: '"Dari ruangan i selalu pindah ke ruangan f(i). Di mana setelah 10⁹ langkah?"', topic: 'functional-graph', why: 'Satu tujuan per ruangan, jadi perjalanannya pasti berputar.' },
  { text: '"Cetak susunan apa saja yang memenuhi syarat"', topic: 'constructive', why: 'Cari kapan mustahil, lalu resep yang selalu berhasil.' },
  { text: '"Setelah tiap jalan dibangun, berapa kelompok kota yang ada?"', topic: 'dsu', why: 'Hubungan hanya bertambah.' },
  { text: '"Biaya termurah dari kota 1, tiap jalan punya harga"', topic: 'dijkstra', why: 'Bobot berbeda dan tidak negatif.' },
  { text: '"Pasangkan sebanyak mungkin pekerja dengan tugas"', topic: 'bipartite-matching', why: 'Dua kelompok, dan tiap orang hanya mendapat satu.' },
  { text: '"Tiap pekerja punya harga berbeda untuk tiap tugas. Bagi semua tugas semurah mungkin"', topic: 'hungarian', why: 'Pasangannya harus penuh, dan yang dicari total termurah.' },
  { text: '"Tiap orang punya dua permintaan, penuhi paling sedikit satu"', topic: 'two-sat', why: 'Tiap syarat berisi dua pilihan ya atau tidak.' },
  { text: '"Lewati setiap jalan tepat sekali"', topic: 'euler-path', why: 'Yang dihabiskan sisi, bukan simpul. Cukup periksa derajatnya.' },
  { text: '"Jalan mana yang jika ditutup membuat kota terpisah?"', topic: 'bridges', why: 'Satu DFS cukup untuk memeriksa semua jalan.' },
  { text: '"Pilih beberapa barang, total berat paling banyak 10⁵"', topic: 'knapsack', why: 'Batas totalnya kecil, jadi bisa menjadi indeks tabel.' },
  { text: '"Ubah satu elemen, lalu tanya jumlah rentang, 200.000 kali"', topic: 'segment-tree', why: 'Prefix sum terlalu lambat saat isinya berubah.' },
  { text: '"Jarak dua simpul di tree, 200.000 pertanyaan"', topic: 'lca', why: 'Jalurnya selalu lewat leluhur bersama terdekat.' },
  { text: '"Untuk semua bilangan sampai 10⁶, hitung banyak pembaginya"', topic: 'sieve', why: 'Lebih murah mencoret kelipatan daripada membagi.' },
  { text: '"Berapa kali kata ini muncul di teks sepanjang 10⁶?"', topic: 'kmp', why: 'Satu pola, dan teksnya hanya boleh dibaca sekali.' },
  { text: '"Ada 1.000 kata terlarang. Mana saja yang muncul di teks ini?"', topic: 'aho-corasick', why: 'Banyak pola, tetapi teksnya tetap cukup dibaca sekali.' },
  { text: '"Berapa kata di kamus yang diawali huruf-huruf ini?"', topic: 'trie', why: 'Awalan yang sama cukup disimpan sekali.' },
  { text: '"Ada berapa potongan berbeda dari string sepanjang 10⁵?"', topic: 'suffix-array', why: 'Akhiran yang terurut menaruh potongan kembar bersebelahan.' },
  { text: '"Pilih beberapa angka supaya XOR-nya sebesar mungkin"', topic: 'xor-basis', why: 'Boleh memilih bebas, jadi paling banyak 60 angka yang penting.' },
  { text: '"Dua pemain bergantian, dan keduanya bermain sempurna"', topic: 'game-theory', why: 'Posisi kalah adalah yang semua langkahnya menuju posisi menang.' },
  { text: '"Angka terkecil ke-k di antara posisi l dan r", 200.000 pertanyaan', topic: 'wavelet', why: 'Mengurutkan ulang tiap rentang terlalu mahal. Putuskan jawabannya bit demi bit.' },
  { text: '"Potong bagian tengah teks, lalu tempel di belakang, 200.000 kali"', topic: 'treap', why: 'Menggeser array terlalu mahal. Simpan urutannya sebagai tree.' },
  { text: '"Kabel dipasang dan dicabut. Ada berapa jaringan terpisah setelah tiap perubahan?"', topic: 'offline-connectivity', why: 'Semua perubahan boleh dibaca dulu, jadi mencabut bisa diganti dengan membatalkan.' },
  { text: '"Pilih tepat k", dan tanpa syarat itu soalnya mudah', topic: 'aliens', why: 'Ganti syaratnya dengan pajak, lalu cari pajak yang pas.' },
  { text: '"Untuk tiap total, ada berapa pasangan yang menghasilkan jumlah itu?"', topic: 'fft', why: 'Banyaknya pasangan i + j = k adalah koefisien hasil kali dua polinom.' },
  { text: '"Faktorkan bilangan sampai 10¹⁸"', topic: 'pollard', why: 'Mencoba pembagi sampai √n berarti satu miliar langkah.' },
  { text: '"Ada berapa pasangan yang FPB-nya tepat 1?"', topic: 'mobius', why: 'Banyaknya kelipatan mudah dihitung, lalu digabung dengan tanda yang tepat.' },
  { text: '"Pagar terpendek yang mengelilingi semua pohon"', topic: 'convex-hull', why: 'Bentuk cembung terkecil yang memuat semua titik.' },
]

export function Recognize() {
  usePageReady('Strategi | Balon')
  return (
    <div className="page">
      <h1 tabIndex={-1}>Menentukan teknik penyelesaian</h1>

      <section>
        <h2>Berdasarkan batasan n</h2>
        <table className="list limits">
          <thead>
            <tr>
              <th>Batas n</th>
              <th>Kompleksitas</th>
              <th>Pendekatan</th>
              <th>Topik terkait</th>
            </tr>
          </thead>
          <tbody>
            {LIMITS.map((l) => (
              <tr key={l.n}>
                <td>
                  <code>{l.n}</code>
                </td>
                <td>
                  <code>{l.cost}</code>
                </td>
                <td>{l.means}</td>
                <td>
                  {l.topics.map((t, i) => (
                    <span key={t}>
                      {i > 0 && ', '}
                      {built.has(t) ? <a href={`#/t/${t}`}>{entry(t)!.title}</a> : entry(t)!.title}
                    </span>
                  ))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="soft">
          Nilai ini merupakan patokan, bukan aturan. Soal mudah sering memiliki n kecil meskipun solusinya O(n). Acuan: <Out href={GUIDE}>USACO Guide</Out> dan{' '}
          <Out href={BOOK}>Competitive Programmer&apos;s Handbook, bab 2</Out>, dengan nilai yang sedikit berbeda.
        </p>
      </section>

      <section>
        <h2>Berdasarkan kalimat soal</h2>
        <p>Tentukan teknik yang sesuai, lalu buka setiap kalimat untuk memeriksanya.</p>
        <div className="signs">
          {SIGNS.map((s) => (
            <details key={s.topic}>
              <summary>{s.text}</summary>
              <p>
                <a href={`#/t/${s.topic}`}>{entry(s.topic)!.title}</a>. {s.why}
              </p>
            </details>
          ))}
        </div>
      </section>
    </div>
  )
}
