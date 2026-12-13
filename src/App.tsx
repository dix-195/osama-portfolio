import { useLayoutEffect, useState, useEffect, useRef } from 'react'
import { Header, Intro } from './Intro'
import { About, Journey } from './Journey'
import { Certificates, Projects } from './Showcase'
import { Skills, Closing, Contact } from './Closing'
import { profile, type Lang } from './content/profile'
import { useMotion } from './Motion'
import { currentLanguage, languagePath } from './paths'

export default function App({ initial }: { initial: Lang }) {
  const [lang, setLang] = useState(initial),
    [reduced, reduce] = useState(false)
  const ar = lang === 'ar'
  // Preserve reading position across translations, including in-flight menu jumps.
  const destination = useRef<HTMLElement | null>(null)
  const reading = useRef<{ section: HTMLElement; offset: number } | null>(null)
  useEffect(() => {
    const q = matchMedia('(prefers-reduced-motion: reduce)')
    const fn = () => reduce(q.matches)
    fn()
    const sync = () => setLang(currentLanguage())
    function preferred() {
      try {
        if (location.pathname === languagePath('ar') && localStorage.getItem('osama-lang') === 'en' && !location.hash) {
          history.replaceState(null, '', languagePath('en') + location.search)
          setLang('en')
        }
      } catch {
        /* Language selection also works without storage. */
      }
    }
    let timer = 0
    function clearDestination() {
      destination.current = null
      window.clearTimeout(timer)
    }
    function rememberAnchor(event: MouseEvent) {
      const anchor = event.target instanceof Element && event.target.closest<HTMLAnchorElement>('a[href^="#"]')
      if (!anchor) return
      clearDestination()
      destination.current = document.getElementById(anchor.hash.slice(1))
      timer = window.setTimeout(clearDestination, 1200)
    }
    document.addEventListener('click', rememberAnchor, true)
    window.addEventListener('wheel', clearDestination, { passive: true })
    window.addEventListener('touchmove', clearDestination, { passive: true })
    preferred()
    q.addEventListener('change', fn)
    window.addEventListener('popstate', sync)
    return () => {
      clearDestination()
      document.removeEventListener('click', rememberAnchor, true)
      window.removeEventListener('wheel', clearDestination)
      window.removeEventListener('touchmove', clearDestination)
      q.removeEventListener('change', fn)
      window.removeEventListener('popstate', sync)
    }
  }, [])
  useLayoutEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = ar ? 'rtl' : 'ltr'
    document.title = profile.name[lang] + (ar ? ' | المحاسبة والبرمجة' : ' | Accounting & Programming')
    document.querySelector('meta[name=description]')?.setAttribute('content', profile.intro[lang])
    document.querySelector('link[rel=canonical]')?.setAttribute('href', location.origin + languagePath(lang))
    const saved = reading.current
    if (saved) {
      reading.current = null
      const top = window.scrollY + saved.section.getBoundingClientRect().top
      window.scrollTo({ top: top - saved.offset, behavior: 'instant' })
    }
  }, [lang, ar])
  function toggle() {
    const next = ar ? 'en' : 'ar'
    const headerHeight = document.querySelector('header')?.offsetHeight || 0
    const sections = Array.from(document.querySelectorAll<HTMLElement>('main>section,footer[id]'))
    const section = destination.current || sections.find(s => s.getBoundingClientRect().bottom > headerHeight)
    if (section) {
      const offset = destination.current ? headerHeight : section.getBoundingClientRect().top
      reading.current = { section, offset }
    }
    try {
      localStorage.setItem('osama-lang', next)
    } catch {
      /* Private browsing */
    }
    history.replaceState(null, '', languagePath(next) + location.search + location.hash)
    setLang(next)
  }
  useMotion(lang, reduced)
  return (
    <>
      <a className="skip" href="#main">
        {ar ? 'تجاوز القائمة' : 'Skip navigation'}
      </a>
      <Header lang={lang} onLang={toggle} />
      <main id="main">
        <Intro lang={lang} reduced={reduced} />
        <About lang={lang} reduced={reduced} />
        <Journey lang={lang} />
        <Certificates lang={lang} />
        <Skills lang={lang} />
        <Projects lang={lang} />
        <Closing lang={lang} />
      </main>
      <Contact lang={lang} />
      <div className="cursor" aria-hidden="true">
        <i />
      </div>
    </>
  )
}
