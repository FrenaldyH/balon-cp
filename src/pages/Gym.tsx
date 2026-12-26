/** Mixed practice. The topic stays hidden, because recognising it is half of every contest problem. */
import { useRef, useState } from 'react'
import { Out } from '../components/Ladder.tsx'
import { entry, PRACTICE_LEVELS } from '../curriculum.ts'
import type { Problem } from '../engine/types.ts'
import { exportFile, importFile, toggleAc, useProgress } from '../progress.ts'
import { usePageReady } from '../router.ts'
import { useProblems } from './hooks.ts'

interface Pick extends Problem {
  topics: string[]
}

export function Gym() {
  usePageReady('Gym | Balon')
  const all = useProblems()
  const { ac } = useProgress()
  const [level, setLevel] = useState(1)
  const [pick, setPick] = useState<Pick>()
  const [open, setOpen] = useState(false)
  const [message, setMessage] = useState('')
  const file = useRef<HTMLInputElement>(null)

  // One problem can belong to several topics. It is drawn once and then names all of them.
  const pool = new Map<string, Pick>()
  for (const [topic, list] of Object.entries(all ?? {})) {
    for (const p of list) {
      const old = pool.get(p.url)
      if (old) old.topics.push(topic)
      else pool.set(p.url, { ...p, topics: [topic] })
    }
  }
  const left = [...pool.values()].filter((p) => p.level === level && !ac[p.url])

  /** Draws another problem, and never the one already on screen unless it is the only one. */
  const draw = () => {
    const others = left.filter((p) => p.url !== pick?.url)
    const from = others.length ? others : left
    setPick(from[Math.floor(Math.random() * from.length)])
    setOpen(false)
  }

  const onImport = async (f?: File) => {
    if (!f) return
    try {
      setMessage(`${await importFile(f)} tanda AC baru ditambahkan.`)
    } catch (e) {
      setMessage((e as Error).message)
    }
  }

  return (
    <div className="page">
      <h1 tabIndex={-1}>Gym</h1>
      <p className="lead">Di kontes, tidak ada yang memberi tahu topiknya. Ambil satu soal, dan coba kenali sendiri.</p>

      <fieldset className="levels">
        <legend>Tingkat</legend>
        {PRACTICE_LEVELS.map((name, i) => (
          <label key={name}>
            <input
              type="radio"
              name="level"
              checked={level === i + 1}
              onChange={() => {
                setLevel(i + 1)
                setPick(undefined)
              }}
            />
            <span>{name}</span>
          </label>
        ))}
      </fieldset>
      <button type="button" className="main" onClick={draw} disabled={!left.length}>
        {pick ? 'Ambil soal lain' : 'Ambil soal'}
      </button>
      <p className="soft">{all && (left.length ? `${left.length} soal belum AC di tingkat ini.` : 'Semua soal di tingkat ini sudah AC. Pilih tingkat lain.')}</p>

      <div aria-live="polite">
        {pick && (
          <section className="drawn">
            <h2>
              <Out href={pick.url}>{pick.name}</Out>
            </h2>
            <p>
              {pick.judge}
              {pick.rating ? `, rating ${pick.rating}` : ''}
            </p>
            {open ? (
              <>
                <p>
                  Topiknya:{' '}
                  {pick.topics.map((t, i) => (
                    <span key={t}>
                      {i > 0 && ' dan '}
                      <a href={`#/t/${t}`}>{entry(t)?.title}</a>
                    </span>
                  ))}
                  . {pick.note}
                </p>
                <p className="via">
                  Rujukan: <Out href={pick.via.url}>{pick.via.label}</Out>
                </p>
              </>
            ) : (
              <button type="button" onClick={() => setOpen(true)}>
                Tunjukkan topiknya
              </button>
            )}
            <button type="button" aria-pressed={Boolean(ac[pick.url])} onClick={() => toggleAc(pick.url)}>
              {ac[pick.url] ? 'Sudah AC' : 'Tandai sudah AC'}
            </button>
          </section>
        )}
      </div>

      <section>
        <h2>Kemajuanmu</h2>
        <p>
          {Object.keys(ac).length} soal AC. Tandanya hanya tersimpan di browser ini. Ekspor dulu sebelum pindah perangkat atau membersihkan data browser.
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
