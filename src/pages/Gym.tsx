/**
 * All practice problems in one table. Topics stay hidden until asked for, because recognising the
 * topic is half of every contest problem.
 */
import { useMemo, useRef, useState } from 'react'
import { ProblemTable } from '../components/Ladder.tsx'
import { entry, levelOf, PRACTICE_LEVELS } from '../curriculum.ts'
import type { Problem } from '../engine/types.ts'
import { exportFile, importFile, useProgress } from '../progress.ts'
import { usePageReady } from '../router.ts'
import { useProblems } from './hooks.ts'

interface Pooled extends Problem {
  topics: string[]
}

/** Judges with many names, such as "World Finals 2015 (Codeforces Gym)", are filtered as one. */
const JUDGES = ['CSES', 'Codeforces', 'USACO', 'AtCoder', 'ICPC', 'World Finals', 'Lainnya']
const judgeOf = (p: Problem) => JUDGES.find((j) => p.judge.startsWith(j)) ?? 'Lainnya'

export function Gym() {
  usePageReady('Latihan soal | Balon')
  const all = useProblems()
  const { ac } = useProgress()
  const [level, setLevel] = useState(0)
  const [judge, setJudge] = useState('')
  const [status, setStatus] = useState('')
  const [tags, setTags] = useState(false)
  const [picked, setPicked] = useState('')
  const [message, setMessage] = useState('')
  const file = useRef<HTMLInputElement>(null)

  // One problem can belong to several topics. It is listed once and then names all of them.
  const pool = useMemo(() => {
    const found = new Map<string, Pooled>()
    for (const [topic, list] of Object.entries(all ?? {})) {
      for (const p of list) {
        const old = found.get(p.url)
        if (old) old.topics.push(topic)
        else found.set(p.url, { ...p, topics: [topic] })
      }
    }
    // Levels are relative to a topic, so easier topics come first within each level.
    const topicLevel = (p: Pooled) => Math.min(...p.topics.map(levelOf))
    return [...found.values()].sort((a, b) => a.level - b.level || topicLevel(a) - topicLevel(b) || (a.rating ?? 0) - (b.rating ?? 0) || a.name.localeCompare(b.name))
  }, [all])

  const matching = pool.filter((p) => (!level || p.level === level) && (!judge || judgeOf(p) === judge) && (!status || (status === 'ac') === Boolean(ac[p.url])))
  const shown = picked ? matching.filter((p) => p.url === picked) : matching
  const groups = PRACTICE_LEVELS.map((title, i) => ({ title, list: shown.filter((p) => p.level === i + 1) })).filter((g) => g.list.length)

  /** Leaves one random problem in the table, and never the same one twice in a row. */
  const draw = () => {
    const others = matching.filter((p) => p.url !== picked)
    const from = others.length ? others : matching
    setPicked(from[Math.floor(Math.random() * from.length)].url)
  }
  /** A changed filter shows the whole list again. */
  const filter = (set: () => void) => {
    set()
    setPicked('')
  }

  const onImport = async (f?: File) => {
    if (!f) return
    try {
      setMessage(`Impor berhasil: ${await importFile(f)} status AC baru ditambahkan.`)
    } catch (e) {
      setMessage((e as Error).message)
    }
  }

  return (
    <div className="page">
      <h1 tabIndex={-1}>Latihan soal</h1>
      <div className="filters">
        <label>
          Tingkat
          <select value={level} onChange={(e) => filter(() => setLevel(Number(e.target.value)))}>
            <option value={0}>Semua</option>
            {PRACTICE_LEVELS.map((name, i) => (
              <option key={name} value={i + 1}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Judge
          <select value={judge} onChange={(e) => filter(() => setJudge(e.target.value))}>
            <option value="">Semua</option>
            {JUDGES.map((j) => (
              <option key={j}>{j}</option>
            ))}
          </select>
        </label>
        <label>
          Status
          <select value={status} onChange={(e) => filter(() => setStatus(e.target.value))}>
            <option value="">Semua</option>
            <option value="open">Belum AC</option>
            <option value="ac">AC</option>
          </select>
        </label>
        <label>
          <input type="checkbox" checked={tags} onChange={(e) => setTags(e.target.checked)} />
          Tampilkan topik
        </label>
        <button type="button" onClick={draw} disabled={!matching.length}>
          {picked ? 'Pilih acak lagi' : 'Pilih acak'}
        </button>
        {picked && (
          <button type="button" onClick={() => setPicked('')}>
            Tampilkan semua
          </button>
        )}
      </div>
      <p className="soft" role="status">
        {all && (picked ? 'Tentukan topik soal ini sebelum membuka petunjuk.' : `${matching.length} soal`)}
      </p>
      {groups.length > 0 && (
        <ProblemTable
          groups={groups}
          topics={
            tags
              ? (p) =>
                  p.topics.map((t, i) => (
                    <span key={t}>
                      {i > 0 && ', '}
                      <a href={`#/t/${t}`}>{entry(t)?.title}</a>
                    </span>
                  ))
              : undefined
          }
        />
      )}

      <section>
        <h2>Progres</h2>
        <p>
          {Object.keys(ac).length} soal berstatus AC. Progres hanya tersimpan di browser ini. Ekspor data sebelum berganti perangkat atau menghapus data browser.
        </p>
        <div className="row">
          <button type="button" onClick={exportFile} disabled={!Object.keys(ac).length}>
            Ekspor
          </button>
          <button type="button" onClick={() => file.current?.click()}>
            Impor
          </button>
          <input
            ref={file}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => {
              void onImport(e.target.files?.[0])
              e.target.value = ''
            }}
          />
        </div>
        <p role="status">{message}</p>
      </section>
    </div>
  )
}
