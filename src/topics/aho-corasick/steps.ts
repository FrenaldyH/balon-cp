/** Aho-Corasick: a trie of all patterns, plus a link from every node to its longest suffix in the trie. */
import { ask } from '../../engine/run.ts'
import type { Step } from '../../engine/types.ts'

/** Returns how many times the patterns occur in t, all together. The patterns must be different. */
export function* ahoCorasick(patterns: string[], t: string): Generator<Step, number> {
  /** Every node is named by its prefix. The set keeps the order in which the trie would create them. */
  const names = [...new Set(['', ...patterns.flatMap((p) => Array.from(p, (_, k) => p.slice(0, k + 1)))])]
  const id = new Map(names.map((name, i) => [name, i]))
  const leaves = names.filter((a) => !names.some((b) => b.length === a.length + 1 && b.startsWith(a))).length
  /** Longest suffix of w that is a node. With `proper`, w itself does not count. */
  const suffix = (w: string, proper: boolean) => Array.from({ length: w.length + 1 }, (_, k) => w.slice(k)).find((x, k) => id.has(x) && !(proper && k === 0 && w))!
  const say = (w: string) => (w ? `"${w}"` : 'akar')
  const link = new Map<string, string>()
  let total = 0

  /** `now` is the current node, `to` the node its link points to, `read` how many letters of t were read. */
  const show = (line: string, note: string, { now, to, read = 0, hits = [] }: { now?: string; to?: string; read?: number; hits?: string[] } = {}): Step => ({
    line,
    note,
    panels: [
      { kind: 'array', label: `Teks. Ditemukan: ${total}`, cells: Array.from(t, (c, k) => ({ id: k, text: c, tone: k === read - 1 ? 'active' : k < read ? 'candidate' : undefined })) },
      {
        kind: 'tree',
        label: 'Di bawah simpul: tujuan link (garis putus). Biru = akhir pola',
        slots: leaves,
        nodes: names.map((w, i) => ({
          id: i,
          parent: w ? id.get(w.slice(0, -1))! : null,
          text: w ? w[w.length - 1] : '•',
          sub: link.has(w) ? `→${link.get(w) || '•'}` : ' ',
          tone: w === now ? 'active' : hits.includes(w) || w === to ? 'candidate' : patterns.includes(w) ? 'done' : undefined,
        })),
        jumps: now !== undefined && to !== undefined ? [{ from: id.get(now)!, to: id.get(to)!, text: '' }] : [],
      },
    ],
  })

  yield show('add', `Semua pola masuk ke satu trie. Sekarang tiap simpul butuh jawaban: kalau gagal di sini, lanjut dari mana?`)
  const order = names.filter(Boolean).sort((a, b) => a.length - b.length || id.get(a)! - id.get(b)!)
  for (const w of order.filter((x) => x.length === 1)) link.set(w, '')
  yield show('first', 'Simpul satu huruf: kalau hurufnya dibuang, tidak ada yang tersisa. Link-nya ke akar.')
  for (const w of order.filter((x) => x.length > 1)) {
    const to = suffix(w, true)
    const others = Array.from({ length: w.length - 1 }, (_, k) => w.slice(k + 1))
    yield {
      ...show('look', `Simpul "${w}". Buang huruf dari depan sampai sisanya ada di trie.`, { now: w }),
      ask: ask(`Ke mana link dari "${w}"?`, to || 'akar', [...others, 'akar', ...names.filter((x) => x && x !== w)], to ? `"${to}" adalah akhiran terpanjang dari "${w}" yang ada di trie.` : `Tidak ada akhiran "${w}" yang menjadi simpul, jadi kembali ke akar.`),
    }
    link.set(w, to)
    yield show('link', `Link dari "${w}" menuju ${say(to)}.`, { now: w, to })
  }

  yield show('begin', 'Sekarang baca teks satu kali, mulai dari akar.', { now: '' })
  let v = ''
  for (let i = 0; i < t.length; i++) {
    const before = v
    v = suffix(before + t[i], false)
    const hits: string[] = []
    for (let x = v; x; x = link.get(x)!) if (patterns.includes(x)) hits.push(x)
    total += hits.length
    const moved = v === before + t[i] ? `turun ke "${v}"` : !before ? 'tidak ada pola yang diawali huruf ini, tetap di akar' : `dari ${say(before)} tidak ada jalan, link membawa ke ${say(v)}`
    yield show('walk', `Baca "${t[i]}": ${moved}. ${hits.length ? `Berakhir di sini: ${hits.map(say).join(', ')}.` : 'Belum ada pola yang selesai.'}`, { now: v, read: i + 1, hits })
  }
  yield show('end', `Teks habis. Semua pola muncul ${total} kali.`, { read: t.length })
  return total
}
