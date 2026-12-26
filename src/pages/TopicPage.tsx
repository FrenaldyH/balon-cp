/** One topic. The stage comes first; reading is for when a question has already come up. */
import { useEffect, useRef, useState } from 'react'
import { Code } from '../components/Code.tsx'
import { Ladder, Out } from '../components/Ladder.tsx'
import { Warmup } from '../components/Warmup.tsx'
import { entry, LEVELS, levelOf, nextOf, type Entry } from '../curriculum.ts'
import type { Raw, Topic } from '../engine/types.ts'
import { save } from '../progress.ts'
import { usePageReady } from '../router.ts'
import { Stage } from '../stage/Stage.tsx'
import { built } from '../topics.ts'
import { startInput, useProblems, useTopic } from './hooks.ts'

export function TopicPage({ id }: { id: string }) {
  const e = entry(id)!
  const { topic, failed, retry } = useTopic(id)
  usePageReady(`${e.title} | Balon`, Boolean(topic || failed))
  return (
    <article className="topic">
      <header className="topic-head">
        <p className="crumb">
          {e.chapter}, tingkat {LEVELS[levelOf(id)].toLowerCase()}
        </p>
        <h1 tabIndex={-1}>{e.title}</h1>
        {topic && <p className="lead">{topic.hook}</p>}
      </header>
      {failed && (
        <p className="failed">
          Topik ini gagal dimuat. Periksa koneksi, lalu{' '}
          <button type="button" onClick={retry}>
            coba lagi
          </button>
        </p>
      )}
      {topic && <Body key={id} id={id} topic={topic} />}
    </article>
  )
}

/** Name of a related topic: a link when it is built, plain text when it is not. */
function Related({ list, empty }: { list: Entry[]; empty: string }) {
  if (!list.length) return <p>{empty}</p>
  return (
    <ul className="related">
      {list.map((e) => (
        <li key={e.id}>{built.has(e.id) ? <a href={`#/t/${e.id}`}>{e.title}</a> : `${e.title} (menyusul)`}</li>
      ))}
    </ul>
  )
}

function Body({ id, topic }: { id: string; topic: Topic }) {
  const [raw, setRaw] = useState<Raw>(() => startInput(topic))
  const [line, setLine] = useState('')
  const stage = useRef<HTMLDivElement>(null)
  const problems = useProblems()?.[id]
  useEffect(() => save({ lastTopic: id }), [id])

  /** Puts an exercise on the stage and brings the stage into view. */
  const show = (next: Raw) => {
    setRaw(next)
    stage.current?.scrollIntoView({ block: 'start' })
  }
  const jump = (to: string) => document.getElementById(to)?.scrollIntoView({ block: 'start' })

  return (
    <>
      <div ref={stage} className="stage-wrap">
        <Stage topic={topic} raw={raw} onRaw={setRaw} onLine={setLine} />
      </div>
      <p className="jumps">
        {[
          ['ide', 'Ide utama'],
          ['kode', 'Kode C++'],
          ['gym', 'Gym'],
        ].map(([to, name]) => (
          <button key={to} type="button" onClick={() => jump(to)}>
            {name}
          </button>
        ))}
      </p>

      <section id="ide" className="idea">
        <h2>Ide utama</h2>
        <div className="prose">
          {topic.idea.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <dl className="cost">
          <div>
            <dt>Waktu</dt>
            <dd>{topic.cost.time}</dd>
          </div>
          <div>
            <dt>Memori</dt>
            <dd>{topic.cost.space}</dd>
          </div>
          <p>{topic.cost.why}</p>
        </dl>
      </section>

      <section id="kode">
        <h2>Kode C++</h2>
        <p>Baris yang menyala mengikuti langkah di panggung.</p>
        <Code code={topic.code} line={line} copy />
      </section>

      <section className="two">
        <div>
          <h2>Kapan dipakai</h2>
          <ul>
            {topic.when.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </div>
        <div>
          <h2>Jebakan</h2>
          {topic.pitfalls.map((p) => (
            <details key={p.title}>
              <summary>{p.title}</summary>
              <p>{p.body}</p>
            </details>
          ))}
        </div>
      </section>

      <section id="gym">
        <h2>Gym</h2>
        <Warmup topic={topic} onShow={show} />
        <p>Setelah itu, kerjakan di judge aslinya. Tekan balon saat solusimu diterima. Tingkatnya relatif terhadap topik ini, jadi soal pertama di topik sulit tetap bisa sulit.</p>
        {problems && <Ladder problems={problems} />}
      </section>

      <section className="two">
        <div>
          <h2>Prasyarat</h2>
          <Related list={entry(id)!.needs.map((n) => entry(n)!)} empty="Tidak ada. Topik ini bisa langsung dipelajari." />
        </div>
        <div>
          <h2>Setelah ini</h2>
          <Related list={nextOf(id)} empty="Belum ada topik yang melanjutkan ini." />
        </div>
      </section>

      <section>
        <h2>Sumber</h2>
        <ul className="related">
          {topic.sources.map((s) => (
            <li key={s.url}>
              <Out href={s.url}>{s.label}</Out>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
