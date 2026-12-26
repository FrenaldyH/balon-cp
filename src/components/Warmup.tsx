/** Warm-up: work out the result by hand, then check it. The engine itself is the answer key. */
import { useId, useState, type SyntheticEvent } from 'react'
import type { Raw, Topic } from '../engine/types.ts'

/** Commas, extra spaces and the typographic minus all count as the same answer. */
const normal = (s: string) => s.replace(/−/g, '-').split(/[\s,]+/).filter(Boolean).join(' ')

export function Warmup({ topic, onShow }: { topic: Topic; onShow: (raw: Raw) => void }) {
  const [raw, setRaw] = useState(topic.random)
  const [verdict, setVerdict] = useState<'right' | 'wrong' | 'empty' | 'open'>()
  const id = useId()
  const { result } = topic.play(raw)

  const check = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault()
    const typed = normal(String(new FormData(e.currentTarget).get('answer')))
    setVerdict(!typed ? 'empty' : typed === normal(result) ? 'right' : 'wrong')
  }

  return (
    <div className="warmup">
      <h3>Pemanasan</h3>
      <p>Hitung dengan tangan dulu. Tidak perlu akun atau judge.</p>
      <dl>
        {topic.fields.map((f) => (
          <div key={f.name}>
            <dt>{f.label}</dt>
            <dd>{raw[f.name]}</dd>
          </div>
        ))}
      </dl>
      <form onSubmit={check} key={JSON.stringify(raw)}>
        <label htmlFor={id}>{topic.quiz}</label>
        <div className="row">
          <input id={id} name="answer" autoComplete="off" spellCheck={false} onChange={() => setVerdict(undefined)} />
          <button type="submit" className="main">
            Periksa
          </button>
        </div>
      </form>
      <p role="status" className="verdict" data-mark={verdict === 'right' ? 'right' : verdict === 'wrong' ? 'wrong' : undefined}>
        {verdict === 'right' && 'Benar.'}
        {verdict === 'wrong' && 'Belum tepat. Coba lagi, atau lihat langkahnya di panggung.'}
        {verdict === 'empty' && 'Tulis jawabanmu dulu.'}
        {verdict === 'open' && `Jawabannya: ${result}`}
      </p>
      <div className="row">
        <button type="button" onClick={() => onShow(raw)}>
          Lihat langkahnya
        </button>
        <button type="button" onClick={() => setVerdict('open')}>
          Buka jawaban
        </button>
        <button
          type="button"
          onClick={() => {
            setRaw(topic.random())
            setVerdict(undefined)
          }}
        >
          Soal lain
        </button>
      </div>
    </div>
  )
}
