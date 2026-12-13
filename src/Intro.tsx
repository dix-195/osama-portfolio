import { useEffect, useState, lazy, Suspense, useRef } from 'react'
import { Menu, X, Compass, Download, Globe, Mail, MapPin, Phone, Instagram } from 'lucide-react'
import { bi, profile as p, projects, type Lang } from './content/profile'
import { asset } from './paths'
const Ledger = lazy(() => import('./scene/LedgerView'))
const nav = [
  ['home', bi('الرئيسية', 'Home')],
  ['about', bi('من أنا', 'About')],
  ['journey', bi('رحلتي', 'Journey')],
  ['certificates', bi('الشهادات', 'Certificates')],
  ['skills', bi('المهارات', 'Skills')],
  ['projects', bi('المشاريع', 'Projects')],
] as const
function Whatsapp({ size = 21 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4.2 16.8a9.6 9.6 0 1 1 3.25 3.22L2 21.7z" />
      <path
        stroke="none"
        fill="currentColor"
        d="M9.95 7.2c-.22-.57-.55-.6-.85-.6h-.63c-.55 0-1.76 1.21-1.76 2.76 0 1.56 1.28 3.13 1.5 3.43.2.3 2.26 3.8 5.88 4.62 1.95.44 3.25-.64 3.45-1.5.17-.77.19-1.24-.11-1.41l-2.43-1.24c-.36-.19-.53-.18-.76.14l-1.02 1.22c-.24.25-.49.19-.82.03-1.73-.88-3.01-2.78-3.16-3.09-.14-.31.03-.52.18-.67l.78-.99c.22-.3.26-.54.14-.86z"
      />
    </svg>
  )
}
export function Social({ lang, full = false }: { lang: Lang; full?: boolean }) {
  const ar = lang === 'ar'
  const links = [
    {
      text: ar ? 'إنستغرام' : 'Instagram',
      value: '@' + new URL(p.instagram).pathname.split('/').filter(Boolean)[0],
      href: p.instagram,
      icon: Instagram,
    },
    {
      text: ar ? 'واتساب' : 'WhatsApp',
      value: ar ? 'راسلني على واتساب' : 'Chat on WhatsApp',
      href: 'https://wa.me/' + p.whatsapp,
      icon: Whatsapp,
    },
    { text: ar ? 'البريد الإلكتروني' : 'Email', value: p.email, href: 'mailto:' + p.email, icon: Mail },
    {
      text: ar ? 'اتصال' : 'Call',
      value: p.phone.replace(/^(\+966)(\d{2})(\d{3})(\d{4})$/, '$1 $2 $3 $4'),
      href: 'tel:' + p.phone,
      icon: Phone,
    },
  ]
  return (
    <div className={full ? 'contact-list' : 'social'}>
      {links.map(({ href, icon: Icon, text, value }) => (
        <a
          key={href}
          href={href}
          target={href.startsWith('http') ? '_blank' : undefined}
          rel="noopener noreferrer"
          aria-label={full ? undefined : text}
          title={text}
          data-mag={!full || undefined}
        >
          <Icon size={full ? 23 : 21} />
          {full && <bdi>{value}</bdi>}
        </a>
      ))}
    </div>
  )
}
export function Header({ lang, onLang }: { lang: Lang; onLang: () => void }) {
  const [active, select] = useState<string>('home'),
    [open, set] = useState(false)
  const head = useRef<HTMLElement>(null),
    menu = useRef<HTMLButtonElement>(null)
  const ar = lang === 'ar'
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll('main>section,footer[id]'))
    const listener = () => {
      const amount = scrollY / (document.documentElement.scrollHeight - innerHeight || 1)
      head.current?.style.setProperty('--progress', String(Math.min(1, Math.max(0, amount))))
      head.current?.classList.toggle('solid', scrollY > 24)
      const id = sections.filter((s) => s.getBoundingClientRect().top <= innerHeight * 0.42).pop()?.id
      select(amount > 0.988 ? 'contact' : id || 'home')
    }
    listener()
    addEventListener('scroll', listener, { passive: true })
    return () => removeEventListener('scroll', listener)
  }, [lang])
  useEffect(() => {
    if (!open) return
    head.current?.querySelector<HTMLAnchorElement>('nav a')?.focus({ preventScroll: true })
    function key(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        set(false)
        menu.current?.focus()
      }
    }
    function click(e: Event) {
      if (!head.current?.contains(e.target as Node)) set(false)
    }
    addEventListener('keydown', key)
    addEventListener('pointerdown', click)
    addEventListener('focusin', click)
    return () => {
      removeEventListener('keydown', key)
      removeEventListener('pointerdown', click)
      removeEventListener('focusin', click)
    }
  }, [open])
  return (
    <header ref={head} className={open ? 'nav open' : 'nav'}>
      <div className="wrap nav-row">
        <a className="brand" href="#home" onClick={() => set(false)}>
          {p.short[lang]}
          <i />
        </a>
        <nav id="navigation" data-native aria-label={ar ? 'أقسام الموقع' : 'Navigation'}>
          {nav.map(
            ([id, label]) =>
              (id !== 'projects' || projects.length > 0) && (
                <a
                  href={'#' + id}
                  key={id}
                  aria-current={active === id ? 'location' : undefined}
                  onClick={() => set(false)}
                >
                  {label[lang]}
                </a>
              ),
          )}
          <a className="compact" href="#ambition" onClick={() => set(false)}>
            {ar ? 'طموحي' : 'My goal'}
          </a>
          <a className="compact" href="#contact" onClick={() => set(false)}>
            {ar ? 'تواصل معي' : 'Contact'}
          </a>
        </nav>
        <div className="nav-tools">
          <a className="say" href="#contact" data-mag onClick={() => set(false)}>
            {ar ? 'تواصل معي' : 'Contact me'}
            <Mail size={17} />
          </a>
          <button
            className="language"
            aria-label={ar ? 'English' : 'العربية'}
            onClick={() => {
              set(false)
              onLang()
            }}
          >
            <Globe size={19} />
            {ar ? 'EN' : 'عربي'}
          </button>
          <button
            className="compact burger"
            ref={menu}
            aria-label={open ? (ar ? 'أغلق القائمة' : 'Close menu') : ar ? 'افتح القائمة' : 'Menu'}
            aria-expanded={open}
            aria-controls="navigation"
            onClick={() => set(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      <span className="progress" />
    </header>
  )
}
function Clock() {
  const [now, set] = useState('')
  useEffect(() => {
    const tick = () =>
      set(
        new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Asia/Riyadh',
          hour: '2-digit',
          minute: '2-digit',
          hourCycle: 'h23',
        }).format(new Date()),
      )
    tick()
    const i = setInterval(tick, 15000)
    return () => clearInterval(i)
  }, [])
  return <time dir="ltr">{now}</time>
}
export function Background() {
  return (
    <div className="bg" aria-hidden="true" dir="ltr">
      <div className="stars" />
      <svg className="waves" viewBox="0 0 1600 800" preserveAspectRatio="none" fill="none">
        <defs>
          <linearGradient id="horizon">
            <stop stopColor="#3166ee" stopOpacity=".1" />
            <stop offset=".19" stopColor="#368fff" />
            <stop offset=".39" stopColor="#0652eb" stopOpacity=".88" />
            <stop offset=".65" stopColor="#1764ee" stopOpacity=".05" />
            <stop offset=".86" stopColor="#0a5aff" stopOpacity=".37" />
            <stop offset="1" stopColor="#2969ff" stopOpacity=".68" />
          </linearGradient>
        </defs>
        {Array.from({ length: 22 }, (_, n) => (
          <path
            key={n}
            d={`M-100 ${467 + n * 10} C150 ${420 + n * 6} 222 ${694 - n * 20} 532 ${536 + n * 4} S 1030 ${693 + n * 1.4} 1250 ${638 + n * 4} S 1480 ${550 + n * 6} 1790 ${412 + n * 7}`}
            stroke="url(#horizon)"
            strokeWidth={n === 5 ? 1.35 : 0.65}
            opacity={n === 5 ? 0.66 : 0.1 + Math.sin((n / 23) * Math.PI) * 0.3}
          />
        ))}
      </svg>
    </div>
  )
}
export function CV({ ar }: { ar: boolean }) {
  return (
    <a className="pill secondary" href={asset(p.cv)} download data-mag>
      <Download size={19} />
      {ar ? 'تحميل السيرة الذاتية' : 'Download CV'}
    </a>
  )
}
export function Intro({ lang, reduced }: { lang: Lang; reduced: boolean }) {
  const ar = lang === 'ar'
  const [ready, mount] = useState(false)
  useEffect(() => {
    mount(true)
  }, [])
  return (
    <section id="home" className="hero">
      <Background />
      <div className="wrap hero-inner">
        <div className="hero-copy">
          <div className="eyebrow entry">{p.title[lang]}</div>
          <h1 aria-label={p.name[lang]}>
            {p.nameParts.map((v, i) => (
              <span key={i} className="entry">
                {v[lang]}
                {i === 0 ? ' ' : ''}
              </span>
            ))}
          </h1>
          <p className="entry">{p.intro[lang]}</p>
          <div className="actions entry">
            <a href="#journey" className="pill primary" data-mag>
              <Compass size={20} />
              {ar ? 'استكشف رحلتي' : 'Explore my journey'}
            </a>
            <CV ar={ar} />
          </div>
        </div>
        <div className="art">
          <div className="halo" />
          {ready && (
            <Suspense>
              <Ledger ar={ar} reduced={reduced} />
            </Suspense>
          )}
        </div>
      </div>
      <div className="wrap hero-bottom">
        <Social lang={lang} />
        <a className="scroll-cue" href="#about">
          <i />
          {ar ? 'مرّر للأسفل' : 'Scroll down'}
        </a>
        <div className="place">
          <MapPin size={16} />
          {p.city[lang]}
          <b />
          <Clock />
        </div>
      </div>
    </section>
  )
}
