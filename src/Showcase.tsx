import { useEffect, useRef, useState, type ReactNode, type PointerEvent, type CSSProperties } from 'react'
import {
  ZoomIn,
  ZoomOut,
  Maximize,
  X,
  Download,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Expand,
  Github,
  Images,
} from 'lucide-react'
import { categories, certificates } from './content/certificates'
import { projects, type Lang } from './content/profile'
import { asset } from './paths'

const cycle = (x: number, n: number) => ((x % n) + n) % n
const number = (value: number) => String(value).padStart(2, '0')
function controls(ar: boolean, index: number, length: number, select: (i: number) => void) {
  const next = () => select(cycle(index + 1, length)),
    prev = () => select(cycle(index - 1, length))
  const Arrow = ar ? ChevronLeft : ChevronRight,
    Back = ar ? ChevronRight : ChevronLeft
  return {
    next,
    prev,
    view: length > 1 && (
      <div className="controls">
        <button aria-label={ar ? 'السابق' : 'Previous'} onClick={prev}>
          <Back size={22} />
        </button>
        <span dir="ltr" aria-live="polite">
          <strong>{number(index + 1)}</strong> / {number(length)}
        </span>
        <button aria-label={ar ? 'التالي' : 'Next'} onClick={next}>
          <Arrow size={22} />
        </button>
      </div>
    ),
  }
}
function swipe(ar: boolean, index: number, length: number, select: (n: number) => void) {
  let from = 0,
    dy = 0,
    dragged = false
  return {
    onPointerDown: (e: PointerEvent<HTMLDivElement>) => {
      from = e.clientX
      dy = e.clientY
      dragged = false
    },
    onPointerUp: (e: PointerEvent<HTMLDivElement>) => {
      if (Math.abs(e.clientX - from) > 45 && Math.abs(e.clientY - dy) < Math.abs(e.clientX - from)) {
        dragged = true
        select(cycle(index + (e.clientX < from !== ar ? 1 : -1), length))
      }
    },
    onClickCapture: (e: PointerEvent<HTMLDivElement> | React.MouseEvent<HTMLDivElement>) => {
      if (dragged) {
        e.stopPropagation()
        dragged = false
      }
    },
  }
}
function Viewer({
  ar,
  title,
  source,
  close,
  pager,
  children,
}: {
  ar: boolean
  title: string
  source: string
  close: () => void
  pager: ReturnType<typeof controls>
  children: ReactNode
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [zoom, set] = useState(1)
  const sheet = useRef<HTMLDivElement>(null)
  const drag = useRef<number[] | null>(null)
  const inc = (n: number) => set((v) => Math.min(3.5, Math.max(1, v + n)))
  useEffect(() => {
    const el = dialog.current!,
      previous = document.activeElement as HTMLElement
    const top = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    el.showModal()
    return () => {
      el.close()
      document.documentElement.style.overflow = top
      previous?.focus({ preventScroll: true })
    }
  }, [])
  useEffect(() => {
    set(1)
    if (sheet.current) sheet.current.scrollTo(0, 0)
  }, [source])
  useEffect(() => {
    const el = sheet.current!
    el.scrollLeft = (el.scrollWidth - el.clientWidth) * 0.5
    el.scrollTop = (el.scrollHeight - el.clientHeight) * 0.5
  }, [zoom])
  const down = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget
    drag.current = [e.clientX, e.clientY, box.scrollLeft, box.scrollTop]
    box.setPointerCapture(e.pointerId)
  }
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current || zoom === 1) return
    const [x, y, l, t] = drag.current
    e.currentTarget.scrollTo(l + x - e.clientX, t + y - e.clientY)
  }
  function up(e: PointerEvent<HTMLDivElement>) {
    if (
      drag.current &&
      zoom === 1 &&
      Math.abs(e.clientX - drag.current[0]) > 50 &&
      Math.abs(e.clientY - drag.current[1]) < 50
    ) {
      if (e.clientX < drag.current[0] !== ar) pager.next()
      else pager.prev()
    }
    drag.current = null
  }
  return (
    <dialog
      ref={dialog}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === dialog.current) close()
      }}
      data-native
      onKeyDown={(e) => {
        if (e.key === '+' || e.key === '=') inc(0.5)
        if (e.key === '-') inc(-0.5)
        if (e.key === '0') set(1)
        if (zoom === 1 && ['ArrowLeft', 'ArrowRight'].includes(e.key)) {
          e.preventDefault()
          if ((e.key === 'ArrowLeft') === ar) pager.next()
          else pager.prev()
        }
      }}
    >
      <div className="modal">
        <div className="modal-nav">
          <button className="round" aria-label={ar ? 'إغلاق' : 'Close'} onClick={close}>
            <X size={20} />
          </button>
          <div className="zoom">
            <button
              className="round"
              aria-label={ar ? 'تكبير' : 'Zoom in'}
              onClick={() => inc(0.5)}
              disabled={zoom >= 3.5}
            >
              <ZoomIn size={19} />
            </button>
            <button aria-label={ar ? 'الحجم الأصلي' : 'Reset zoom'} onClick={() => set(1)}>
              <bdi>{Math.round(zoom * 100)}%</bdi>
            </button>
            <button
              className="round"
              aria-label={ar ? 'تصغير' : 'Zoom out'}
              onClick={() => inc(-0.5)}
              disabled={zoom === 1}
            >
              <ZoomOut size={19} />
            </button>
          </div>
          {pager.view}
        </div>
        <div
          className="zoom-window"
          dir="ltr"
          tabIndex={0}
          ref={sheet}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onLostPointerCapture={() => (drag.current = null)}
          onDoubleClick={() => set(zoom > 1 ? 1 : 2)}
          style={{ cursor: zoom > 1 ? 'grab' : 'zoom-in', touchAction: zoom > 1 ? 'none' : 'pan-y' }}
        >
          <img
            key={source}
            style={{ width: zoom * 100 + '%', height: zoom * 100 + '%' }}
            src={source}
            alt={title}
            draggable={false}
          />
        </div>
        <div className="viewer-info">
          <div>
            <h3>{title}</h3>
            {children}
          </div>
        </div>
      </div>
    </dialog>
  )
}

