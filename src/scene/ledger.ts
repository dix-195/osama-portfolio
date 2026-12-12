import { Group, Matrix4, OrthographicCamera, Vector3 } from 'three-core'

export type Movement = {
  x: number
  y: number
  turn: number
  lift: number
  progress: number
  time: number
  entry: number
}
type Ink = CanvasRenderingContext2D
type P = { x: number; y: number }
type Paint = string | CanvasGradient
type Stops = [number, string][]
const tau = Math.PI * 2
const dot = (x: number, y: number) => ({ x, y })
const clamp = (n: number) => Math.min(1, Math.max(0, n))
function gradient(c: Ink, a: P, b: P, stops: Stops) {
  const g = c.createLinearGradient(a.x, a.y, b.x, b.y)
  stops.forEach(([s, color]) => g.addColorStop(s, color))
  return g
}
function inkPath(c: Ink, p: P[], color: Paint, thickness = 0, close = false) {
  c.beginPath()
  c.moveTo(p[0].x, p[0].y)
  for (let i = 1; i < p.length; i++) c.lineTo(p[i].x, p[i].y)
  if (close) c.closePath()
  if (!thickness) {
    c.fillStyle = color
    c.fill()
  } else {
    c.strokeStyle = color
    c.lineWidth = thickness
    c.stroke()
  }
}
function glow(c: Ink, p: P, r: number, color: string, alpha = 1, aspect = 1) {
  c.save()
  c.translate(p.x, p.y)
  c.scale(1, aspect)
  c.globalCompositeOperation = 'lighter'
  c.globalAlpha *= alpha
  const g = c.createRadialGradient(0, 0, 0, 0, 0, r)
  g.addColorStop(0, color)
  g.addColorStop(0.28, color + '69')
  g.addColorStop(1, color + '00')
  c.fillStyle = g
  c.fillRect(-r, -r, r * 2, r * 2)
  c.restore()
}
function pin(c: Ink, p: P, r: number, fill: string) {
  c.beginPath()
  c.arc(p.x, p.y, r, 0, tau)
  c.fillStyle = fill
  c.fill()
}
function rounded(c: Ink, x: number, y: number, w: number, h: number, r: number, fill: Paint) {
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  c.fillStyle = fill
  c.fill()
}
// Stream the projected 3D faces directly to a 2D vector surface. Orthographic
// projection allows an affine map for each individual plane, including its engraving.
export function makeLedger(c: Ink) {
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.01, 100)
  const stack = new Group(),
    glyph = new Group()
  const vertex = new Vector3(),
    matrix = new Matrix4(),
    vp = new Matrix4()
  camera.position.z = 14
  const project = (x: number, y: number, z: number) => {
    const v = vertex.set(x, y, z).applyMatrix4(matrix)
    return dot(v.x, -v.y)
  }
  function face(o: P, u: P, v: P) {
    c.save()
    c.transform(u.x - o.x, u.y - o.y, v.x - o.x, v.y - o.y, o.x, o.y)
  }
  function sheet(y: number) {
    face(project(0, y, 0), project(1, y, 0), project(0, y, 1))
  }
  const silver: Stops = [
    [0, '#7994c5'],
    [0.032, '#ecf7ff'],
    [0.08, '#a1b2cf'],
    [0.19, '#4f617e'],
    [0.25, '#16223b'],
    [0.335, '#627799'],
    [0.365, '#142449'],
    [0.38, '#80afff'],
    [0.389, '#fafcff'],
    [0.414, '#7e97b5'],
    [0.45, '#293854'],
    [0.54, '#020918'],
    [0.63, '#374966'],
    [0.79, '#8292ad'],
    [0.85, '#d2eaff'],
    [0.93, '#47618d'],
    [0.98, '#accbff'],
    [1, '#384a6e'],
  ]
  const edge: Stops = [
    [0, '#f0f9ff'],
    [0.1, '#617baf'],
    [0.21, '#3a699d'],
    [0.31, '#98cdff'],
    [0.42, '#e4f5ff'],
    [0.53, '#568add'],
    [0.68, '#a1c6ff'],
    [0.8, '#ffffff'],
    [0.9, '#5287ff'],
    [1, '#cffaff'],
  ]
  const blue: Stops = [
    [0, '#498eff'],
    [0.035, '#b6f3ff'],
    [0.07, '#276cff'],
    [0.2, '#073cfd'],
    [0.32, '#0283ff'],
    [0.375, '#0ba2ff'],
    [0.4, '#bbf8ff'],
    [0.428, '#005dfd'],
    [0.61, '#002add'],
    [0.8, '#1075fe'],
    [0.945, '#055bff'],
    [1, '#bcefff'],
  ]
  let yaw = 0.64,
    light = 0,
    tick = 0
  function contour(w: number, d: number, h: number, r: number) {
    const p: P[] = []
    for (let k = 0; k < 4; k++) {
      const x = (k === 0 || k === 3 ? 1 : -1) * (w / 2 - r)
      const z = (k === 0 || k === 1 ? 1 : -1) * (d / 2 - r)
      for (let j = 0; j <= 12; j++) {
        const a = (k + j / 12) * Math.PI * 0.5
        p.push(project(x + Math.cos(a) * r, h, z + Math.sin(a) * r))
      }
    }
    return p
  }
  function slab(
    y: number,
    depth: number,
    w: number,
    d: number,
    r: number,
    side: Stops,
    top: Stops,
    trim: Stops,
    edgeWidth: number,
  ) {
    const a = contour(w, d, y, r),
      b = contour(w, d, y - depth, r)
    const l = a.reduce((i, v, j) => (v.x < a[i].x ? j : i), 0)
    const q = a.reduce((i, v, j) => (v.x > a[i].x ? j : i), 0)
    const from = a[q].x - a[l].x
    const mid = clamp((project(-w * 0.5 + r * 0.4, y, d * 0.5 - r * 0.4).x - a[l].x) / from)
    const adjust = (t: number) => (t < 0.39 ? (t * mid) / 0.39 : mid + ((t - 0.39) * (1 - mid)) / 0.61)
    const col = (s: Stops) => {
      const grad = c.createLinearGradient(a[l].x, 0, a[q].x, 0)
      s.forEach(([f, co]) => grad.addColorStop(clamp(adjust(f) + light * Math.sin(f * tau) * 0.027), co))
      return grad
    }
    const front = (ring: P[]) => (q <= l ? ring.slice(q, l + 1) : ring.slice(q).concat(ring.slice(0, l + 1)))
    const lower = front(b),
      upper = front(a)
    inkPath(c, [...upper, ...lower.slice().reverse()], col(side))
    inkPath(c, lower, col(trim), edgeWidth * 0.65)
    const surf = gradient(c, a[32], a[6], top)
    inkPath(c, a, surf)
    inkPath(c, a, col(trim), edgeWidth, true)
    inkPath(c, upper, col(trim), edgeWidth * 1.35)
  }
  const metal: Stops = [
    [0, '#18274a'],
    [0.23, '#324870'],
    [0.59, '#0e1b34'],
    [1, '#090f1a'],
  ]
  const onyx: Stops = [
    [0, '#3764ab'],
    [0.1, '#253d64'],
    [0.3, '#080f1f'],
    [0.36, '#151f39'],
    [0.39, '#5679b1'],
    [0.43, '#121e3a'],
    [0.63, '#050f25'],
    [0.87, '#14264b'],
    [1, '#4774bf'],
  ]
  function base(y: number, kind: number) {
    const electric = kind === 1,
      w = 4.72,
      d = 3.66
    const e = electric ? blue : edge
    const h = electric ? 0.2 : 0.26
    sheet(y - h - 0.06)
    glow(c, dot(0, 0), 3.3, electric ? '#0047ff' : '#002bff', 0.48, 0.73)
    c.restore()
    slab(y - h + 0.03, 0.036, w - 0.04, d - 0.04, 0.32, onyx, metal, e, 0.015)
    slab(y - 0.044, h - 0.07, w, d, 0.32, electric ? blue : kind === 2 ? onyx : silver, metal, e, 0.018)
    if (!electric) {
      const sep = contour(w + 0.002, d + 0.002, y - h + 0.058, 0.32)
      const right = sep.reduce((i, v, j) => (v.x > sep[i].x ? j : i), 0)
      const left = sep.reduce((i, v, j) => (v.x < sep[i].x ? j : i), 0)
      inkPath(
        c,
        right < left ? sep.slice(right, left + 1) : sep.slice(right).concat(sep.slice(0, left + 1)),
        '#020819a0',
        0.013,
      )
    }
    const surface: Stops = electric
      ? [
          [0, '#1c6eff'],
          [0.18, '#154dff'],
          [0.6, '#0325bd'],
          [0.84, '#004ffc'],
          [1, '#2bb8ff'],
        ]
      : kind === 2
        ? [
            [0, '#1d3666'],
            [0.21, '#101c39'],
            [0.55, '#07122d'],
            [0.76, '#113671'],
            [1, '#173f85'],
          ]
        : [
            [0, '#112143'],
            [0.49, '#070f2d'],
            [0.71, '#0027a4'],
            [1, '#137aff'],
          ]
    slab(y, 0.05, w - 0.025, d - 0.025, 0.31, electric ? blue : silver, surface, e, 0.016)
    inkPath(c, contour(w - 0.21, d - 0.21, y + 0.001, 0.245), electric ? '#8deaff' : '#7abaffaa', 0.009, true)
    sheet(y + 0.002)
    c.beginPath()
    c.roundRect(-2.27, -1.74, 4.54, 3.48, 0.24)
    c.clip()
    const xlight = 0.14 * Math.sin(tick * 0.56) + light * 0.31
    const glare = gradient(c, dot(-2.15 + xlight, 1.15), dot(1.8 + xlight, -0.45), [
      [0, '#2675f02a'],
      [0.24, '#2c7bff00'],
      [0.49, '#4f98ff33'],
      [0.5, '#5198ff13'],
      [0.67, '#9ee3ff00'],
      [0.89, '#c5e5ff22'],
      [1, '#74cdff02'],
    ])
    c.fillStyle = glare
    c.fillRect(-2.4, -1.9, 4.8, 3.8)
    if (kind !== 2) {
      rounded(c, -2.14, -1.6, 4.28, 3.2, 0.2, '#02061d')
      glow(c, dot(0, 0), 3.8, '#0047ff', kind === 0 ? 0.27 : 0.74, 0.78)
      for (let k = 0; k < 60; k++) {
        const x = -2.02 + k * 0.068
        c.fillStyle = k % 5 === 0 ? '#7cd6ff' : '#4593ff'
        c.fillRect(x, 1.61, 0.012, k % 5 === 0 ? 0.08 : 0.045)
      }
    } else {
      for (let j = -10; j <= 10; j++) {
        const x = j * 0.215
        inkPath(c, [dot(x, -1.56), dot(x, 1.56)], '#70b4ff39', 0.006)
        if (Math.abs(j) <= 7) inkPath(c, [dot(-2.16, x), dot(2.16, x)], '#78bbff44', 0.006)
      }
      for (let j = -7; j <= 7; j += 2)
        for (let k = -9; k <= 9; k += 2) pin(c, dot(k * 0.215, j * 0.215), 0.012, '#93ceffaa')
      glow(c, dot(0.25, 0.25), 2.55, '#004dff', 0.39, 0.51)
      for (let k = 0; k < 4; k++) {
        const x = k % 2 === 0 ? -2.08 : 2.08,
          z = k < 2 ? -1.53 : 1.53
        pin(c, dot(x, z), 0.057, '#010819')
        pin(c, dot(x, z), 0.031, '#9cc8ff')
      }
      // Engraved ledger rows
      c.font = '600 .106px monospace'
      c.fillStyle = '#99ccff'
      c.textAlign = 'left'
      ;['Σ  0x0A', '+ 0101', '− 0011'].forEach((s, i) => c.fillText(s, -1.92, 0.96 + i * 0.18))
      for (let k = 0; k < 3; k++) {
        c.fillStyle = k === 1 ? '#8cdfff' : '#4378c9'
        c.fillRect(1.42, 0.97 + k * 0.17, 0.52 - k * 0.09, 0.04)
      }
    }
    c.restore()
    if (electric) {
      for (let j = 0; j < 10; j++) {
        glow(c, project(-2.05 + (4.1 * j) / 9, y - 0.066, 1.83), 0.99, '#002cff', 0.42, 0.64)
        glow(c, project(-2.36, y - 0.07, 1.48 - (2.96 * j) / 9), 0.99, '#003aff', 0.36, 0.64)
      }
      inkPath(c, [project(-2.02, y - 0.064, 1.835), project(2.02, y - 0.064, 1.835)], '#8beaff', 0.016)
      glow(c, project(-2.26, y - 0.08, 1.755), 0.49, '#007cff', 0.85)
    } else {
      face(project(0, y, 1.832), project(1, y, 1.832), project(0, y - 1, 1.832))
      for (let j = 0; j < 24; j++) {
        const x = -0.55 + j * 0.043
        c.fillStyle = kind === 2 ? '#7590ba' : '#1b3049'
        c.fillRect(x, 0.094, 0.014, 0.07)
      }
      for (let j = 0; j < 3; j++) {
        const p = dot(-1.7 + j * 0.16, 0.134)
        pin(c, p, 0.05, '#000714')
        pin(c, p, 0.027, '#40bfff')
        glow(c, p, 0.18, '#005fff', 0.95)
      }
      c.restore()
      face(project(-2.361, y, 0), project(-2.361, y, 1), project(-2.361, y - 1, 0))
      for (let j = 0; j < 15; j++) {
        c.fillStyle = '#050c22'
        c.fillRect(-1.23 + j * 0.058, 0.087, 0.029, 0.085)
      }
      rounded(c, 0.2, 0.108, 0.83, 0.039, 0.018, '#090d1d')
      rounded(c, 0.21, 0.113, 0.34 + Math.sin(tick) * 0.12, 0.028, 0.01, '#3c99ff')
      c.restore()
    }
  }

  function bar(x: number, y: number, z: number, h: number, i: number) {
    const w = 0.427,
      d = 0.55
    const X = x - w / 2,
      Z = z + d / 2
    const lighter = i === 5
    const side = gradient(c, project(X, y + h, Z - d), project(x + w / 2, y, Z), [
      [0, '#8ccaff'],
      [0.18, '#4684f3'],
      [0.4, '#104dd9'],
      [0.82, '#002583'],
      [1, '#0055e6'],
    ])
    const front = gradient(c, project(x, y + h, Z), project(x, y, Z), [
      [0, lighter ? '#adf0ff' : '#6fb9ff'],
      [0.12, lighter ? '#64cfff' : '#5194ff'],
      [0.39, '#1564ff'],
      [0.74, '#0634d8'],
      [1, '#112aa0'],
    ])
    const a = project(X, y, Z),
      b = project(X, y + h, Z),
      d1 = project(x + w / 2, y + h, Z),
      e = project(X, y + h, Z - d)
    const left = [a, project(X, y, Z - d), e, b]
    const right = [a, b, d1, project(x + w / 2, y, Z)]
    inkPath(c, left, side)
    inkPath(c, right, front)
    face(b, project(X + 1, y + h, Z), project(X, y + h - 1, Z))
    const g = gradient(c, dot(0, 0), dot(w, 0.012), [
      [0, '#bfedffae'],
      [0.04, '#bbdeff61'],
      [0.16, '#deffff12'],
      [0.56, '#eef8ff2b'],
      [0.588, '#95d6ff0a'],
      [0.91, '#0448b966'],
      [0.99, '#bcdfff83'],
    ])
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    for (let j = 0.125; j < h - 0.01; j += 0.084) {
      c.fillStyle = '#cdeaff72'
      c.fillRect(0.032, j, 0.037, 0.008)
    }
    c.restore()
    inkPath(c, left, '#4e9aff', 0.012, true)
    inkPath(c, right, '#94dcffc9', 0.012, true)
    const top = [e, b, d1, project(X + w, y + h, Z - d)]
    inkPath(
      c,
      top,
      gradient(c, e, d1, [
        [0, '#4a93ff'],
        [0.57, '#cffaff'],
        [1, '#89bdff'],
      ]),
    )
    inkPath(c, top, '#e1f8ff', 0.016, true)
    inkPath(
      c,
      [b, a],
      gradient(c, b, a, [
        [0, '#ffffff'],
        [0.75, '#75adff'],
        [1, '#537aff'],
      ]),
      0.017,
    )
    glow(c, b, 0.39, '#007bff', 0.55)
    glow(c, a, 0.65, '#004dff', 0.6, 0.45)
  }

  function glyph3(
    type: 'code' | 'percent' | 'plus',
    x: number,
    y: number,
    size: number,
    spin: number,
    offset: number,
  ) {
    glyph.rotation.set(
      0.23 + Math.sin(tick * 0.6 + offset) * 0.27,
      Math.cos(tick * 0.52 + offset) * 0.4 + 0.27,
      spin + Math.cos(0.7 * tick + offset) * 0.09,
    )
    glyph.position.set(x, -y + 0.085 * Math.cos(tick * 0.8 + offset), 0.3)
    glyph.scale.setScalar(size)
    glyph.updateMatrixWorld(true)
    matrix.multiplyMatrices(vp, glyph.matrixWorld)
    const p1 = project(-0.34, 0.55, 0.13),
      p2 = project(0.45, -0.51, 0.13)
    for (let i = 15; i >= 0; i--) {
      const z = 0.13 - i * 0.018
      const p = project(0, 0, z)
      face(p, project(1, 0, z), project(0, -1, z))
      c.beginPath()
      if (type === 'code') {
        for (const a of [-1, 1]) {
          c.moveTo(a * 0.49, -0.4)
          c.lineTo(a * 0.985, -0.02)
          c.lineTo(a * 0.985, 0.064)
          c.lineTo(a * 0.49, 0.43)
          c.lineTo(a * 0.49, 0.201)
          c.lineTo(a * 0.777, 0.013)
          c.lineTo(a * 0.49, -0.175)
          c.closePath()
        }
        c.moveTo(0.065, -0.59)
        c.lineTo(0.268, -0.59)
        c.lineTo(-0.065, 0.59)
        c.lineTo(-0.268, 0.59)
        c.closePath()
      } else if (type === 'percent') {
        for (const a of [-1, 1]) {
          for (const r of [0.254, 0.108]) {
            c.moveTo(a * 0.303 + r, a * 0.304)
            c.arc(a * 0.303, a * 0.304, r, 0, tau)
          }
        }
        c.moveTo(0.29, -0.54)
        c.lineTo(0.5, -0.54)
        c.lineTo(-0.29, 0.54)
        c.lineTo(-0.5, 0.54)
        c.closePath()
      } else {
        const points = [
          [-0.14, -0.49],
          [0.14, -0.49],
          [0.14, -0.14],
          [0.49, -0.14],
          [0.49, 0.14],
          [0.14, 0.14],
          [0.14, 0.49],
          [-0.14, 0.49],
          [-0.14, 0.14],
          [-0.49, 0.14],
          [-0.49, -0.14],
          [-0.14, -0.14],
        ]
        points.forEach(([x, y]) => c.lineTo(x, y))
        c.closePath()
      }
      c.restore()
      c.fillStyle = gradient(
        c,
        p1,
        p2,
        i === 0
          ? [
              [0, '#eefaff'],
              [0.27, '#8eabda'],
              [0.52, '#eaf3ff'],
              [0.7, '#99adcf'],
              [1, '#376ec4'],
            ]
          : [
              [0, '#051537'],
              [0.27, '#32558f'],
              [0.48, '#879dcb'],
              [0.56, '#123368'],
              [0.82, '#020c28'],
              [1, '#4274db'],
            ],
      )
      c.fill('evenodd')
      if (i === 0 || i === 15) {
        c.lineWidth = 0.01
        c.strokeStyle = i === 0 ? '#c4e6ff' : '#4d9dff'
        c.stroke()
      }
    }
  }
  return (m: Movement) => {
    const { x, y, turn, lift, progress, time, entry } = m
    tick = time
    const w = c.canvas.width,
      h = c.canvas.height
    const unit = Math.min(w / 7.95, h / 6.95)
    c.setTransform(unit, 0, 0, unit, w * 0.5, h * 0.51)
    c.clearRect(-w / unit, -h / unit, (w * 2) / unit, (h * 2) / unit)
    c.lineCap = 'round'
    c.lineJoin = 'round'
    camera.position.x = x * 0.19
    camera.position.y = -y * 0.12
    camera.lookAt(0, 0, 0)
    camera.updateMatrixWorld()
    vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    yaw = 0.655 + 0.07 * Math.sin(tick * 0.54) + turn * 0.6 + x * 0.13 + 0.4 * progress - 0.27 * (1 - entry)
    light = turn * 0.71 + x * 0.89 + Math.sin(tick * 0.8) * 0.3
    stack.rotation.set(
      0.465 + y * 0.095 + lift * 0.18 + 0.23 * progress + 0.12 * (1 - entry),
      Math.min(1.43, Math.max(0.15, yaw)),
      x * 0.035 + progress * 0.22,
    )
    stack.position.y = 0.082 * Math.sin(tick * 1.02) - 0.06 + 0.18 * progress
    stack.updateMatrixWorld(true)
    matrix.multiplyMatrices(vp, stack.matrixWorld)
    const split = 0.8 * progress + 1.05 * (1 - entry)
    const top = 0.24 + split,
      mid = -0.47,
      bot = -1.16 - split
    glow(c, project(0, bot - 0.43, 0), 3.9, '#0644fb', 0.37, 0.46)
    base(bot, 0)
    base(mid, 1)
    base(top, 2)
    const heights = [0.44, 0.79, 0.59, 1.2, 1.02, 1.77].map(
      (v, i) =>
        v *
        (0.91 + 0.07 * Math.sin(tick * 1.2 + i * 1.75) + 0.11 * (i % 2 ? x : -x)) *
        (0.05 + 0.95 * clamp(entry * 1.37 - i * 0.068)),
    )
    sheet(top + 0.01)
    for (let i = 0; i < 6; i++) {
      const x = i * 0.602 - 1.5
      c.fillStyle = '#549aff2a'
      c.fillRect(x - 0.212, -0.06, 0.424, 0.72)
      glow(c, dot(x, 0.03), 0.68, '#033fff', 0.9, 1.52)
    }
    c.restore()
    for (let i = 5; i >= 0; i--) bar(i * 0.602 - 1.5, top, -0.34, heights[i], i)
    const points = heights.map((v, i) => project(i * 0.602 - 1.5, top + v * 0.88 + 0.14, 0.57))
    const wire = [
      project(-1.95, top + 0.075, 0.57),
      ...points,
      project(1.84, top + heights[5] * 1.1 + 0.21, 0.57),
    ]
    inkPath(c, wire, '#0055ff60', 0.128)
    inkPath(c, wire, '#25caffb3', 0.064)
    inkPath(c, wire, '#e4ffff', 0.025)
    points.forEach((p) => {
      glow(c, p, 0.36, '#009aff', 0.8)
      pin(c, p, 0.077, '#0874e5')
      pin(c, p, 0.056, '#e9ffff')
      pin(c, p, 0.027, '#7affff')
    })
    const t = (tick * 1.68) % (wire.length - 1),
      j = Math.floor(t),
      a = wire[j],
      b = wire[j + 1]
    glow(c, dot(a.x + (b.x - a.x) * (t - j), a.y + (b.y - a.y) * (t - j)), 0.3, '#9afaff', 0.75)
    const direction = progress * 0.6 + (1 - entry) * 0.6
    glyph3('code', -1.96 + x * 0.26 - direction, -2.12 + y * 0.17, 0.62, 0.22, 2)
    glyph3('percent', 2.82 + x * 0.15 + direction, 2.02 + y * 0.16, 0.7, -0.23, 4)
    glyph3('plus', -2.97 + x * 0.15, 1.94 + direction, 0.44, 0.27, 1)
  }
}
