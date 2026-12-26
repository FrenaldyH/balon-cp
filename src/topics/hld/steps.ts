/** Heavy-light decomposition: cuts a tree into chains, so a path becomes a few ranges of one array. */
import { ask } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

/** `parents[i]` is the parent of node i + 2, `w[i]` the value of node i + 1. Returns the sum on the path from a to b. */
export function* pathSum(parents: number[], w: number[], a: number, b: number): Generator<Step, number> {
  const n = w.length
  const ids = w.map((_, i) => i + 1)
  const up = (v: number) => (v === 1 ? 0 : parents[v - 2])
  const kids = (u: number) => ids.filter((v) => up(v) === u)
  const size = [0, ...ids.map(() => 1)]
  for (let v = n; v > 1; v--) size[up(v)] += size[v]
  const depth = [0]
  for (const v of ids) depth[v] = depth[up(v)] + 1
  // The largest child, and the one with the smaller number when two are equal.
  const heavy = [0, ...ids.map((u) => kids(u).reduce((best, v) => (!best || size[v] > size[best] ? v : best), 0))]
  const row: number[] = []
  const head: number[] = []
  const taken: number[] = []
  let label = 'Di bawah simpul: ukuran subtree-nya'
  let subs = size

  const show = (line: string, note: string, now: number[] = [], hint: number[] = []): Step => {
    const tone = (v: number): Tone | undefined => (now.includes(v) ? 'active' : taken.includes(v) ? 'done' : hint.includes(v) ? 'candidate' : undefined)
    return {
      line,
      note,
      panels: [
        { kind: 'tree', label, nodes: ids.map((v) => ({ id: v, parent: up(v) || null, text: v, sub: String(subs[v]), tone: tone(v) })) },
        { kind: 'array', label: 'Nilai, rantai demi rantai. Di bawahnya: nomor simpul', slots: n, cells: row.map((v) => ({ id: v, text: w[v - 1], sub: v, tone: tone(v) })) },
        { kind: 'array', label: 'Kepala rantai dari tiap simpul itu', slots: n, cells: row.map((v) => ({ id: v, text: head[v], tone: tone(v) })) },
      ],
    }
  }

  yield show('size', 'Hitung ukuran tiap subtree. Tiap simpul akan memilih satu anak berat: anak dengan subtree terbesar.')
  for (const u of ids) {
    const below = kids(u)
    if (below.length < 2) continue
    yield {
      ...show('heavy', `Anak dari ${u}: ${below.join(', ')}.`, [u], below),
      ask: ask(
        `Ukuran subtree anak ${u}: ${below.map((v) => `${v} berukuran ${size[v]}`).join(', ')}. Yang mana anak beratnya?`,
        heavy[u],
        below,
        `Subtree ${heavy[u]} ${below.some((v) => v !== heavy[u] && size[v] === size[heavy[u]]) ? 'termasuk yang terbesar. Kalau seri, di sini dipilih nomor yang lebih kecil' : 'paling besar'}. Pindah ke anak lain berarti ukurannya turun menjadi paling banyak setengahnya.`,
      ),
    }
    yield show('heavy', `Anak berat ${u} adalah ${heavy[u]}. Rantai dari ${u} diteruskan ke sana.`, [u, heavy[u]])
  }
  for (const v of ids) {
    if (v === heavy[up(v)]) continue
    const chain: number[] = []
    for (let u = v; u; u = heavy[u]) {
      head[u] = v
      row.push(u)
      chain.push(u)
    }
    yield show('chain', `Rantai yang berkepala ${v}: ${chain.join(' → ')}. Simpan berurutan di array.`, chain)
  }

  label = `Di bawah simpul: nilainya. Jalur dari ${a} ke ${b}`
  subs = [0, ...w]
  let [u, v] = [a, b]
  let sum = 0
  const piece = (from: number, to: number) => row.slice(row.indexOf(from), row.indexOf(to) + 1)
  while (head[u] !== head[v]) {
    const first = depth[head[u]] >= depth[head[v]]
    yield {
      ...show('choose', `${u} ada di rantai berkepala ${head[u]}, ${v} di rantai berkepala ${head[v]}. Rantainya berbeda, jadi salah satu harus naik.`, [], [u, v]),
      ask: ask(
        `Kepala rantai: ${head[u]} (kedalaman ${depth[head[u]]}) untuk ${u}, dan ${head[v]} (kedalaman ${depth[head[v]]}) untuk ${v}. Siapa yang naik?`,
        first ? u : v,
        depth[head[u]] === depth[head[v]] ? [] : [first ? v : u],
        'Yang kepala rantainya lebih dalam. Kalau yang satunya naik, ia bisa melewati titik temu.',
      ),
    }
    if (!first) [u, v] = [v, u]
    const part = piece(head[u], u)
    const add = part.reduce((s, x) => s + w[x - 1], 0)
    sum += add
    yield show('climb', `Ambil rantai dari ${head[u]} sampai ${u} sekaligus: +${add}. Lalu pindah ke induk ${head[u]}, yaitu ${up(head[u])}.`, part)
    taken.push(...part)
    u = up(head[u])
  }
  if (depth[u] > depth[v]) [u, v] = [v, u]
  const part = piece(u, v)
  sum += part.reduce((s, x) => s + w[x - 1], 0)
  yield show('last', `${u === v ? `Keduanya bertemu di ${u}` : `${u} dan ${v} sudah serantai`}: ambil bagian terakhir. Jumlah jalurnya ${sum}.`, part)
  taken.push(...part)
  yield show('last', `Jalur ini terdiri dari ${taken.length} simpul, dan jumlahnya ${sum}.`)
  return sum
}
