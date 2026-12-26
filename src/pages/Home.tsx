/** Home: a stage that can be played right away, then the map of topics. */
import { useState } from 'react'
import { Balloon } from '../components/Balloon.tsx'
import { CURRICULUM, entry, LEVELS, levelOf, type Entry } from '../curriculum.ts'
import type { Raw, Topic } from '../engine/types.ts'
import { useProgress } from '../progress.ts'
import { usePageReady } from '../router.ts'
import { Stage } from '../stage/Stage.tsx'
import { built } from '../topics.ts'
import { startInput, useProblems, useTopic } from './hooks.ts'

/** Topic on the home stage. A spreading wave is the easiest one to understand without reading. */
const SHOWCASE = 'bfs'

function Showcase({ topic }: { topic: Topic }) {
  const [raw, setRaw] = useState<Raw>(() => startInput(topic))
  return <Stage topic={topic} raw={raw} onRaw={setRaw} startAt={0.45} compact />
}

export function Home() {
  usePageReady('Balon: algoritma competitive programming, langkah demi langkah')
  const { topic } = useTopic(SHOWCASE)
  const { lastTopic, ac } = useProgress()
  const problems = useProblems()
  const [byChapter, setByChapter] = useState(false)
  const last = lastTopic && built.has(lastTopic) ? entry(lastTopic) : undefined

  const ready = CURRICULUM.filter((e) => built.has(e.id))
  const groups = byChapter ? [...new Set(ready.map((e) => e.chapter))] : [...LEVELS]
  const inGroup = (g: string) => ready.filter((e) => (byChapter ? e.chapter : LEVELS[levelOf(e.id)]) === g)

  const item = (e: Entry) => {
    const list = problems?.[e.id] ?? []
    const done = list.filter((p) => ac[p.url]).length
    return (
      <li key={e.id}>
        <a href={`#/t/${e.id}`}>
          <Balloon filled={done > 0} />
          <span>
            {e.title}
            <small>{problems ? (done ? `${done} dari ${list.length} soal AC` : `${list.length} soal`) : ' '}</small>
          </span>
        </a>
      </li>
    )
  }

  return (
    <>
      <section className="hero">
        <div>
          <h1 tabIndex={-1}>Lihat algoritmanya bekerja, lalu kerjakan soalnya.</h1>
          <p className="lead">Putar tiap langkah, mundurkan, tebak kelanjutannya. Setelah paham, naik dari soal pertama sampai ICPC World Finals.</p>
          <p className="go">
            <a className="button" href={last ? `#/t/${last.id}` : '#/t/binary-search'}>
              {last ? `Lanjutkan ${last.title}` : 'Mulai dari binary search'}
            </a>
          </p>
        </div>
        <div className="hero-stage">
          {topic && <Showcase topic={topic} />}
          <p>
            Ini <a href={`#/t/${SHOWCASE}`}>BFS</a>, mencari jalan terpendek dari S ke T.
          </p>
        </div>
      </section>

      <section className="map" aria-labelledby="map">
        <header>
          <h2 id="map">Peta materi</h2>
          <div className="switch" role="group" aria-label="Urutan peta">
            <button type="button" aria-pressed={!byChapter} onClick={() => setByChapter(false)}>
              Menurut tingkat
            </button>
            <button type="button" aria-pressed={byChapter} onClick={() => setByChapter(true)}>
              Menurut bab
            </button>
          </div>
        </header>
        <div className="groups">
          {groups.map((g) => (
            <section key={g}>
              <h3>{g}</h3>
              <ul>{inGroup(g).map(item)}</ul>
            </section>
          ))}
        </div>
        {ready.length < CURRICULUM.length && <p className="later">{CURRICULUM.length - ready.length} topik lain menyusul.</p>}
      </section>
    </>
  )
}
