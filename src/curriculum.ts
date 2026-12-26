/**
 * Curriculum: every planned topic, its chapter, its prerequisites, and its level.
 *
 * The level follows a rule, not a feeling: the USACO Guide division of the matching module, but
 * never lower than the level of a prerequisite. Topics without a module take the highest level
 * among their prerequisites.
 * A topic is "built" when src/topics/<id>/index.ts exists.
 */
export const LEVELS = ['Dasar', 'Menengah', 'Mahir', 'Lanjut'] as const
/** Colour of each level: the Codeforces rank colours, which already read as easy to hard. */
export const LEVEL_RANKS = ['green', 'blue', 'violet', 'red'] as const
/** Practice levels, numbered from 1 in problems.json. They are relative to the topic. */
export const PRACTICE_LEVELS = ['Pengenalan', 'Variasi', 'Gabungan', 'Sulit', 'ICPC Regional', 'ICPC World Finals'] as const
export type Level = 0 | 1 | 2 | 3

/** USACO Guide division to level. */
const DIVISION = { bronze: 0, silver: 0, gold: 1, plat: 2, adv: 3 } as const

export interface Entry {
  id: string
  title: string
  /** Other names people search for. */
  alias: string
  chapter: string
  usaco?: keyof typeof DIVISION
  needs: string[]
}

type Row = [id: string, title: string, alias: string, usaco: keyof typeof DIVISION | '', needs?: string]

