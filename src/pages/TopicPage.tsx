/** One topic, laid out like a reference page: topic list on the left, stage first, then short sections. */
import { useEffect, useRef, useState } from 'react'
import { Frequency } from '../components/Frequency.tsx'
import { Out, ProblemTable } from '../components/Ladder.tsx'
import { Sidebar } from '../components/Sidebar.tsx'
import { Warmup } from '../components/Warmup.tsx'
import { appearances, CONTESTS, FREQUENCIES, frequencyOf } from '../contests.ts'
import { CURRICULUM, entry, LEVEL_RANKS, LEVELS, levelOf, nextOf, PRACTICE_LEVELS, type Entry } from '../curriculum.ts'
import type { Raw, Topic } from '../engine/types.ts'
import { save } from '../progress.ts'
import { usePageReady } from '../router.ts'
import { Stage } from '../stage/Stage.tsx'
import { built } from '../topics.ts'
import { startInput, useProblems, useTopic } from './hooks.ts'

export function TopicPage({ id }: { id: string }) {
  const e = entry(id)!
  const { topic, failed } = useTopic(id)
  usePageReady(`${e.title} | Balon`, Boolean(topic || failed))
  const order = CURRICULUM.filter((t) => built.has(t.id))
  const at = order.indexOf(e)
  const [before, after] = [order[at - 1], order[at + 1]]

  return (
    <div className="with-sidebar">
      <Sidebar id={id} />
      <article className="topic">
        <div className="crumbs">
          <p>
            <a href="#/">Materi</a> / {e.chapter}
          </p>
          <p>
            {before && <a href={`#/t/${before.id}`} title={before.title}>← Sebelumnya</a>}
            {after && <a href={`#/t/${after.id}`} title={after.title}>Berikutnya →</a>}
          </p>
        </div>
        <h1 tabIndex={-1}>{e.title}</h1>
        {/* A full reload also helps after a new version went online, when the old file names are gone. */}
        {failed && (
          <p>
            Topik gagal dimuat. Periksa koneksi internet, lalu coba lagi.{' '}
            <button type="button" onClick={() => location.reload()}>
              Muat ulang
            </button>
          </p>
        )}
        {topic && <Body key={id} id={id} topic={topic} />}
        <nav className="pager" aria-label="Topik lain">
          {before && <a href={`#/t/${before.id}`}>← {before.title}</a>}
          {after && <a href={`#/t/${after.id}`}>{after.title} →</a>}
        </nav>
      </article>
    </div>
  )
}

/** Names of related topics: links when built, plain text when not. */
function Related({ list }: { list: Entry[] }) {
  return list.map((e, i) => (
    <span key={e.id}>
      {i > 0 && ', '}
      {built.has(e.id) ? <a href={`#/t/${e.id}`}>{e.title}</a> : e.title}
    </span>
  ))
}

/** The contests behind the frequency, each linked to its analysis. */
function Appearances({ id }: { id: string }) {
  if (id === 'complexity') return <p>Berlaku untuk semua soal, karena setiap soal memiliki batas waktu.</p>
  const list = appearances(id)
  if (!list.length) return <p>Tidak tercatat di {CONTESTS.length} kontes yang dianalisis. Topik ini tetap dapat muncul di kontes lain.</p>
  return (
    <p>
      Digunakan di {list.length} dari {CONTESTS.length} kontes yang dianalisis:{' '}
      {list.map((c, i) => (
        <span key={c.name}>
          {i > 0 && ', '}
          <Out href={c.url}>{c.name}</Out> ({c.letters.join(', ')})
        </span>
      ))}
      .
    </p>
  )
}

function Body({ id, topic }: { id: string; topic: Topic }) {
  const [raw, setRaw] = useState<Raw>(() => startInput(topic))
  const stage = useRef<HTMLDivElement>(null)
  const problems = useProblems()?.[id]
  const needs = entry(id)!.needs.map((n) => entry(n)!)
  const next = nextOf(id)
  useEffect(() => save({ lastTopic: id }), [id])

  /** Puts an exercise on the stage and brings the stage into view. */
  const show = (input: Raw) => {
    setRaw(input)
    stage.current?.scrollIntoView({ block: 'start' })
  }

  return (
    <>
      <p className="hook">{topic.hook}</p>
      <dl className="facts">
        <div>
          <dt>Tingkat</dt>
          <dd data-rank={LEVEL_RANKS[levelOf(id)]}>{LEVELS[levelOf(id)]}</dd>
        </div>
        <div>
          <dt>Frekuensi ICPC</dt>
          <dd>
            <Frequency id={id} /> <span aria-hidden="true">{FREQUENCIES[frequencyOf(id)]}</span>
          </dd>
        </div>
        <div>
          <dt>Waktu</dt>
          <dd>{topic.cost.time}</dd>
        </div>
        <div>
          <dt>Memori</dt>
          <dd>{topic.cost.space}</dd>
        </div>
        {needs.length > 0 && (
          <div>
            <dt>Prasyarat</dt>
            <dd>
              <Related list={needs} />
            </dd>
          </div>
        )}
      </dl>

      <div ref={stage} className="stage-wrap">
        <Stage topic={topic} raw={raw} onRaw={setRaw} />
      </div>

      <section>
        <h2>Penjelasan</h2>
        {topic.idea.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </section>

      <section>
        <h2>Kompleksitas</h2>
        <p>
          Waktu <code>{topic.cost.time}</code>, memori <code>{topic.cost.space}</code>. {topic.cost.why}
        </p>
      </section>

      <section>
        <h2>Kapan digunakan</h2>
        <ul>
          {topic.when.map((w) => (
            <li key={w}>{w}</li>
          ))}
        </ul>
      </section>

      <section>
        <h2>Kesalahan umum</h2>
        <ul>
          {topic.pitfalls.map((p) => (
            <li key={p.title}>
              <strong>{p.title}.</strong> {p.body}
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>Latihan singkat</h2>
        <Warmup topic={topic} onShow={show} />
      </section>

      <section>
        <h2>Kemunculan di kontes ICPC</h2>
        <Appearances id={id} />
      </section>

      <section>
        <h2>Soal latihan</h2>
        <p className="soft">Tingkat kesulitan bersifat relatif terhadap topik ini. Klik kolom status untuk menandai soal yang sudah AC.</p>
        {problems && <ProblemTable groups={PRACTICE_LEVELS.map((title, i) => ({ title, list: problems.filter((p) => p.level === i + 1) }))} />}
      </section>

      {next.length > 0 && (
        <section>
          <h2>Topik lanjutan</h2>
          <p>
            Topik yang menggunakan materi ini: <Related list={next} />.
          </p>
        </section>
      )}

      <section>
        <h2>Referensi</h2>
        <ul>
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
