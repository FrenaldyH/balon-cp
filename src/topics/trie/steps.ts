/** Trie: words that start alike share a path from the root. */
import { ask } from '../../engine/run.ts'
import type { Step } from '../../engine/types.ts'

interface Node {
  parent: number | null
  letter: string
  pass: number
  ends: number
  next: Map<string, number>
}

/** Returns how many words start with `prefix`. */
export function* trie(words: string[], prefix: string): Generator<Step, number> {
  const nodes: Node[] = []
  const add = (parent: number | null, letter: string) => nodes.push({ parent, letter, pass: 0, ends: 0, next: new Map() }) - 1
  add(null, '•')
  /** One leaf for every word that is not the start of another one, so the drawing keeps its width. */
  const leaves = new Set(words.filter((w) => !words.some((x) => x !== w && x.startsWith(w)))).size
  const slots = Math.max(prefix.length, ...words.map((w) => w.length))

  /** Letters of `now` before position `at` are done. `path` lists the nodes that were walked. */
  const show = (line: string, note: string, now: string, at: number, path: number[]): Step => ({
    line,
    note,
    panels: [
      { kind: 'array', label: 'Kata sekarang', slots, cells: Array.from(now, (c, k) => ({ id: k, text: c, tone: k === at ? 'active' : k < at ? 'candidate' : undefined })) },
      {
        kind: 'tree',
        label: 'Angka = banyak kata yang lewat. Biru = ada kata yang selesai di sini',
        slots: leaves,
        nodes: nodes.map((v, id) => ({ id, parent: v.parent, text: v.letter, sub: String(v.pass), tone: id === path[path.length - 1] ? 'active' : path.includes(id) ? 'candidate' : v.ends ? 'done' : undefined })),
      },
    ],
  })

  yield show('root', 'Akar mewakili kata kosong. Tiap kata adalah jalan turun, satu huruf per langkah.', '', -1, [])
  for (const [i, w] of words.entries()) {
    let v = 0
    const path = [0]
    nodes[0].pass++
    /** Letters of w that already have a path. */
    let old = w.length
    while (old && !words.slice(0, i).some((x) => x.startsWith(w.slice(0, old)))) old--
    yield {
      ...show('root', `Masukkan "${w}", mulai dari akar.`, w, -1, path),
      ask: ask(`Berapa simpul baru yang dibutuhkan untuk "${w}"?`, w.length - old, [w.length, 0, old, w.length - old + 1], old ? `"${w.slice(0, old)}" sudah ada di trie, jadi hanya ${w.length - old} huruf sisanya yang butuh simpul baru.` : `Belum ada kata yang mulai dengan "${w[0]}", jadi semua hurufnya butuh simpul baru.`),
    }
    for (let k = 0; k < w.length; k++) {
      const known = nodes[v].next.get(w[k])
      const u = known ?? add(v, w[k])
      nodes[v].next.set(w[k], u)
      nodes[u].pass++
      v = u
      path.push(u)
      const stop = k === w.length - 1
      if (stop) nodes[u].ends++
      yield show(known === undefined ? 'new' : 'go', `Huruf "${w[k]}": ${known === undefined ? 'belum ada jalannya, buat simpul baru' : 'jalannya sudah ada, tinggal lewat'}.${stop ? ` "${w}" selesai di sini.` : ''}`, w, k, path)
    }
    yield show('stop', `"${w}" sudah tersimpan.`, '', -1, [])
  }

  let v = 0
  const path = [0]
  for (let k = 0; k < prefix.length; k++) {
    const u = nodes[v].next.get(prefix[k])
    if (u === undefined) {
      yield show('none', `Tidak ada jalan untuk "${prefix[k]}". Tidak satu pun kata yang diawali "${prefix}".`, prefix, k, path)
      return 0
    }
    v = u
    path.push(u)
    yield show('walk', `Cari awalan "${prefix}": ikuti huruf "${prefix[k]}".`, prefix, k, path)
  }
  yield show('end', `Jalan "${prefix}" berakhir di simpul berangka ${nodes[v].pass}. Itu banyak kata yang diawali "${prefix}".`, prefix, prefix.length, path)
  return nodes[v].pass
}
