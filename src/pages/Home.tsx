/** Home: the list of topics, one table per chapter. */
import { useState } from 'react'
import { CHAPTER_NAMES, CURRICULUM, entry, LEVELS, levelOf } from '../curriculum.ts'
import { useProgress } from '../progress.ts'
import { usePageReady } from '../router.ts'
import { built } from '../topics.ts'
import { useProblems } from './hooks.ts'

export function Home() {
  usePageReady('Balon: algoritma competitive programming, langkah demi langkah')
  const { lastTopic, ac } = useProgress()
  const problems = useProblems()
  /** Chosen level, or -1 for all. */
  const [level, setLevel] = useState(-1)
  const last = lastTopic && built.has(lastTopic) ? entry(lastTopic) : undefined
  const ready = CURRICULUM.filter((e) => built.has(e.id))

  return (
    <div className="page home">
      <h1 tabIndex={-1}>Materi competitive programming</h1>
      <p>
        Tiap topik punya visual yang bisa diputar langkah demi langkah, kode C++, dan soal latihan sampai ICPC World Finals.{' '}
        {last ? (
          <>
            Terakhir dibuka: <a href={`#/t/${last.id}`}>{last.title}</a>.
          </>
        ) : (
          <>
            Baru mulai? Buka <a href="#/t/complexity">Kompleksitas waktu</a>, lalu urut ke bawah.
          </>
        )}
      </p>

      <div className="tabs" role="group" aria-label="Tingkat">
        {['Semua', ...LEVELS].map((name, i) => (
          <button key={name} type="button" aria-pressed={level === i - 1} onClick={() => setLevel(i - 1)}>
            {name} <small>{i ? ready.filter((e) => levelOf(e.id) === i - 1).length : ready.length}</small>
          </button>
        ))}
      </div>

      <div className="chapters">
        {CHAPTER_NAMES.map((chapter) => {
          const all = CURRICULUM.filter((e) => e.chapter === chapter)
          const list = all.filter((e) => built.has(e.id) && (level < 0 || levelOf(e.id) === level))
          if (!list.length) return null
          return (
            <section key={chapter}>
              <table className="list">
                <thead>
                  <tr>
                    <th>
                      <h2>{chapter}</h2>
                    </th>
                    <th className="level">Tingkat</th>
                    <th className="solved">AC</th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((e) => {
                    const total = problems?.[e.id]?.length ?? 0
                    const done = problems?.[e.id]?.filter((p) => ac[p.url]).length ?? 0
                    return (
                      <tr key={e.id} data-ac={(total > 0 && done === total) || undefined}>
                        <td>
                          <a href={`#/t/${e.id}`}>{e.title}</a>
                        </td>
                        <td className="level">{LEVELS[levelOf(e.id)]}</td>
                        <td className="solved" data-some={done > 0 || undefined}>
                          {total ? `${done}/${total}` : ''}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </section>
          )
        })}
      </div>
      <p className="soft">
        {ready.length < CURRICULUM.length ? `${ready.length} dari ${CURRICULUM.length} topik sudah tersedia. Sisanya menyusul.` : `${CURRICULUM.length} topik.`}
      </p>
    </div>
  )
}
