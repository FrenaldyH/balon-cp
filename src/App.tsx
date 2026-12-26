/** Page frame and routes. */
import { useEffect, useState } from 'react'
import { Balloon } from './components/Balloon.tsx'
import { Out } from './components/Ladder.tsx'
import { Search } from './components/Search.tsx'
import { Gym } from './pages/Gym.tsx'
import { Home } from './pages/Home.tsx'
import { Recognize } from './pages/Recognize.tsx'
import { Sources } from './pages/Sources.tsx'
import { TopicPage } from './pages/TopicPage.tsx'
import { save, useProgress } from './progress.ts'
import { usePageReady, useRoute } from './router.ts'
import { built } from './topics.ts'

const NAV = [
  { to: '', name: 'Materi' },
  { to: 'gym', name: 'Soal' },
  { to: 'kenali', name: 'Strategi' },
]

function NotFound() {
  usePageReady('Halaman tidak ditemukan | Balon')
  return (
    <div className="page">
      <h1 tabIndex={-1}>Halaman tidak ditemukan</h1>
      <p>
        Alamat yang dibuka tidak tersedia. Kembali ke <a href="#/">daftar materi</a>.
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
  const body = `Halaman: #/${route}\n\nDeskripsi masalah:\n\n\nHasil yang diharapkan:\n\n\nInput dan nomor langkah (jika terkait visualisasi):\n`
  return `${REPO}/issues/new?${new URLSearchParams({ title: `[Bug] #/${route}: `, body })}`
}

const DARK = matchMedia('(prefers-color-scheme: dark)')

/** Switches between light and dark. Until the first press the site follows the device. */
function ThemeButton() {
  const { theme } = useProgress()
  const [device, setDevice] = useState(DARK.matches)
  const dark = theme ? theme === 'dark' : device
  useEffect(() => {
    const onChange = () => setDevice(DARK.matches)
    DARK.addEventListener('change', onChange)
    return () => DARK.removeEventListener('change', onChange)
  }, [])
  // The stylesheet picks every colour from this attribute.
  useEffect(() => {
    if (theme) document.documentElement.dataset.theme = theme
    else delete document.documentElement.dataset.theme
  }, [theme])
  const label = dark ? 'Gunakan tema terang' : 'Gunakan tema gelap'
  // Choosing what the device already uses goes back to following it.
  const toggle = () => save({ theme: dark === device ? (dark ? 'light' : 'dark') : undefined })
  return (
    <button type="button" className="theme" onClick={toggle} aria-label={label} title={label}>
      <svg viewBox="0 0 24 24" className="icon" aria-hidden="true">
        {dark ? (
          <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        ) : (
          <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" />
        )}
      </svg>
    </button>
  )
}

/** Who made this, and where to report a mistake. */
function Footer({ route }: { route: string }) {
  return (
    <footer>
      <span>Dikembangkan oleh Frenaldy</span>
      {SOCIALS.map(({ name, url }) => (
        <Out key={name} href={url}>
          {name}
        </Out>
      ))}
      <Out href={reportUrl(route)}>Laporkan masalah</Out>
      <a href="#/sumber">Sumber dan lisensi</a>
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
        <ThemeButton />
      </header>
      <main>
        <Page route={route} />
      </main>
      <Footer route={route} />
    </>
  )
}
