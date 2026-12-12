import { useState, useEffect, useRef } from 'react'
import { Languages, MapPin, Flag } from 'lucide-react'
import type { Lang } from './content/profile'
import { profile as p, study } from './content/profile'
function Landscape({ reduced }: { reduced: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const el = ref.current!,
      c = el.getContext('2d')!
    let frame = 0,
      time = 0,
      active = false,
      x = 0,
      y = 0,
      u = 0,
      v = 0,
      t = 0
    const paint = (now: number) => {
      if (!active) return
      if (!reduced) frame = requestAnimationFrame(paint)
      if (now - t < 40 && !reduced) return
      t = now
      u += (x - u) * 0.08
      v += (y - v) * 0.08
      time += reduced ? 0 : 0.0135
      const w = el.width,
        h = el.height
      c.clearRect(0, 0, w, h)
      const g = c.createLinearGradient(0, h * 0.14, w, h * 0.86)
      g.addColorStop(0, '#045beb')
      g.addColorStop(0.42, '#79caff')
      g.addColorStop(0.55, '#327aff')
      g.addColorStop(1, '#1742cc')
      c.strokeStyle = g
      c.lineWidth = 1.05
      c.lineJoin = 'round'
      const points: number[][][] = []
      for (let row = 0; row < 42; row++) {
        const z = row / 41
        const arr: number[][] = []
        for (let col = 0; col <= 104; col++) {
          const a = col / 104,
            b = a * 8 + time * 0.7 + u,
            q = z * 5 - time * 0.53
          const ht =
            Math.sin(3 * a + 0.4) *
            (0.175 * Math.sin(b + q + v) +
              0.125 * Math.cos(1.75 * b - q * 0.67) +
              0.03 * Math.cos(3 * q + b * 2.3))
          const sx = (a - 0.5) * (0.84 + z * 0.24) + 0.5 + (z - 0.5) * u * 0.11
          const sy = 0.27 + 0.55 * z + ht + v * 0.08 * z
          arr.push([sx * w, sy * h])
        }
        points.push(arr)
      }
      points.forEach((line, j) => {
        c.beginPath()
        line.forEach(([xx, yy], k) => {
          c.lineTo(xx, yy)
          if (j && k % 3 === 0) {
            c.moveTo(xx, yy)
            c.lineTo(points[j - 1][k][0], points[j - 1][k][1])
            c.moveTo(xx, yy)
          }
        })
        c.globalAlpha = 0.12 + 0.78 * Math.sin((j / 42) * Math.PI)
        c.stroke()
        for (let k = j % 4; k < line.length; k += 8) {
          const p = line[k]
          c.fillStyle = '#ffffff'
          c.fillRect(p[0], p[1], 2.05, 2.05)
        }
      })
    }
    const io = new IntersectionObserver(([e]) => {
      active = e.isIntersecting
      cancelAnimationFrame(frame)
      if (active) paint(performance.now())
    })
    const pointer = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      x = (e.clientX - r.left) / r.width - 0.5
      y = (e.clientY - r.top) / r.height - 0.5
    }
    io.observe(el)
    el.addEventListener('pointermove', pointer)
    return () => {
      io.disconnect()
      cancelAnimationFrame(frame)
      el.removeEventListener('pointermove', pointer)
    }
  }, [reduced])
  return (
    <div className="landscape" aria-hidden="true" dir="ltr">
      <div className="map-shape">
        <canvas width="1024" height="784" ref={ref} />
        <i>∑</i>
        <i>f(x)</i>
        <i>√x</i>
        <i>01</i>
        <i>{'{ }'}</i>
      </div>
    </div>
  )
}
export function About({ lang, reduced }: { lang: Lang; reduced: boolean }) {
  const ar = lang === 'ar'
  return (
    <section id="about" className="section wrap about">
      <Landscape reduced={reduced} />
      <div className="story" data-enter="side">
        <div className="eyebrow">{ar ? 'من أنا' : 'About me'}</div>
        <h2>
          {ar ? 'بين الأرقام' : 'Between numbers'} <span>{ar ? 'والتقنية' : 'and technology'}</span>
        </h2>
        <p>{p.about[lang]}</p>
        <p>{p.bio[lang]}</p>
        <div className="facts">
          <span>
            <MapPin />
            {p.city[lang]}
          </span>
          <span>
            <Flag />
            {p.nationality[lang]}
          </span>
          <span>
            <Languages />
            {p.languages[lang]}
          </span>
        </div>
      </div>
    </section>
  )
}
export function Counter({ end, precision = 0 }: { end: number; precision?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const el = ref.current!
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      const t = performance.now()
      function paint(now: number) {
        const done = Math.min(1, Math.max(0, (now - t) / 1150))
        el.textContent = (end * (1 - (1 - done) ** 3)).toFixed(precision)
        if (done < 1) frame = requestAnimationFrame(paint)
      }
      frame = requestAnimationFrame(paint)
    })
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [end, precision])
  return <span ref={ref}>{end.toFixed(precision)}</span>
}
export function Journey({ lang }: { lang: Lang }) {
  const ar = lang === 'ar'
  const [pos, set] = useState(0)
  const track = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = track.current!,
      entries = Array.from(el.querySelectorAll('article'))
    function update() {
      const top = el.getBoundingClientRect().top
      if (top > window.innerHeight || top < -el.offsetHeight) return
      const amount = window.innerHeight * 0.48 - top
      const index = entries.filter((a) => a.offsetTop < amount + 40).length - 1
      set(Math.max(index, 0))
      el.style.setProperty('--travel', Math.max(0, Math.min(amount, entries.at(-1)!.offsetTop)) + 'px')
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [lang])
  return (
    <section id="journey" className="section journey">
      <div className="wrap journey-grid">
        <div className="waypoint">
          <div className="eyebrow">{ar ? 'رحلتي التعليمية' : 'Education'}</div>
          <h2>
            {ar ? 'من الثانوية' : 'From school'} <span>{ar ? 'إلى الجامعة' : 'to university'}</span>
          </h2>
          <div key={study[pos].year} className="year-art" aria-hidden="true">
            {study[pos].year}
          </div>
        </div>
        <div className="track" ref={track}>
          {study.map((event, i) => (
            <article key={i} className={i === pos ? 'here' : i < pos ? 'past' : ''}>
              <div data-enter="side">
                <div className="track-year">
                  <time>{event.year}</time>
                  {event.now && <small>{ar ? 'الآن' : 'Current'}</small>}
                </div>
                <h3>{event.label[lang]}</h3>
                <p>{event.text[lang]}</p>
                {event.grade && (
                  <strong dir="ltr" className="grade">
                    <Counter end={p.grade} precision={2} />%
                  </strong>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
