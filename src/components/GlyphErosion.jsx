import { useEffect, useRef } from 'react'
import { gsap, prefersReducedMotion } from '../lib/motion.js'

// Hover effect after the Archives Artifact logo animation (Gunnar Gray): the picture's bright shapes turn
// into a grid of solid cells, and a drifting noise field eats into them. Cells at the eaten edge
// flicker as 0, 1 and * before they go, then the shapes grow back. One cycle is about 6 seconds.
const CELL = 9.5
const MIN_COLUMNS = 56
const MAX_COLUMNS = 170
const CYCLE = 6
const GLYPHS = ['0', '1', '*']
const EDGE = 0.075
const DUST = 0.05
const FADE_IN = 0.3
const SETTLE = 0.7

// Value noise with smooth interpolation: enough for soft drifting blobs, and cheap per cell.
const hash = (x, y, z) => {
  const value = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453
  return value - Math.floor(value)
}
const smooth = (t) => t * t * (3 - 2 * t)
const lerp = (a, b, t) => a + (b - a) * t
function noise(x, y, z) {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const zi = Math.floor(z)
  const u = smooth(x - xi)
  const v = smooth(y - yi)
  const w = smooth(z - zi)
  const corner = (dx, dy, dz) => hash(xi + dx, yi + dy, zi + dz)
  return lerp(
    lerp(lerp(corner(0, 0, 0), corner(1, 0, 0), u), lerp(corner(0, 1, 0), corner(1, 1, 0), u), v),
    lerp(lerp(corner(0, 0, 1), corner(1, 0, 1), u), lerp(corner(0, 1, 1), corner(1, 1, 1), u), v),
    w,
  )
}
const field = (x, y, t) => noise(x * 0.09 + t * 0.35, y * 0.13, t * 0.22) * 0.65 + noise(x * 0.23, y * 0.29 - t * 0.3, t * 0.4 + 7) * 0.35

// Reads the image, cropped the way object-cover crops it, into one sample per cell.
function sampleCells(image, columns, rows, boxWidth, boxHeight) {
  const scale = Math.max(boxWidth / image.naturalWidth, boxHeight / image.naturalHeight)
  const sourceWidth = boxWidth / scale
  const sourceHeight = boxHeight / scale
  const sx = (image.naturalWidth - sourceWidth) / 2
  const sy = (image.naturalHeight - sourceHeight) / 2
  const canvas = document.createElement('canvas')
  canvas.width = columns
  canvas.height = rows
  const context = canvas.getContext('2d', { willReadFrequently: true })
  context.imageSmoothingQuality = 'high'
  context.drawImage(image, sx, sy, sourceWidth, sourceHeight, 0, 0, columns, rows)
  const { data } = context.getImageData(0, 0, columns, rows)

  const light = []
  for (let i = 0; i < columns * rows; i += 1) light.push(data[i * 4] * 0.3 + data[i * 4 + 1] * 0.59 + data[i * 4 + 2] * 0.11)
  const sorted = [...light].sort((a, b) => a - b)
  const low = sorted[Math.floor(sorted.length * 0.2)]
  const high = sorted[Math.floor(sorted.length * 0.985)]
  const cut = low + (high - low) * 0.32

  const average = (pick) => {
    const sum = [0, 0, 0]
    let count = 0
    light.forEach((value, i) => {
      if (!pick(value)) return
      sum[0] += data[i * 4]
      sum[1] += data[i * 4 + 1]
      sum[2] += data[i * 4 + 2]
      count += 1
    })
    return sum.map((channel) => Math.round(channel / Math.max(1, count)))
  }

  const cells = []
  light.forEach((value, i) => {
    if (value < cut) return
    cells.push({ x: i % columns, y: Math.floor(i / columns), shade: Math.min(1, (value - cut) / (high - cut)), seed: hash(i, 3, 9) })
  })
  return {
    cells,
    ground: `rgb(${average((value) => value <= low).join(',')})`,
    // The brightest dots, lifted a quarter of the way to white so the cells read crisp like the reference.
    ink: average((value) => value >= low + (high - low) * 0.85).map((channel) => Math.round(channel + (255 - channel) * 0.25)),
  }
}

