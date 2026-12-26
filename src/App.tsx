/** Page frame and routes. */
import { useEffect } from 'react'
import { Balloon } from './components/Balloon.tsx'
import { Out } from './components/Ladder.tsx'
import { Search } from './components/Search.tsx'
import { Gym } from './pages/Gym.tsx'
import { Home } from './pages/Home.tsx'
import { Recognize } from './pages/Recognize.tsx'
import { Sources } from './pages/Sources.tsx'
import { TopicPage } from './pages/TopicPage.tsx'
import { save, useProgress, type Saved } from './progress.ts'
import { usePageReady, useRoute } from './router.ts'
import { built } from './topics.ts'

const NAV = [
  { to: '', name: 'Materi' },
  { to: 'gym', name: 'Soal' },
  { to: 'kenali', name: 'Kenali' },
]

function NotFound() {
  usePageReady('Halaman tidak ada | Balon')
  return (
    <div className="page">
      <h1 tabIndex={-1}>Halaman ini tidak ada</h1>
      <p>
        Mungkin topiknya belum dibuat. <a href="#/">Lihat daftar materi</a>.
      </p>
    </div>
  )
}

function Page({ route }: { route: string }) {
  if (route === '') return <Home />
  if (route === 'gym') return <Gym />
  if (route === 'kenali') return <Recognize />
  if (route === 'sumber') return <Sources />
  const id = route.match(/^t\/([\w-]+)$/)?.[1]
  return id && built.has(id) ? <TopicPage id={id} /> : <NotFound />
}

/** Links to the developer, shown in the footer in this order. */
const SOCIALS = [
  { name: 'Codeforces', url: 'https://codeforces.com/profile/FrenH' },
  { name: 'GitHub', url: 'https://github.com/FrenaldyH' },
  { name: 'LinkedIn', url: 'https://www.linkedin.com/in/frenaldyh/' },
  { name: 'YouTube', url: 'https://www.youtube.com/@Frenaldyh' },
]

const REPO = 'https://github.com/FrenaldyH/balon-cp'

/** Address of a new GitHub issue that already names the page. The reader still edits and sends it. */
function reportUrl(route: string) {
  const body = `Halaman: #/${route}\n\nApa yang salah:\n\n\nSeharusnya:\n\n\nKalau soal visual, tulis input dan nomor langkahnya:\n`
  return `${REPO}/issues/new?${new URLSearchParams({ title: `Bug di #/${route}: `, body })}`
}

/** Who made this, where to report a mistake, and the colour scheme. */
function Footer({ route }: { route: string }) {
  const { theme } = useProgress()
  // Every colour in the stylesheet follows this one property.
  useEffect(() => {
    document.documentElement.style.colorScheme = theme ?? ''
  }, [theme])
  return (
    <footer>
      <span>Dibuat oleh Frenaldy</span>
      {SOCIALS.map(({ name, url }) => (
        <Out key={name} href={url}>
          {name}
        </Out>
      ))}
      <Out href={reportUrl(route)}>Laporkan bug</Out>
      <a href="#/sumber">Sumber dan lisensi</a>
      <label>
        Tampilan
        <select value={theme ?? ''} onChange={(e) => save({ theme: (e.target.value || undefined) as Saved['theme'] })}>
          <option value="">Ikut perangkat</option>
          <option value="light">Terang</option>
          <option value="dark">Gelap</option>
        </select>
      </label>
    </footer>
  )
}

export function App() {
  const route = useRoute()
  return (
    <>
      <header className="topbar">
        <a className="brand" href="#/">
          <Balloon /> Balon
        </a>
        <nav aria-label="Utama">
          {NAV.map(({ to, name }) => (
            <a key={to} href={`#/${to}`} aria-current={route === to ? 'page' : undefined}>
              {name}
            </a>
          ))}
        </nav>
        <Search />
      </header>
      <main>
        <Page route={route} />
      </main>
      <Footer route={route} />
    </>
  )
}