function date(lang: Lang, iso: string) {
  return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(iso))
}
export function Certificates({ lang }: { lang: Lang }) {
  const ar = lang === 'ar'
  const [category, filter] = useState('all'),
    [idx, set] = useState(0),
    [open, show] = useState(false)
  const list = certificates.filter((cert) => category === 'all' || category === cert.category)
  const current = list[idx]
  const pager = controls(ar, idx, list.length, set)
  if (!current) return null
  const { title, issuer, date: issued, id, kind } = current
  const meta = (
    <p className="meta">
      {issuer[lang]} <i /> <time dateTime={issued}>{date(lang, issued)}</time>
    </p>
  )
  const download = (
    <a className="text-link" download href={asset('certificates/' + id + '.pdf')}>
      <Download size={17} />
      {ar ? 'تحميل الشهادة' : 'Download PDF'}
    </a>
  )
  return (
    <section id="certificates" className="section showcase">
      <div className="wrap centered" data-enter>
        <div className="eyebrow">{ar ? 'التعلّم المستمر' : 'Continuing education'}</div>
        <h2>
          {ar ? 'شهاداتي' : 'Certificates'} <span>{ar ? 'ودوراتي' : '& courses'}</span>
        </h2>
        <div className="tabs">
          {Object.entries({ all: { ar: 'الكل', en: 'All' }, ...categories })
            .filter(([key]) => key === 'all' || certificates.some((c) => c.category === key))
            .map(([key, name]) => (
              <button
                key={key}
                aria-pressed={key === category}
                onClick={() => {
                  filter(key)
                  set(0)
                }}
              >
                {name[lang]}
              </button>
            ))}
        </div>
      </div>
      <div
        className="gallery"
        {...swipe(ar, idx, list.length, set)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
            e.preventDefault()
            if ((e.key === 'ArrowLeft') === ar) pager.next()
            else pager.prev()
          }
        }}
      >
        {list.map(({ id, title }, i) => {
          let offset = cycle(i - idx, list.length)
          if (offset > list.length / 2) offset -= list.length
          const pos = offset * (ar ? -1 : 1)
          return (
            <button
              key={id}
              className="cert"
              tabIndex={offset === 0 ? 0 : -1}
              aria-label={(i === idx ? (ar ? 'فتح الشهادة، ' : 'View certificate, ') : '') + title[lang]}
              data-position={Math.abs(pos)}
              onClick={() => (i === idx ? show(true) : set(i))}
              style={
                {
                  '--slot': pos,
                  '--dist': Math.abs(pos),
                  zIndex: 10 - Math.abs(pos),
                  visibility: Math.abs(pos) > 2 ? 'hidden' : 'visible',
                } as CSSProperties
              }
            >
              <span className="paper tilt" data-tilt={pos === 0 ? '' : undefined}>
                <img
                  src={asset('certificates/' + id + '-sm.webp')}
                  alt={title[lang]}
                  draggable={false}
                  loading="lazy"
                />
                {pos === 0 && (
                  <span className="open-icon">
                    <Maximize size={21} />
                  </span>
                )}
              </span>
            </button>
          )
        })}
      </div>
      <div className="wrap gallery-details">
        {pager.view}
        <div aria-live="polite" key={id} className="caption">
          <h3>{title[lang]}</h3>
          {meta}
        </div>
        <div className="cert-actions">
          <button className="text-link" onClick={() => show(true)}>
            <Expand size={17} />
            {ar ? 'عرض' : 'View'}
          </button>
          {download}
        </div>
      </div>
      {open && (
        <Viewer
          ar={ar}
          title={title[lang]}
          source={asset('certificates/' + id + '.webp')}
          close={() => show(false)}
          pager={pager}
        >
          {meta}
          <div className="viewer-actions">
            <span>{kind[lang]}</span>
            {download}
          </div>
        </Viewer>
      )}
    </section>
  )
}
function Work({ project, lang, index }: { project: (typeof projects)[number]; lang: Lang; index: number }) {
  const [n, set] = useState(0),
    [open, show] = useState(false)
  const ar = lang === 'ar'
  const { shots, title, tag, description, detail, url, tech, requiresLogin, repo } = project
  const pager = controls(ar, n, shots.length, set)
  const img = asset('projects/' + shots[n].file + '.webp')
  const link = (
    <a className="text-link" href={url} target="_blank" rel="noopener noreferrer">
      <ExternalLink size={18} />
      {ar ? 'زيارة الموقع' : 'Visit site'}
    </a>
  )
  return (
    <article className={'case ' + (index % 2 ? 'reverse' : '')}>
      <div className="device-wrap" {...swipe(ar, n, shots.length, set)}>
        <div className="device">
          <button
            className="tilt device-screen"
            data-tilt
            onClick={() => show(true)}
            aria-label={(ar ? 'معاينة ' : 'View ') + title[lang]}
          >
            <img
              key={img}
              src={img}
              alt={shots[n].label[lang]}
              loading="lazy"
              draggable="false"
              width="1920"
              height="1080"
            />
            <span className="open-icon">
              <Expand size={20} />
            </span>
          </button>
          <div className="chassis" />
        </div>
        <div className="screen-nav">
          {pager.view}
          <span>{shots[n].label[lang]}</span>
        </div>
      </div>
      <div className="work-copy" data-enter="side">
        <span className="work-type">{tag[lang]}</span>
        <h3>{title[lang]}</h3>
        <p>{description[lang]}</p>
        <div className="tech" dir="ltr">
          {tech.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
        <div className="work-actions">
          <button className="pill secondary" onClick={() => show(true)}>
            <Images size={19} />
            {ar ? 'تفاصيل المشروع' : 'Project details'}
          </button>
          {link}
        </div>
        {requiresLogin && (
          <small>
            {ar ? 'الدخول إلى مساحات العمل يتطلّب تسجيل الدخول.' : 'The workspaces require sign-in.'}
          </small>
        )}
      </div>
      {open && (
        <Viewer
          ar={ar}
          title={title[lang] + ' · ' + shots[n].label[lang]}
          source={img}
          close={() => show(false)}
          pager={pager}
        >
          <p>{detail[lang]}</p>
          <div className="viewer-actions">
            {link}
            {repo && (
              <a className="text-link" href={repo} target="_blank" rel="noopener noreferrer">
                <Github size={16} />
                GitHub
              </a>
            )}
          </div>
        </Viewer>
      )}
    </article>
  )
}
export function Projects({ lang }: { lang: Lang }) {
  if (!projects.length) return null
  return (
    <section id="projects" className="section works">
      <div className="wrap">
        <div className="centered" data-enter>
          <div className="eyebrow">{lang === 'ar' ? 'من الفكرة إلى التطبيق' : 'From idea to launch'}</div>
          <h2>
            {lang === 'ar' ? 'مشاريع' : 'Selected'} <span>{lang === 'ar' ? 'مختارة' : 'projects'}</span>
          </h2>
        </div>
        {projects.map((project, i) => (
          <Work project={project} index={i} key={project.id} lang={lang} />
        ))}
      </div>
    </section>
  )
}
