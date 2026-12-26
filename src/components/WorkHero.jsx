import { useRef } from 'react'
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from '../lib/motion.js'

// A paper pencil turns once, cuts to a paper cursor that turns once, cuts to a vector shape, then it all repeats.
// Hard cuts, like the skater and "hello" on Home. The sheets hold one full turn each, nine frames to a row.
const COLUMNS = 9
const FRAME_TIME = 0.06
const SHAPE_HOLD = 1.4
const SHEETS = [
  { name: 'pencil', frames: 46, width: 360, height: 393 },
  { name: 'cursor', frames: 71, width: 360, height: 355 },
]
const TURNS = SHEETS.map(({ frames }) => frames * FRAME_TIME)
const LOOP = TURNS[0] + TURNS[1] + SHAPE_HOLD

// Anchor points on the shape. The rings take the page colour, so they read as gaps in both themes.
const ANCHORS = [[76, 82], [213, 81.5], [211, 132], [237, 198.5], [299, 195], [153, 281], [237, 343], [299, 344]]

function VectorShape() {
  return (
    <svg viewBox="55 68 260 291" fill="none" className="block max-h-full w-full text-ink">
      <path fill="currentColor" d="M68 71H213.5C213.5 132 236 194 309 195V352.5H286C250 349 222 328 183 304C148 283 126 266 110 243C81 203 68 150 68 71Z" />
      <path stroke="currentColor" strokeWidth="5" d="M69 218L153 281" />
      <circle cx="69" cy="218" r="11" fill="currentColor" />
      <g fill="currentColor" strokeWidth="3.5" className="stroke-page">
        {ANCHORS.map(([cx, cy]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="12.5" />
        ))}
      </g>
    </svg>
  )
}

export default function WorkHero({ className = '' }) {
  const scope = useRef(null)

  useGSAP(
    () => {
      if (prefersReducedMotion()) return undefined

      const scenes = gsap.utils.toArray('[data-scene]', scope.current)
      const sheets = gsap.utils.toArray('img', scope.current)
      let elapsed = 0
      let scene = 0
      let frame = 0
      let ready = false
      let cancelled = false

      // Hold on the first frame until both sheets can be drawn, so no cut lands on an empty picture.
      Promise.all(sheets.map((sheet) => sheet.decode())).then(
        () => {
          ready = !cancelled
        },
        () => {},
      )

      const visible = ScrollTrigger.create({ trigger: scope.current, start: 'top bottom', end: 'bottom top' })

      const tick = (_time, deltaTime) => {
        if (!ready || !visible.isActive) return
        elapsed = (elapsed + deltaTime / 1000) % LOOP

        const nextScene = elapsed < TURNS[0] ? 0 : elapsed < TURNS[0] + TURNS[1] ? 1 : 2
        const nextFrame = nextScene === 2 ? 0 : Math.floor((elapsed - (nextScene ? TURNS[0] : 0)) / FRAME_TIME)
        if (nextScene === scene && nextFrame === frame) return

        if (nextScene < 2) {
          const index = Math.min(nextFrame, SHEETS[nextScene].frames - 1)
          sheets[nextScene].style.left = `${-100 * (index % COLUMNS)}%`
          sheets[nextScene].style.top = `${-100 * Math.floor(index / COLUMNS)}%`
        }
        if (nextScene !== scene) scenes.forEach((element, index) => {
          element.style.visibility = index === nextScene ? 'visible' : 'hidden'
        })
        scene = nextScene
        frame = nextFrame
      }

      gsap.ticker.add(tick)
      return () => {
        cancelled = true
        gsap.ticker.remove(tick)
        visible.kill()
      }
    },
    { scope },
  )

  return (
    <div ref={scope} aria-hidden="true" className={`relative ${className}`}>
      {SHEETS.map(({ name, width, height }, index) => (
        <div key={name} data-scene className="absolute inset-0 flex items-center" style={{ visibility: index ? 'hidden' : 'visible' }}>
          <div className="relative w-full overflow-hidden" style={{ aspectRatio: `${width} / ${height}` }}>
            <img src={`/images/work/hero-${name}.webp`} alt="" className="absolute left-0 top-0 max-w-none" style={{ width: `${COLUMNS * 100}%` }} />
          </div>
        </div>
      ))}
      <div data-scene className="absolute inset-0 flex items-center" style={{ visibility: 'hidden' }}>
        <VectorShape />
      </div>
    </div>
  )
}
