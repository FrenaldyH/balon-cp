/** Suffix automaton, one letter at a time. */
import { ellipse } from '../../engine/layout.ts'
import { ask, collect } from '../../engine/run.ts'
import type { Step, Tone } from '../../engine/types.ts'

interface State {
  len: number
  /** Undefined while the state is new and has no link yet. */
  link?: number
  next: Map<string, number>
  /** Longest substring in this state. */
  text: string
}

/** Runs the algorithm. `size` states and `leaves` ends of the link tree are drawn in the end, so the drawing keeps its size. */
function* build(s: string, size: number, leaves: number): Generator<Step, State[]> {
  const st: State[] = [{ len: 0, link: -1, next: new Map(), text: '' }]
  const pos = ellipse(Array.from({ length: size }, (_, i) => i))
  let last = 0

  const show = (line: string, note: string, active: number[] = [], hint: number[] = [], done: Tone | undefined = undefined): Step => {
    const tone = (v: number): Tone | undefined => (active.includes(v) ? 'active' : hint.includes(v) ? 'candidate' : v >= st.length ? 'discard' : done)
    return {
      line,
      note,
      panels: [
        {
          kind: 'graph',
          label: 'Automaton. Tiap jalan dari 0 mengeja sebuah potongan',
          directed: true,
          nodes: Array.from({ length: size }, (_, v) => ({ id: v, ...pos.get(v)!, text: v < st.length ? String(v) : '', tone: tone(v) })),
          edges: st.flatMap((v, from) => [...v.next].map(([text, to]) => ({ from, to, text, tone: active.includes(to) && hint.includes(from) ? ('active' as const) : undefined }))),
        },
        {
          kind: 'tree',
          label: 'Pohon link. Di bawah simpul: potongan terpanjangnya',
          slots: leaves,
          nodes: st.flatMap((v, id) => (v.link === undefined ? [] : [{ id, parent: v.link < 0 ? null : v.link, text: id, sub: v.text || 'kosong', tone: tone(id) }])),
        },
      ],
    }
  }

  yield show('begin', 'Keadaan 0 adalah string kosong. Huruf ditambahkan satu per satu di belakang.', [0])
  for (let i = 0; i < s.length; i++) {
    const c = s[i]
    const cur = st.length
    let p = last
    st.push({ len: st[last].len + 1, next: new Map(), text: s.slice(0, i + 1) })
    yield show('new', `Tambah "${c}". Keadaan baru ${cur} menampung "${s.slice(0, i + 1)}", yang belum pernah ada.`, [cur], [last])
    last = cur
    const given: number[] = []
    for (; p !== -1 && !st[p].next.has(c); p = st[p].link!) {
      st[p].next.set(c, cur)
      given.push(p)
    }
    const walk = `Semua akhiran lama juga bisa ditambah "${c}". Ikuti link dari ${given[0]} dan beri panah ke ${cur}: ${given.join(', ')}.`
    if (p === -1) {
      st[cur].link = 0
      yield show('root', `${walk} Sampai habis, jadi "${c}" belum pernah muncul. Link ${cur} ke 0.`, [cur], given)
      continue
    }
    const q = st[p].next.get(c)!
    const fits = st[q].len === st[p].len + 1
    yield {
      ...show('arrows', `${walk} Berhenti di ${p}, karena panah "${c}" sudah ada di sana, menuju ${q}.`, [cur], given),
      ask: ask(
        `Potongan terpanjang di ${p} adalah "${st[p].text}", dan di ${q} "${st[q].text}". Bisakah ${cur} langsung link ke ${q}?`,
        fits ? 'Bisa' : 'Tidak, harus dipecah dulu',
        ['Bisa', 'Tidak, harus dipecah dulu'],
        fits ? `"${st[p].text}${c}" adalah isi terpanjang dari ${q}, jadi semua isinya memang akhiran dari kata sekarang.` : `Isi ${q} sampai "${st[q].text}", padahal yang menjadi akhiran kata sekarang hanya sampai "${st[p].text}${c}".`,
      ),
    }
    if (fits) {
      st[cur].link = q
      yield show('link', `Panjangnya pas: ${st[p].len} + 1 = ${st[q].len}. Link ${cur} ke ${q}.`, [cur], [q])
      continue
    }
    const copy = st.length
    st.push({ len: st[p].len + 1, link: st[q].link, next: new Map(st[q].next), text: st[p].text + c })
    st[q].link = copy
    st[cur].link = copy
    yield show('copy', `Pecah ${q}: keadaan ${copy} mengambil "${st[copy].text}" dan yang lebih pendek, dengan panah yang sama. Link ${q} dan ${cur} sekarang ke ${copy}.`, [copy], [q, cur])
    const moved: number[] = []
    for (; p !== -1 && st[p].next.get(c) === q; p = st[p].link!) {
      st[p].next.set(c, copy)
      moved.push(p)
    }
    yield show('redirect', `Panah "${c}" ke ${q} yang seharusnya menuju potongan pendek dipindah ke ${copy}: dari ${moved.join(', ')}.`, [copy], moved)
  }
  const each = st.slice(1).map((v) => v.len - st[v.link!].len)
  yield show('end', `Tiap keadaan menyumbang panjangnya dikurangi panjang link-nya: ${each.join(' + ')} = ${each.reduce((a, b) => a + b, 0)} potongan berbeda.`, [], [], 'done')
  return st
}

/** Returns the finished states. */
export function* suffixAutomaton(s: string): Generator<Step, State[]> {
  const { value } = collect(build(s, 2 * s.length, 1))
  const links = new Set(value.map((v) => v.link))
  return yield* build(s, value.length, value.filter((_, id) => !links.has(id)).length)
}

/** Number of different non-empty substrings. */
export const distinct = (st: State[]) => st.slice(1).reduce((sum, v) => sum + v.len - st[v.link!].len, 0)
