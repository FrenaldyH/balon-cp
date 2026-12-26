/** Disjoint set union: a forest whose roots name the sets. */
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

/** Elements are numbered from 1 on screen and in the input. Returns the number of components. */
export function* unionFind(n: number, pairs: [number, number][]): Generator<Step, number> {
  const parent = Array.from({ length: n + 1 }, (_, i) => i)
  const size = Array.from({ length: n + 1 }, () => 1)
  let components = n
  const ids = Array.from({ length: n }, (_, i) => i + 1)

  /** Path from v up to its root, both included. */
  const climb = (v: number) => {
    const path = [v]
    while (parent[v] !== v) path.push((v = parent[v]))
    return path
  }

  const show = (line: string, note: string, tones: [Tone, number[]][] = []): Step => {
    const tone = (v: number) => tones.find(([, list]) => list.includes(v))?.[0]
    return {
      line,
      note,
      panels: [
        {
          kind: 'tree',
          label: `Tiap pohon = satu himpunan, angka kecil di bawah akar = ukurannya. Sekarang ${components} himpunan`,
          slots: n,
          nodes: ids.map((v) => ({
            id: v,
            text: v,
            parent: parent[v] === v ? null : parent[v],
            tone: tone(v),
            sub: parent[v] === v ? String(size[v]) : undefined,
          })),
        },
        {
          kind: 'array',
          label: 'parent',
          cells: ids.map((v) => ({ id: v, text: parent[v], tone: tone(v), sub: v })),
        },
      ],
    }
  }

  /** Points every node on the path straight at the root. */
  function* compress(path: number[]) {
    const root = path[path.length - 1]
    const far = path.filter((v) => v !== root && parent[v] !== root)
    if (!far.length) return
    for (const v of far) parent[v] = root
    yield show('compress', `Kompresi: ${far.join(', ')} langsung menunjuk ke ${root}, jadi pencarian berikutnya lebih pendek.`, [
      ['candidate', far],
      ['done', [root]],
    ])
  }

  yield show('init', 'Awalnya tiap elemen sendirian: ia menjadi akar bagi dirinya sendiri.')
  for (const [a, b] of pairs) {
    const [pa, pb] = [climb(a), climb(b)]
    let [ra, rb] = [pa[pa.length - 1], pb[pb.length - 1]]
    const winner = size[ra] >= size[rb] ? ra : rb
    yield {
      ...show('find', `Gabungkan ${a} dan ${b}: naik ke akar masing-masing, yaitu ${ra} dan ${rb}.`, [
        ['done', [ra, rb]],
        ['active', [...pa, ...pb]],
      ]),
      ask: ask(
        `${a} berada di pohon berakar ${ra} (ukuran ${size[ra]}), ${b} di pohon berakar ${rb} (ukuran ${size[rb]}). Apa yang terjadi?`,
        ra === rb ? 'Tidak ada yang berubah' : `${winner} menjadi akar bersama`,
        ra === rb
          ? [`${a} menunjuk ke ${b}`, 'Ukuran bertambah']
          : [`${winner === ra ? rb : ra} menjadi akar bersama`, 'Tidak ada yang berubah'],
        ra === rb
          ? 'Akarnya sama, artinya keduanya sudah satu himpunan. Dalam graf, sisi ini akan membentuk siklus.'
          : size[ra] === size[rb]
            ? `Ukurannya sama, jadi boleh yang mana saja. Kode ini memilih akar dari elemen pertama, ${ra}.`
            : 'Pohon kecil ditempel ke pohon besar, supaya tinggi pohon tumbuh lambat.',
      ),
    }
    yield* compress(pa)
    yield* compress(pb)
    if (ra === rb) {
      yield show('same', `Akarnya sama (${ra}): ${a} dan ${b} sudah satu himpunan, tidak ada yang berubah.`, [['done', [ra]]])
      continue
    }
    if (size[ra] < size[rb]) [ra, rb] = [rb, ra]
    parent[rb] = ra
    size[ra] += size[rb]
    components--
    yield show('link', `Akar ${rb} menunjuk ke ${ra}. Ukuran ${ra} menjadi ${size[ra]}, tersisa ${components} himpunan.`, [
      ['active', [rb]],
      ['done', [ra]],
    ])
  }
  yield show('root', `Selesai: ${components} himpunan. Dua elemen sehimpunan jika akarnya sama.`, [
    ['done', ids.filter((v) => parent[v] === v)],
  ])
  return components
}
