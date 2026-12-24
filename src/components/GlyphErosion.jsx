import { useEffect, useRef } from 'react'
import { gsap, prefersReducedMotion } from '../lib/motion.js'

// Hover effect after the Archives Artifact logo animation (Gunnar Gray), applied only where the pointer is.
// A soft touch: the picture keeps its own look, and just under the pointer a few of its dots, on the icons
// and on the dot matrix around them, turn into 0, 1 and *, thinning out to a speckled edge. The spot settles back almost as soon as the pointer moves on.
const CELL = 9.5
const MIN_COLUMNS = 56
const MAX_COLUMNS = 170
const RADIUS = 44
const RECOVER = 0.35
const GLYPHS = ['0', '1', '*']

const hash = (x, y, z) => {
  const value = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453
  return value - Math.floor(value)
}
const smooth = (t) => t * t * (3 - 2 * t)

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
    return `rgb(${sum.map((channel) => Math.round(channel / Math.max(1, count))).join(',')})`
  }

  // Every cell reacts: the icons' bright cells in their own ink, the dot matrix around them in a dimmer green.
  const cut = low + (high - low) * 0.3
  const cells = light.map((value, i) => ({ index: i, x: i % columns, y: Math.floor(i / columns), seed: hash(i, 3, 9), icon: value >= cut }))
  return {
    cells,
    cover: { scale, sx, sy },
    // Eaten cells show the band behind the shape: the ground picture if there is one, else its average colour.
    ground: average((value) => value <= low),
    ink: average((value) => value >= low + (high - low) * 0.8),
    dim: average((value) => value >= low + (high - low) * 0.35 && value <= low + (high - low) * 0.6),
  }
}

function GlyphErosion({ src, groundSrc, trigger }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    if (prefersReducedMotion()) return undefined

    const canvas = canvasRef.current
    const host = trigger.current
    const context = canvas.getContext('2d')
    const image = new Image()
    const groundImage = new Image()
    const pointer = { x: 0, y: 0, inside: false }
    let grid = null
    let heat = null
    let time = 0
    let running = false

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
      grid = { ...sampleCells(image, columns, rows, width, rows * cell), columns, rows, cell, width, height }
      heat = new Float32Array(columns * rows)
    }

    // Warms the cells around the pointer; the warmth fades on its own once the pointer leaves the spot.
    const warm = () => {
      const { columns, rows, cell } = grid
      const reach = RADIUS / cell
      const cx = pointer.x / cell
      const cy = pointer.y / cell
      for (let y = Math.max(0, Math.floor(cy - reach)); y <= Math.min(rows - 1, Math.ceil(cy + reach)); y += 1) {
        for (let x = Math.max(0, Math.floor(cx - reach)); x <= Math.min(columns - 1, Math.ceil(cx + reach)); x += 1) {
          const distance = Math.hypot(x + 0.5 - cx, y + 0.5 - cy) / reach
          if (distance >= 1) continue
          const value = smooth(1 - distance)
          const index = y * columns + x
          if (value > heat[index]) heat[index] = value
        }
      }
    }

    const draw = () => {
      const { cells, cover, ground, ink, dim, cell, width, height } = grid
      const backdrop = groundImage.complete && groundImage.naturalWidth ? groundImage : null
      const beat = Math.floor(time * 7)
      context.clearRect(0, 0, width, height)
      context.font = `600 ${Math.round(cell * 1.02)}px ui-monospace, "SF Mono", Menlo, Consolas, monospace`
      context.textAlign = 'center'
      context.textBaseline = 'middle'

      for (const { index, x, y, seed, icon } of cells) {
        const warmth = heat[index]
        if (warmth < 0.02) continue
        // Each cell has its own fixed threshold, so the edge is speckled rather than a smooth, drifting blob.
        if (warmth < 0.25 + seed * 0.6) continue

        const left = x * cell
        const top = y * cell
        // Overlap neighbours by half a pixel so no seams show between eaten cells.
        if (backdrop) {
          const size = (cell + 1) / cover.scale
          context.drawImage(backdrop, cover.sx + (left - 0.5) / cover.scale, cover.sy + (top - 0.5) / cover.scale, size, size, left - 0.5, top - 0.5, cell + 1, cell + 1)
        } else {
          context.fillStyle = ground
          context.fillRect(left - 0.5, top - 0.5, cell + 1, cell + 1)
        }
        context.fillStyle = icon ? ink : dim
        context.fillText(GLYPHS[Math.floor(hash(x, y, beat) * GLYPHS.length)], left + cell / 2, top + cell / 2 + cell * 0.04)
      }
    }

    const tick = (_, deltaMs) => {
      if (!grid) return
      const delta = Math.min(0.05, deltaMs / 1000)
      time += delta
      let warmCells = 0
      for (let i = 0; i < heat.length; i += 1) {
        if (heat[i] > 0) {
          heat[i] = Math.max(0, heat[i] - delta / RECOVER)
          if (heat[i] > 0) warmCells += 1
        }
      }
      if (pointer.inside) warm()
      draw()

      if (!pointer.inside && warmCells === 0) {
        context.clearRect(0, 0, grid.width, grid.height)
        gsap.ticker.remove(tick)
        running = false
      }
    }

    const run = () => {
      if (running || !grid) return
      running = true
      gsap.ticker.add(tick)
    }
    const aim = (event) => {
      const rect = canvas.getBoundingClientRect()
      pointer.x = event.clientX - rect.left
      pointer.y = event.clientY - rect.top
      pointer.inside = true
      run()
    }
    const leave = () => {
      pointer.inside = false
    }
    const lift = (event) => event.pointerType !== 'mouse' && leave()

    const observer = new ResizeObserver(layout)
    image.onload = () => {
      layout()
      observer.observe(canvas)
    }
    image.src = src
    if (groundSrc) groundImage.src = groundSrc
    // Mouse and pen follow the pointer; a touch erodes where the finger lands and moves.
    host.addEventListener('pointermove', aim)
    host.addEventListener('pointerdown', aim)
    host.addEventListener('pointerleave', leave)
    host.addEventListener('pointerup', lift)
    host.addEventListener('pointercancel', leave)

    return () => {
      observer.disconnect()
      gsap.ticker.remove(tick)
      host.removeEventListener('pointermove', aim)
      host.removeEventListener('pointerdown', aim)
      host.removeEventListener('pointerleave', leave)
      host.removeEventListener('pointerup', lift)
      host.removeEventListener('pointercancel', leave)
    }
  }, [src, groundSrc, trigger])

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[100.19%] w-full" />
}

export default GlyphErosion
