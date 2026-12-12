import { lazy, Suspense, useEffect, useRef, useState, Component, type ReactNode } from 'react'
import { makeLedger, type Movement } from './ledger'
const Field = lazy(() => import('./Field'))
class Guard extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}
const limit = (x: number, v = 1) => Math.min(v, Math.max(-v, x))
export default function LedgerView({ ar, reduced }: { ar: boolean; reduced: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const m = useRef<Movement>({ x: 0, y: 0, lift: 0, turn: 0, progress: 0, time: 0, entry: 0 })
  const [gpu, enableGpu] = useState(false),
    [active, setActive] = useState(true)
  useEffect(() => {
    const el = canvas.current!,
      scene = el.parentElement!,
      hero = scene.closest('section')!
    const c = el.getContext('2d')!
    const render = makeLedger(c),
      model = m.current
    const target = { x: 0, y: 0, turn: 0, lift: 0 }
    let visible = true,
      id = 0,
      t0 = performance.now(),
      last = t0,
      startX = 0,
      startY = 0,
      turn = 0,
      lift = 0,
      drag = -1
    let quality = 1
    function draw(now: number) {
      id = 0
      if (!visible || document.hidden) return
      const elapsed = now - last
      const slow = innerWidth < 680
      if (!reduced && elapsed < (slow ? 30 : 15) && drag < 0) {
        schedule()
        return
      }
      last = now
      const dt = Math.min(0.066, elapsed / 1000),
        ease = reduced ? 1 : 1 - Math.exp(-dt * 6.2)
      model.time += reduced ? 0 : dt
      model.entry = reduced ? 1 : 1 - Math.pow(1 - Math.min(1, (now - t0) / 1450), 3)
      model.progress = reduced
        ? 0
        : Math.max(0, Math.min(1, -hero.getBoundingClientRect().top / hero.offsetHeight))
      model.turn += (target.turn - model.turn) * ease
      model.lift += (target.lift - model.lift) * ease
      model.x += (target.x - model.x) * ease
      model.y += (target.y - model.y) * ease
      if (!reduced && drag < 0) {
        target.turn *= 1 - dt * 0.84
        target.lift *= 1 - dt * 0.87
      }
      render(model)
      if (model.entry === 1 && elapsed > 44 && quality > 0.74 && !reduced) {
        if (performance.now() - now > 26) {
          quality *= 0.82
          resize()
        }
      }
      if (!reduced) schedule()
    }
    function schedule() {
      if (!id && visible && !document.hidden) id = requestAnimationFrame(draw)
    }
    function resize() {
      const { width, height } = el.getBoundingClientRect()
      const dpr =
        Math.min(devicePixelRatio, innerWidth < 680 ? 1.55 : 1.8, 1320 / Math.max(width, height)) * quality
      el.width = Math.round(width * dpr)
      el.height = Math.round(height * dpr)
      schedule()
    }
    function move(e: PointerEvent) {
      if (e.pointerId === drag) {
        target.turn = limit(turn + (e.clientX - startX) / 160, 0.85)
        target.lift = limit(lift + (e.clientY - startY) / 128, 0.91)
      }
      if (!reduced) {
        target.x = limit((e.clientX / innerWidth) * 2 - 1)
        target.y = limit((e.clientY / innerHeight) * 2 - 1)
      }
      if (!reduced || e.pointerId === drag) schedule()
    }
    function down(e: PointerEvent) {
      if (e.button !== 0) return
      startX = e.clientX
      startY = e.clientY
      drag = e.pointerId
      turn = model.turn
      lift = model.lift
      el.setPointerCapture(e.pointerId)
    }
    function end() {
      drag = -1
    }
    function key(e: KeyboardEvent) {
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home'].includes(e.key)) return
      e.preventDefault()
      if (e.key === 'Home') target.turn = target.lift = 0
      target.turn = limit(target.turn + (e.key === 'ArrowRight' ? 0.6 : e.key === 'ArrowLeft' ? -0.6 : 0))
      target.lift = limit(target.lift + (e.key === 'ArrowUp' ? -0.5 : e.key === 'ArrowDown' ? 0.5 : 0))
      schedule()
    }
    function state() {
      setActive(visible && !document.hidden)
      schedule()
    }
    const observer = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      state()
    })
    const ro = new ResizeObserver(resize)
    ro.observe(scene)
    observer.observe(scene)
    window.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('visibilitychange', state)
    el.addEventListener('pointerdown', down)
    el.addEventListener('lostpointercapture', end)
    el.addEventListener('keydown', key)
    resize()
    const supportsEffects = matchMedia('(min-width:760px) and (prefers-reduced-motion:no-preference)')
    function refreshEffects() {
      if (reduced || !supportsEffects.matches || navigator.hardwareConcurrency < 4) {
        enableGpu(false)
        return
      }
      try {
        const gl = document
          .createElement('canvas')
          .getContext('webgl2', { failIfMajorPerformanceCaveat: true })
        if (gl) {
          enableGpu(true)
          gl.getExtension('WEBGL_lose_context')?.loseContext()
        }
      } catch {
        /* The vector pipeline stays active. */
      }
    }
    refreshEffects()
    supportsEffects.addEventListener('change', refreshEffects)
    return () => {
      cancelAnimationFrame(id)
      observer.disconnect()
      ro.disconnect()
      supportsEffects.removeEventListener('change', refreshEffects)
      window.removeEventListener('pointermove', move)
      document.removeEventListener('visibilitychange', state)
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('lostpointercapture', end)
      el.removeEventListener('keydown', key)
    }
  }, [reduced])
  return (
    <div className="ledger" dir="ltr">
      {gpu && !reduced && (
        <div className="particles" aria-hidden="true">
          <Guard>
            <Suspense>
              <Field active={active} m={m.current} />
            </Suspense>
          </Guard>
        </div>
      )}
      <canvas
        ref={canvas}
        tabIndex={0}
        role="img"
        className="ledger-drawing"
        aria-label={
          ar
            ? 'مجسم دفتر الحسابات. اسحب أو استخدم مفاتيح الأسهم لتدويره.'
            : '3D ledger. Drag or use the arrow keys to rotate.'
        }
      />
    </div>
  )
}
