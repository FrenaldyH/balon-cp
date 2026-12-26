/**
 * Stage: drawing, controls, and one sentence per step.
 *
 * The controls sit right under the drawing, and the sentence comes after them (or beside them on a
 * wide screen), because the sentence and the question change height. Buttons that move while you
 * press them are the fastest way to annoy someone.
 */
import { useEffect, useId, useMemo, useState, type SyntheticEvent } from 'react'
import { Code } from '../components/Code.tsx'
import type { Raw, Topic } from '../engine/types.ts'
import { usePlayer } from '../engine/usePlayer.ts'
import { save, useProgress } from '../progress.ts'
import { Panels } from './Panels.tsx'

const ICONS = {
  back: 'M15 5 8 12l7 7',
  forward: 'm9 5 7 7-7 7',
  play: 'M8 5v14l11-7z',
  pause: 'M8 5v14M16 5v14',
}

function Icon({ name }: { name: keyof typeof ICONS }) {
  return (
    <svg viewBox="0 0 24 24" className="icon" aria-hidden="true" data-fill={name === 'play' || undefined}>
      <path d={ICONS[name]} />
    </svg>
  )
}

interface Props {
  topic: Topic
  /** Start at this fraction of the run, to show something interesting right away. */
  startAt?: number
  /** Hides everything except the drawing, the player, and the sentence. */
  compact?: boolean
  raw: Raw
  onRaw: (raw: Raw) => void
  /** Reports the marked line of the current step, so the page can highlight it too. */
  onLine?: (line: string) => void
}

export function Stage({ topic, raw, onRaw, onLine, startAt = 0, compact = false }: Props) {
  const play = useMemo(() => topic.play(raw), [topic, raw])
  const { guess, showCode } = useProgress()
  const [speed, setSpeed] = useState(1)
  const [editing, setEditing] = useState(false)
  const p = usePlayer(play.steps, guess && !compact, speed, Math.round(startAt * (play.steps.length - 1)))
  const { at, last, step, go, toggle } = p

  useEffect(() => onLine?.(step.line), [onLine, step.line])

  // Arrow keys and space work anywhere on the page, except while typing or using another control.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return
      const el = e.target as HTMLElement
      if (el.closest('input, textarea, select')) return
      if (e.key === 'ArrowRight') go(at + 1)
      else if (e.key === 'ArrowLeft') go(at - 1)
      else if (e.key === ' ' && !el.closest('button, a, summary')) toggle()
      else return
      e.preventDefault()
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [at, go, toggle])

  return (
    <section className="stage" aria-label="Panggung visual">
      <div className="stage-body" data-wide={!compact || undefined} data-code={(showCode && !compact) || undefined}>
        <Panels panels={step.panels} />
        <div className="controls">
          <button type="button" onClick={() => go(at - 1)} disabled={at === 0} aria-label="Mundur satu langkah">
            <Icon name="back" />
          </button>
          <button type="button" className="play" onClick={toggle} aria-label={p.playing ? 'Jeda' : at >= last ? 'Putar dari awal' : 'Putar'}>
            <Icon name={p.playing ? 'pause' : 'play'} />
          </button>
          <button type="button" onClick={() => go(at + 1)} disabled={at === last} aria-label="Maju satu langkah">
            <Icon name="forward" />
          </button>
          <input
            type="range"
            min={0}
            max={last}
            value={at}
            onChange={(e) => go(Number(e.target.value))}
            aria-label="Langkah"
            aria-valuetext={`Langkah ${at + 1} dari ${last + 1}`}
          />
          <span className="count">
            {at + 1}/{last + 1}
          </span>
        </div>

        <div className="says">
          <p className="note" aria-live={p.manual ? 'polite' : 'off'}>
            {step.note}
          </p>
          {p.question && <Ask key={at} q={p.question} chosen={p.chosen} onPick={p.answer} onNext={toggle} />}
          {showCode && !compact && <Code code={topic.code} line={step.line} />}
        </div>
      </div>

      {!compact && (
        <div className="extras">
          <button type="button" onClick={() => onRaw(topic.random())}>
            Acak
          </button>
          <button type="button" aria-expanded={editing} onClick={() => setEditing(!editing)}>
            Input sendiri
          </button>
          <button type="button" aria-pressed={showCode} onClick={() => save({ showCode: !showCode })}>
            Kode
          </button>
          <button type="button" aria-pressed={guess} onClick={() => save({ guess: !guess })}>
            Tebak
          </button>
          <label>
            Kecepatan
            <select value={speed} onChange={(e) => setSpeed(Number(e.target.value))}>
              <option value={0.5}>0,5×</option>
              <option value={1}>1×</option>
              <option value={2}>2×</option>
            </select>
          </label>
          <ul className="legend" aria-label="Arti warna">
            <li data-tone="active">diproses</li>
            <li data-tone="candidate">kandidat</li>
            <li data-tone="done">pasti</li>
            <li data-tone="discard">dibuang</li>
          </ul>
        </div>
      )}
      {editing && <InputForm topic={topic} raw={raw} onRaw={onRaw} />}
    </section>
  )
}

interface AskProps {
  q: { prompt: string; options: string[]; answer: number; why: string }
  chosen?: number
  onPick: (i: number) => void
  onNext: () => void
}

/** Question about the next step. The explanation appears after any answer, right or wrong. */
function Ask({ q, chosen, onPick, onNext }: AskProps) {
  const done = chosen !== undefined
  return (
    <div className="ask">
      <p>
        <strong>Tebak:</strong> {q.prompt}
      </p>
      <div className="options">
        {q.options.map((o, i) => (
          <button
            key={o}
            type="button"
            aria-disabled={done}
            data-mark={done && i === q.answer ? 'right' : done && i === chosen ? 'wrong' : undefined}
            onClick={() => !done && onPick(i)}
          >
            {o}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        {done && (
          <p className="why">
            <strong>{chosen === q.answer ? 'Benar.' : `Belum tepat, jawabannya: ${q.options[q.answer]}.`}</strong> {q.why}{' '}
            <button type="button" onClick={onNext}>
              Lanjut putar
            </button>
          </p>
        )}
      </div>
    </div>
  )
}

/** Input form. The topic itself validates, and its message is shown next to the button. */
function InputForm({ topic, raw, onRaw }: { topic: Topic; raw: Raw; onRaw: (r: Raw) => void }) {
  const [error, setError] = useState('')
  const id = useId()
  const submit = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault()
    const next = Object.fromEntries(topic.fields.map((f) => [f.name, String(new FormData(e.currentTarget).get(f.name) ?? '')]))
    try {
      topic.play(next)
      setError('')
      onRaw(next)
    } catch (err) {
      setError((err as Error).message)
    }
  }
  return (
    <form className="input-form" onSubmit={submit}>
      {topic.fields.map((f) => (
        <div key={f.name + raw[f.name]}>
          <label htmlFor={id + f.name}>{f.label}</label>
          {f.multiline ? (
            <textarea id={id + f.name} name={f.name} defaultValue={raw[f.name]} rows={6} aria-describedby={id + f.name + 'h'} spellCheck={false} />
          ) : (
            <input id={id + f.name} name={f.name} defaultValue={raw[f.name]} aria-describedby={id + f.name + 'h'} spellCheck={false} autoComplete="off" />
          )}
          <small id={id + f.name + 'h'}>{f.hint}</small>
        </div>
      ))}
      <button type="submit">Jalankan</button>
      <p className="error" role="alert">
        {error}
      </p>
    </form>
  )
}
