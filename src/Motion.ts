import { useEffect } from 'react'
import type { Lang } from './content/profile'

export function useMotion(lang: Lang, reduced: boolean) {
  useEffect(() => {
    let dispose = () => {},
      stopped = false
    if (reduced || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    import('./transitions').then(({ animate }) => {
      if (!stopped) dispose = animate()
    })
    return () => {
      stopped = true
      dispose()
    }
  }, [lang, reduced])
  useEffect(() => {
    if (reduced || !matchMedia('(pointer:fine)').matches) return
    const ring = document.querySelector<HTMLElement>('.cursor')!
    let current: HTMLElement | null = null,
      previous: HTMLElement | null = null
    function clear() {
      if (current) {
        current.style.translate = ''
        current = null
      }
      if (previous) {
        previous.style.setProperty('--rx', '0deg')
        previous.style.setProperty('--ry', '0deg')
        previous.style.setProperty('--shine', '0')
        previous = null
      }
    }
    function move(e: PointerEvent) {
      if (e.pointerType === 'touch' || !(e.target instanceof Element)) return
      const x = e.clientX,
        y = e.clientY
      ring.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)'
      ring.classList.add('on')
      ring.classList.toggle('point', Boolean(e.target.closest('button,a,canvas,[data-tilt]')))
      const target = e.target.closest<HTMLElement>('[data-mag]')
      const tilt = e.target.closest<HTMLElement>('[data-tilt]')
      if (target !== current || tilt !== previous) clear()
      if (target) {
        current = target
        const b = target.getBoundingClientRect()
        target.style.translate = [
          (x - b.left - b.width * 0.5) * 0.085 + 'px',
          (y - b.top - b.height * 0.5) * 0.19 + 'px',
        ].join(' ')
      }
      if (tilt) {
        previous = tilt
        const b = tilt.getBoundingClientRect()
        const dx = (x - b.left) / b.width,
          dy = (y - b.top) / b.height
        tilt.style.setProperty('--rx', (dy - 0.5) * -16 + 'deg')
        tilt.style.setProperty('--ry', (dx - 0.5) * 16 + 'deg')
        tilt.style.setProperty('--shine', '1')
        tilt.style.setProperty('--sx', dx * 100 + '%')
        tilt.style.setProperty('--sy', dy * 100 + '%')
      }
    }
    function leave() {
      clear()
      ring.classList.remove('on')
    }
    document.addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    window.addEventListener('blur', leave)
    window.addEventListener('scroll', clear, { passive: true })
    return () => {
      leave()
      document.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', leave)
      window.removeEventListener('blur', leave)
      window.removeEventListener('scroll', clear)
    }
  }, [reduced])
}