const CHAPTERS: Record<string, Row[]> = {
  Dasar: [
    ['complexity', 'Kompleksitas waktu', 'big o time complexity', 'bronze'],
    ['simulation', 'Simulasi', 'simulation implementasi', 'bronze'],
    ['complete-search', 'Complete search', 'brute force coba semua', 'bronze', 'complexity'],
    ['recursion', 'Rekursi dan backtracking', 'recursion rekursif', 'bronze', 'complete-search'],
    ['sorting', 'Sorting', 'pengurutan sort comparator', 'bronze', 'complexity'],
    ['greedy', 'Greedy', 'serakah exchange argument', 'bronze', 'sorting'],
    ['set-map', 'Set dan map', 'himpunan hash unordered', 'bronze', 'complexity'],
    ['bitwise', 'Operasi bit', 'bitwise bitmask xor and or', 'silver', 'complexity'],
    ['priority-queue', 'Priority queue', 'heap antrean prioritas', 'silver', 'set-map'],
    ['divide-conquer', 'Divide and conquer', 'bagi dan taklukkan merge sort', '', 'recursion sorting'],
    ['constructive', 'Soal konstruktif', 'constructive', '', 'greedy'],
    ['interactive', 'Soal interaktif', 'interactive', 'adv', 'binary-search'],
  ],
  'Array dan pencarian': [
    ['prefix-sum', 'Prefix sum', 'jumlah awalan', 'silver', 'complexity'],
    ['prefix-sum-2d', 'Prefix sum 2D', 'jumlah awalan matriks', 'silver', 'prefix-sum'],
    ['difference-array', 'Difference array', 'array selisih', 'silver', 'prefix-sum'],
    ['two-pointers', 'Two pointers', 'dua penunjuk', 'silver', 'sorting'],
    ['sliding-window', 'Sliding window', 'jendela geser monotonic queue deque', 'gold', 'two-pointers'],
    ['monotonic-stack', 'Monotonic stack', 'tumpukan monoton nearest smaller next greater histogram', 'gold', 'complexity'],
    ['binary-search', 'Binary search', 'pencarian biner lower bound upper bound', 'silver', 'sorting'],
    ['binary-search-answer', 'Binary search jawaban', 'binary search on the answer parametric', 'silver', 'binary-search'],
    ['ternary-search', 'Ternary search', 'pencarian terner unimodal', 'gold', 'binary-search'],
    ['coordinate-compression', 'Kompresi koordinat', 'coordinate compression', 'silver', 'sorting binary-search'],
    ['meet-in-the-middle', 'Meet in the middle', 'bagi dua subset', 'gold', 'complete-search binary-search'],
    ['event-sweep', 'Sweep kejadian', 'event sweep line interval', '', 'sorting set-map'],
  ],
  'Graf dasar': [
    ['graph-basics', 'Representasi graf', 'adjacency list matrix', 'bronze', 'complexity'],
    ['bfs', 'BFS', 'breadth first search shortest path lintasan terpendek tanpa bobot labirin', 'gold', 'graph-basics'],
    ['dfs', 'DFS', 'depth first search', 'silver', 'graph-basics recursion'],
    ['flood-fill', 'Flood fill', 'komponen grid', 'silver', 'dfs'],
    ['bipartite', 'Graf bipartit', 'bipartite two coloring dua warna', 'silver', 'dfs'],
    ['toposort', 'Topological sort', 'urutan topologis dag kahn', 'gold', 'bfs dfs'],
    ['functional-graph', 'Functional graph', 'graf fungsi successor cycle', 'silver', 'dfs'],
    ['dsu', 'Disjoint set union', 'dsu union find himpunan lepas komponen', 'gold', 'graph-basics'],
    ['mst', 'Minimum spanning tree', 'kruskal prim pohon rentang', 'gold', 'dsu sorting'],
    ['zero-one-bfs', '0-1 BFS', 'deque bfs', 'gold', 'bfs'],
  ],
  'Graf lanjut': [
    ['dijkstra', 'Dijkstra', 'shortest path lintasan terpendek berbobot', 'gold', 'bfs priority-queue'],
    ['bellman-ford', 'Bellman-Ford', 'negative cycle siklus negatif spfa', 'adv', 'dijkstra'],
    ['floyd-warshall', 'Floyd-Warshall', 'all pairs shortest path', 'gold', 'graph-basics'],
    ['scc', 'Strongly connected components', 'tarjan kosaraju', 'adv', 'toposort'],
    ['two-sat', '2-SAT', 'satisfiability', 'adv', 'scc'],
    ['bridges', 'Bridge dan articulation point', 'jembatan low link', 'adv', 'dfs'],
    ['euler-path', 'Euler path', 'hierholzer sirkuit', 'adv', 'dfs'],
    ['max-flow', 'Maximum flow', 'aliran maksimum dinic ford fulkerson edmonds karp', 'adv', 'bfs dfs'],
    ['min-cut', 'Minimum cut', 'potongan minimum', 'adv', 'max-flow'],
    ['bipartite-matching', 'Bipartite matching', 'kuhn hopcroft karp pasangan', 'adv', 'bipartite max-flow'],
    ['min-cost-flow', 'Min-cost flow', 'aliran biaya minimum', 'adv', 'max-flow bellman-ford'],
    ['block-cut-tree', 'Block-cut tree', 'biconnected', 'adv', 'bridges'],
    ['flow-lower-bound', 'Flow dengan batas bawah', 'flow with demands', 'adv', 'max-flow'],
    ['hungarian', 'Hungarian', 'assignment penugasan', '', 'bipartite-matching'],
  ],
  'Dynamic programming': [
    ['dp-intro', 'Pengantar DP', 'dynamic programming memoization', 'gold', 'recursion'],
    ['knapsack', 'Knapsack', 'ransel subset sum coin', 'gold', 'dp-intro'],
    ['grid-paths', 'DP di grid', 'paths on grids', 'gold', 'dp-intro'],
    ['lis', 'Longest increasing subsequence', 'lis barisan naik', 'gold', 'dp-intro binary-search'],
    ['lcs', 'LCS dan edit distance', 'longest common subsequence', '', 'dp-intro'],
    ['interval-dp', 'Interval DP', 'dp rentang range', 'gold', 'dp-intro'],
    ['bitmask-dp', 'Bitmask DP', 'tsp subset', 'gold', 'dp-intro bitwise'],
    ['digit-dp', 'Digit DP', 'dp angka', 'gold', 'dp-intro'],
    ['sos-dp', 'SOS DP', 'sum over subsets', 'plat', 'bitmask-dp'],
    ['broken-profile', 'Broken profile DP', 'domino tiling', 'adv', 'bitmask-dp'],
    ['dc-dp', 'D&C dan Knuth', 'divide conquer optimization', 'plat', 'interval-dp divide-conquer'],
    ['cht', 'Convex hull trick', 'li chao line container', 'plat', 'dp-intro convex-hull'],
    ['aliens', 'Lagrange (Aliens trick)', 'wqs binary search', 'adv', 'cht binary-search-answer'],
    ['slope-trick', 'Slope trick', 'fungsi konveks', 'adv', 'dp-intro priority-queue'],
  ],
  'Range query': [
    ['fenwick', 'Fenwick tree', 'binary indexed tree bit', 'gold', 'prefix-sum bitwise'],
    ['segment-tree', 'Segment tree', 'pohon segmen range query', 'gold', 'prefix-sum recursion'],
    ['lazy-segtree', 'Lazy propagation', 'range update', 'plat', 'segment-tree'],
    ['sparse-table', 'Sparse table', 'rmq range minimum', 'gold', 'prefix-sum'],
    ['sqrt', 'Sqrt decomposition', 'akar blok', 'plat', 'prefix-sum'],
    ['mo', "Mo's algorithm", 'mo query offline', 'plat', 'sqrt two-pointers'],
    ['merge-sort-tree', 'Merge sort tree', 'segment tree of vectors', '', 'segment-tree binary-search'],
    ['dynamic-segtree', 'Dynamic segment tree', 'sparse implicit', 'plat', 'segment-tree'],
    ['persistent-segtree', 'Persistent segment tree', 'versi lama', 'adv', 'dynamic-segtree'],
    ['treap', 'Treap', 'balanced bst implicit', 'adv', 'segment-tree randomization'],
    ['segtree-beats', 'Segment tree beats', 'chmin chmax', 'adv', 'lazy-segtree'],
    ['offline-connectivity', 'Offline dynamic connectivity', 'rollback dsu', 'adv', 'dsu segment-tree'],
    ['offline-sweep', 'Query offline dengan sweep', 'range sweep', 'plat', 'fenwick sorting'],
    ['range-2d', 'Range query 2D', 'bit 2d', 'plat', 'fenwick prefix-sum-2d'],
    ['cdq', 'CDQ divide and conquer', '3d partial order', '', 'offline-sweep divide-conquer'],
    ['wavelet', 'Wavelet tree', 'kth number', 'adv', 'merge-sort-tree'],
    ['bitset', 'Bitset', 'percepatan 64', 'plat', 'bitwise knapsack'],
  ],
  Tree: [
    ['tree-diameter', 'Diameter tree', 'jarak terjauh', 'gold', 'dfs'],
    ['tree-dp', 'DP di tree', 'dp on trees', 'gold', 'dfs dp-intro'],
    ['rerooting', 'Rerooting', 'all roots', 'gold', 'tree-dp'],
    ['euler-tour', 'Euler tour', 'subtree flatten', 'gold', 'dfs fenwick'],
    ['lca', 'LCA binary lifting', 'lowest common ancestor leluhur bersama', 'plat', 'dfs bitwise'],
    ['small-to-large', 'Small-to-large', 'merging dsu on tree', 'plat', 'set-map dfs'],
    ['hld', 'Heavy-light decomposition', 'hld path query', 'plat', 'segment-tree euler-tour lca'],
    ['centroid', 'Centroid decomposition', 'titik berat', 'plat', 'tree-diameter'],
    ['virtual-tree', 'Virtual tree', 'auxiliary tree', 'plat', 'lca euler-tour'],
    ['kruskal-tree', 'Kruskal reconstruction tree', 'krt', 'plat', 'mst lca'],
    ['prufer', 'Prüfer dan Kirchhoff', 'cayley matrix tree theorem', '', 'dfs gauss'],
    ['link-cut', 'Link-cut tree', 'dynamic tree splay', 'adv', 'treap hld'],
  ],
  Matematika: [
    ['euclid', 'Algoritma Euclid', 'gcd fpb extended', 'gold', 'recursion'],
    ['sieve', 'Sieve of Eratosthenes', 'saringan bilangan prima prime', 'gold', 'complexity'],
    ['factorization', 'Faktorisasi prima', 'faktor pembagi divisor spf', 'gold', 'sieve'],
    ['modular', 'Modular dan fast power', 'modpow pangkat cepat', 'gold', 'bitwise'],
    ['mod-inverse', 'Invers modular', 'modular inverse fermat', 'gold', 'modular euclid'],
    ['combinatorics', 'Kombinatorika', 'binomial ncr', 'gold', 'mod-inverse'],
    ['inclusion-exclusion', 'Inklusi-eksklusi', 'pie', 'plat', 'combinatorics bitwise'],
    ['crt', 'Chinese remainder theorem', 'crt', '', 'mod-inverse'],
    ['totient', 'Euler totient', 'phi', 'adv', 'factorization'],
    ['matrix-exp', 'Matrix exponentiation', 'fibonacci matriks', 'plat', 'modular dp-intro'],
    ['gauss', 'Eliminasi Gauss', 'sistem persamaan linear', '', 'mod-inverse'],
    ['xor-basis', 'XOR basis', 'linear basis', 'adv', 'bitwise gauss'],
    ['probability', 'Probabilitas dan ekspektasi', 'expected value peluang', '', 'combinatorics dp-intro'],
    ['game-theory', 'Teori permainan', 'nim grundy sprague', 'adv', 'bitwise dp-intro'],
    ['pollard', 'Miller-Rabin dan Pollard rho', 'uji prima besar', '', 'modular randomization'],
    ['fft', 'FFT dan NTT', 'perkalian polinom convolution', 'adv', 'modular divide-conquer'],
    ['catalan', 'Stars and bars, Catalan', 'bintang batang', 'adv', 'combinatorics'],
    ['mobius', 'Möbius', 'dirichlet', 'adv', 'factorization inclusion-exclusion'],
    ['burnside', 'Burnside', 'polya simetri', '', 'combinatorics euclid'],
    ['discrete-log', 'Discrete logarithm', 'baby step giant step', '', 'modular meet-in-the-middle'],
    ['randomization', 'Randomisasi', 'random hash', 'adv', 'complexity'],
  ],
  String: [
    ['hashing', 'String hashing', 'rolling hash', 'gold', 'modular'],
    ['kmp', 'KMP', 'knuth morris pratt prefix function pencocokan string border', 'adv', 'complexity'],
    ['z-function', 'Z function', 'z algorithm', 'adv', 'complexity'],
    ['manacher', 'Manacher', 'palindrom', 'adv', 'z-function'],
    ['trie', 'Trie', 'prefix tree', 'adv', 'recursion'],
    ['aho-corasick', 'Aho-Corasick', 'banyak pola', 'adv', 'trie kmp bfs'],
    ['suffix-array', 'Suffix array', 'lcp', 'adv', 'sorting hashing'],
    ['suffix-automaton', 'Suffix automaton', 'sam', 'adv', 'trie'],
    ['minimal-rotation', 'Rotasi minimal', 'booth lyndon', 'adv', 'z-function'],
    ['palindromic-tree', 'Palindromic tree', 'eertree', 'adv', 'manacher trie'],
  ],
  Geometri: [
    ['orientation', 'Orientasi', 'cross product arah belok', 'plat', 'complexity'],
    ['segment-intersection', 'Perpotongan segmen', 'garis berpotongan', 'plat', 'orientation'],
    ['polygon-area', 'Luas poligon dan Pick', 'shoelace', 'plat', 'orientation'],
    ['point-in-polygon', 'Titik dalam poligon', 'ray casting', 'plat', 'segment-intersection'],
    ['convex-hull', 'Convex hull', 'selubung konveks andrew graham monotone chain', 'plat', 'orientation sorting'],
    ['sweep-line', 'Sweep line', 'garis sapu', 'plat', 'segment-intersection event-sweep'],
    ['closest-pair', 'Closest pair', 'pasangan terdekat', 'plat', 'sweep-line'],
    ['half-plane', 'Half-plane intersection', 'setengah bidang', '', 'convex-hull segment-intersection'],
    ['calipers', 'Rotating calipers', 'diameter poligon', '', 'convex-hull two-pointers'],
    ['min-circle', 'Lingkaran minimum', 'smallest enclosing circle welzl', '', 'orientation randomization'],
    ['minkowski', 'Minkowski sum', 'jumlah poligon', '', 'convex-hull'],
  ],
}

export const CURRICULUM: Entry[] = Object.entries(CHAPTERS).flatMap(([chapter, rows]) =>
  rows.map(([id, title, alias, usaco, needs]) => ({
    id,
    title,
    alias,
    chapter,
    usaco: usaco || undefined,
    needs: needs ? needs.split(' ') : [],
  })),
)

/** Chapters in reading order. */
export const CHAPTER_NAMES = Object.keys(CHAPTERS)

const byId = new Map(CURRICULUM.map((e) => [e.id, e]))
export const entry = (id: string) => byId.get(id)

/** Level of a topic: its own division or its hardest prerequisite, whichever is higher. */
export function levelOf(id: string): Level {
  const e = byId.get(id)!
  return Math.max(e.usaco ? DIVISION[e.usaco] : 0, ...e.needs.map(levelOf)) as Level
}

/** Topics that list `id` as a prerequisite. */
export const nextOf = (id: string) => CURRICULUM.filter((e) => e.needs.includes(id))