function GlyphErosion({ src, trigger }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    if (prefersReducedMotion()) return undefined

    const canvas = canvasRef.current
    const host = trigger.current
    const context = canvas.getContext('2d')
    const image = new Image()
    const state = { active: false, time: 0, amount: 0, shown: 0, running: false, ready: false }
    let grid = null

    const layout = () => {
      if (!image.naturalWidth) return
      const { width, height } = canvas.getBoundingClientRect()
      if (!width || !height) return
      const columns = gsap.utils.clamp(MIN_COLUMNS, MAX_COLUMNS, Math.round(width / CELL))
      const cell = width / columns
      const rows = Math.ceil(height / cell)
      const ratio = Math.min(2, window.devicePixelRatio || 1)
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      grid = { ...sampleCells(image, columns, rows, width, rows * cell), cell, width, height }
      state.ready = true
    }

    const draw = () => {
      const { cells, ground, ink, cell, width, height } = grid
      const t = state.time
      // Erosion breathes in and out over a cycle, scaled by how far the hover has eased in.
      const erosion = (0.5 - 0.5 * Math.cos((t / CYCLE) * Math.PI * 2)) * state.amount
      const threshold = -0.05 + erosion * 0.6
      const beat = Math.floor(t * 7)
      const gap = Math.max(0.6, cell * 0.08)

      context.globalAlpha = 1
      context.fillStyle = ground
      context.fillRect(0, 0, width, height)
      context.font = `600 ${Math.round(cell * 1.02)}px ui-monospace, "SF Mono", Menlo, Consolas, monospace`
      context.textAlign = 'center'
      context.textBaseline = 'middle'

      for (const { x, y, shade, seed } of cells) {
        const value = field(x, y, t)
        const left = x * cell
        const top = y * cell
        const alpha = 0.82 + shade * 0.18

        if (value >= threshold + EDGE) {
          context.globalAlpha = alpha
          context.fillStyle = `rgb(${ink.join(',')})`
          context.fillRect(left + gap / 2, top + gap / 2, cell - gap, cell - gap)
        } else if (value >= threshold || (value >= threshold - DUST && seed < 0.35)) {
          context.globalAlpha = 1
          context.fillStyle = `rgb(${ink.join(',')})`
          context.fillText(GLYPHS[Math.floor(hash(x, y, beat) * GLYPHS.length)], left + cell / 2, top + cell / 2 + cell * 0.04)
        }
      }
    }

    const tick = (_, deltaMs) => {
      const delta = Math.min(0.05, deltaMs / 1000)
      if (state.active) {
        state.shown = Math.min(1, state.shown + delta / FADE_IN)
        state.amount = Math.min(1, state.amount + delta / SETTLE)
      } else {
        state.amount = Math.max(0, state.amount - delta / SETTLE)
        if (state.amount === 0) state.shown = Math.max(0, state.shown - delta / FADE_IN)
      }
      state.time += delta
      canvas.style.opacity = String(state.shown)
      if (state.ready && state.shown > 0) draw()

      if (!state.active && state.shown === 0) {
        gsap.ticker.remove(tick)
        state.running = false
        state.time = 0
      }
    }

    const start = () => {
      state.active = true
      if (!state.running) {
        state.running = true
        gsap.ticker.add(tick)
      }
    }
    const stop = () => {
      state.active = false
    }
    // Mouse: while the pointer is over the band. Touch: a tap turns it on or off.
    const onEnter = (event) => event.pointerType === 'mouse' && start()
    const onLeave = (event) => event.pointerType === 'mouse' && stop()
    const onDown = (event) => {
      if (event.pointerType === 'mouse') return
      if (state.active) stop()
      else start()
    }

    const observer = new ResizeObserver(layout)
    image.onload = () => {
      layout()
      observer.observe(canvas)
    }
    image.src = src
    host.addEventListener('pointerenter', onEnter)
    host.addEventListener('pointerleave', onLeave)
    host.addEventListener('pointerdown', onDown)

    return () => {
      observer.disconnect()
      gsap.ticker.remove(tick)
      host.removeEventListener('pointerenter', onEnter)
      host.removeEventListener('pointerleave', onLeave)
      host.removeEventListener('pointerdown', onDown)
    }
  }, [src, trigger])

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[100.19%] w-full opacity-0" />
}

export default GlyphErosion
