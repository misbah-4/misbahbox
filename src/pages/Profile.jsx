import { useRef } from 'react'
import ArrowLink from '../components/ArrowLink.jsx'
import GlyphErosion from '../components/GlyphErosion.jsx'
import { communityLogos, experience, partnerLogos } from '../data/site.js'
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from '../lib/motion.js'

const P = '/images/profile'

const KEY_SRC = `${P}/hero-key.webp`
// Three motions on the key: a slow drift, a light sweep and a press.
const KEY_DRIFT = 4.8
const KEY_SWEEP_EVERY = 3.6
const KEY_PRESS_EVERY = 3.2

function Hero() {
  const scope = useRef(null)

  useGSAP(
    () => {
      if (prefersReducedMotion()) return undefined
      const key = scope.current.querySelector('[data-key]')
      const press = scope.current.querySelector('[data-key-press]')
      const sweep = scope.current.querySelector('[data-key-sweep]')

      const drift = gsap.timeline({ repeat: -1, yoyo: true, defaults: { ease: 'sine.inOut' } })
        .fromTo(key, { y: -5, rotation: -1.5 }, { y: 5, rotation: 1.5, duration: KEY_DRIFT })
      const shine = gsap.timeline({ repeat: -1 })
        .fromTo(sweep, { backgroundPosition: '130% 0' }, { backgroundPosition: '-30% 0', duration: 1.4, ease: 'power2.inOut' })
        .set({}, {}, KEY_SWEEP_EVERY)
      const tap = gsap.timeline({ repeat: -1, delay: 1.2 })
        .to(press, { y: 6, scaleY: 0.965, duration: 0.12, ease: 'power2.in' })
        .to(press, { y: 0, scaleY: 1, duration: 0.45, ease: 'back.out(3)' })
        .set({}, {}, KEY_PRESS_EVERY)

      // Rest while the hero is off screen.
      const visible = ScrollTrigger.create({
        trigger: scope.current,
        start: 'top bottom',
        end: 'bottom top',
        onToggle: (self) => [drift, shine, tap].forEach((motion) => motion.paused(!self.isActive)),
      })
      return () => visible.kill()
    },
    { scope },
  )

  return (
    <section ref={scope} className="relative mx-auto flex min-h-svh max-w-[1512px] flex-col items-center justify-center px-page pb-12 pt-19.5 lg:block lg:h-148.5 lg:min-h-0 lg:pb-0 lg:pt-50">
      <div data-key className="relative mx-auto aspect-[1312/1199] w-[min(58vw,246px)] will-change-transform lg:w-[clamp(160px,16.27vw,246px)]">
        <div data-key-press className="relative size-full origin-bottom">
          <img src={KEY_SRC} alt="Keyboard key" width="246" height="225" className="block size-full" />
          {/* The light band only shows on the key itself, with a faint colour split at its edges like the glass had. */}
          <div
            data-key-sweep
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 mix-blend-screen"
            style={{
              maskImage: `url(${KEY_SRC})`,
              WebkitMaskImage: `url(${KEY_SRC})`,
              maskSize: '100% 100%',
              WebkitMaskSize: '100% 100%',
              backgroundImage:
                'linear-gradient(105deg, transparent 38%, rgba(80,160,255,0.18) 44%, rgba(255,255,255,0.42) 50%, rgba(255,120,200,0.18) 56%, transparent 62%)',
              backgroundSize: '250% 100%',
              backgroundPosition: '130% 0',
            }}
          />
        </div>
      </div>
      <div className="mt-8 flex justify-center lg:absolute lg:inset-x-0 lg:top-127 lg:mt-0">
        <ArrowLink href="https://studione.world">(Building Studione )</ArrowLink>
      </div>
    </section>
  )
}

// The five intro photos, in order. The card flips through them; the last one, the portrait, is its resting state.
const INTRO_IMAGES = [2, 3, 4, 5, 1].map((n) => `${P}/intro-${n}.webp`)
const INTRO_GROW = 1.1
const INTRO_FLIP_BEAT = 0.35
const INTRO_TEXT_GAP = 12

function Intro() {
  const scope = useRef(null)

  useGSAP(
    () => {
      if (prefersReducedMotion()) return undefined

      const content = scope.current.querySelector('[data-intro-content]')
      const card = scope.current.querySelector('[data-intro-card]')
      const heading = scope.current.querySelector('h1')
      const text = scope.current.querySelector('p')
      const layers = gsap.utils.toArray('img', card)
      const show = (active) => layers.forEach((layer, index) => {
        layer.style.visibility = index === active ? 'visible' : 'hidden'
      })
      const flipThroughImages = (vars) => {
        const steps = { index: 0 }

        return gsap.to(steps, {
          index: layers.length,
          duration: layers.length * INTRO_FLIP_BEAT,
          ease: `steps(${layers.length})`,
          repeat: -1,
          onUpdate: () => show(Math.floor(steps.index) % layers.length),
          ...vars,
        })
      }
      const media = gsap.matchMedia()

      // Desktop: the words start together and the growing card pushes them apart.
      media.add('(min-width: 768px)', () => {
        // The content holds still on screen while the dark panel's edge rises to uncover it.
        gsap.fromTo(
          content,
          { y: () => -scope.current.offsetHeight },
          {
            y: 0,
            ease: 'none',
            scrollTrigger: { trigger: scope.current, start: 'top bottom', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true },
          },
        )

        const middle = card.getBoundingClientRect().left + card.getBoundingClientRect().width / 2
        const steps = { index: 0 }
        const flip = flipThroughImages({ paused: true })
        let inView = true
        let grown = false
        // Watch the section, not the card: the card rides in the scrolling content, which would offset its range.
        const viewport = ScrollTrigger.create({
          trigger: scope.current,
          start: 'top bottom',
          end: 'bottom top',
          onToggle: (self) => {
            inView = self.isActive
            if (grown) flip.paused(!inView)
          },
        })

        show(0)
        gsap.set(card, { scale: 0 })
        gsap.set(heading, { x: middle - INTRO_TEXT_GAP - heading.getBoundingClientRect().right })
        gsap.set(text, { x: middle + INTRO_TEXT_GAP - text.getBoundingClientRect().left })

        gsap
          .timeline({ scrollTrigger: { trigger: scope.current, start: 'center 70%', once: true } })
          .to(card, { scale: 1, duration: INTRO_GROW, ease: 'power3.inOut' }, 0)
          .to([heading, text], { x: 0, duration: INTRO_GROW, ease: 'power3.inOut' }, 0)
          .to(steps, {
            index: layers.length - 1,
            duration: INTRO_GROW,
            ease: `steps(${layers.length - 1})`,
            onUpdate: () => show(Math.round(steps.index)),
          }, 0)
          .call(() => {
            grown = true
            flip.paused(!inView)
          })

        return () => {
          viewport.kill()
          flip.kill()
          show(layers.length - 1)
        }
      })

      // Phones: the card keeps its size and cuts through the images while in view.
      media.add('(max-width: 767.98px)', () => {
        gsap.from([heading, card, text], {
          autoAlpha: 0,
          y: 24,
          duration: 0.8,
          ease: 'power3.out',
          stagger: 0.08,
          scrollTrigger: { trigger: scope.current, start: 'top 80%', once: true },
        })

        flipThroughImages({
          scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', toggleActions: 'play pause resume pause' },
        })

        return () => show(layers.length - 1)
      })

      return () => media.revert()
    },
    { scope },
  )

  return (
    <section ref={scope} className="@container relative z-10 overflow-hidden bg-night text-white">
      <div data-intro-content className="relative mx-auto flex max-w-[1512px] flex-col items-center gap-8 px-page py-20 [--u:min(100cqw/1512,0.8px)] md:block md:h-[calc(var(--u)*760)] md:p-0">
        <h1 className="text-h1 font-medium leading-[1.28] tracking-[0.16px] md:absolute md:left-[calc(var(--u)*256)] md:top-[calc(var(--u)*302)] md:whitespace-nowrap md:text-[calc(var(--u)*48)]">
          Hi, I’m <em className="font-normal">Misbah</em>
        </h1>
        <div data-intro-card role="img" aria-label="Portfolio page preview" className="relative h-64.75 w-55 overflow-hidden rounded-[2.5px] md:absolute md:left-[calc(var(--u)*600)] md:top-[calc(var(--u)*176)] md:h-[calc(var(--u)*347)] md:w-[calc(var(--u)*295)]">
          {INTRO_IMAGES.map((src, index) => (
            <img key={src} src={src} alt="" className={`absolute inset-0 size-full object-cover ${index === INTRO_IMAGES.length - 1 ? '' : 'invisible'}`} />
          ))}
        </div>
        <p className="max-w-80 text-center text-lead leading-[1.3] md:max-w-96.5 md:leading-[1.2] tracking-[0.01em] text-[#f5f5f5] md:absolute md:left-[calc(var(--u)*959)] md:top-[calc(var(--u)*289)] md:w-[calc(var(--u)*386)] md:max-w-none md:text-left md:text-[calc(var(--u)*28)]">
          I’m a product designer and developer. I turn early ideas into products people find easy to use.
        </p>
      </div>
    </section>
  )
}

const FOCUS_TEXT_ZOOM = 1.25
const FOCUS_SENTENCE = 'I care about how things look, how they work, and why people need them.'
const FOCUS_SEGMENTS = [
  { text: 'I care about how things ', first: true },
  { text: 'look', first: true, italic: true },
  { text: ', how they ' },
  { text: 'work,', emphasis: true },
  { text: ' and ' },
  { text: 'why', lift: true },
  { text: ' people ' },
  { text: 'need them.', last: true },
]
const FOCUS_LETTERS = FOCUS_SEGMENTS.flatMap(({ text, ...kind }) => [...text].map((char) => ({ char, ...kind })))
const FOCUS_BOLD_REACH = 2.5
const FOCUS_MEDIUM_REACH = 4.5
const FOCUS_LIFT_REACH = 5
const FOCUS_HEAD_LEAD = 5
const FOCUS_PHONE_DIM = 0.45
const FOCUS_RECAP = ['look,', 'work,', 'why']
const FOCUS_LAST_START = FOCUS_LETTERS.findIndex(({ last }) => last)
const RECAP_LINE_DELAY = 0.2
const RECAP_LINE_ERASE = 0.6
const FOCUS_START = { head: -FOCUS_HEAD_LEAD, open: 0, stack: 0, erase: 0 }

const focusBounds = (key, left, widths) => {
  const indexes = FOCUS_LETTERS.flatMap(({ char, [key]: match }, index) => (match && char !== ' ' ? [index] : []))
  const start = indexes[0]
  const end = indexes[indexes.length - 1]
  return (left[start] + left[end] + widths[end]) / 2
}

function Focus() {
  const section = useRef(null)
  const reduced = prefersReducedMotion()

  useGSAP(
    () => {
      if (reduced) return undefined

      const frame = section.current.querySelector('[data-focus-frame]')
      const heading = section.current.querySelector('h2')
      const track = section.current.querySelector('[data-focus-track]')
      const letters = gsap.utils.toArray('[data-focus-letter]')
      const fillScreen = () => Math.max(1, window.innerHeight / section.current.offsetHeight)
      const toCentre = () => section.current.offsetHeight / 2 - (heading.offsetTop + heading.offsetHeight / 2)
      const last = FOCUS_LETTERS.length - 1
      const recap = section.current.querySelector('[data-focus-recap]')
      const recapLines = gsap.utils.toArray('[data-focus-recap-line]').map((line) => gsap.utils.toArray(line.children))
      const state = { ...FOCUS_START }
      const drawn = letters.map(() => ({}))
      const metrics = { left: [], widths: [], firstCentre: 0, lastCentre: 0, ready: false }
      let cancelled = false
      let phone = false

      const render = () => {
        if (!metrics.ready) return

        const { left, widths, firstCentre, lastCentre } = metrics
        const head = state.head
        const index = gsap.utils.clamp(0, last, head)
        const lower = Math.floor(index)
        const upper = Math.min(last, lower + 1)
        const headX = gsap.utils.interpolate(left[lower] + widths[lower] / 2, left[upper] + widths[upper] / 2, index - lower)
        const camera = gsap.utils.clamp(firstCentre, lastCentre, headX)
        const scale = Number(gsap.getProperty(heading, 'scale')) || 1
        const edge = window.innerWidth * 0.46

        track.style.transform = `translate3d(${-camera}px, 0, 0)`

        letters.forEach((letter, i) => {
          const kind = FOCUS_LETTERS[i]
          const reach = Math.abs(i - head)
          const read = i < head
          let weight = kind.first && !read ? 500 : kind.last && read ? 500 : kind.emphasis && read ? 700 : 400
          if (reach <= FOCUS_BOLD_REACH) weight = 700
          else if (reach <= FOCUS_MEDIUM_REACH) weight = Math.max(weight, 500)
          if (phone) weight = kind.emphasis ? 700 : 500
          if (kind.italic) weight = 400

          // Phones show the highlight with opacity, since changing font weight forces layout.
          let highlight = 1
          if (phone && !read) highlight = FOCUS_PHONE_DIM
          if (phone && reach <= FOCUS_MEDIUM_REACH) highlight = 1

          const distance = Math.abs(left[i] + widths[i] / 2 - camera) * scale
          const inWindow = 1 - gsap.utils.clamp(0, 1, (distance - edge * 0.62) / (edge * 0.38))
          const stays = (kind.first && head < 8) || (kind.last && head > last - 8)
          const opacity = stays ? 1 : Math.round(state.open * inWindow * highlight * 100) / 100
          const lift = kind.lift ? Math.round(Math.max(0, 1 - reach / FOCUS_LIFT_REACH) * 18) / 100 : 0

          const was = drawn[i]
          if (was.weight !== weight) letter.style.fontWeight = String((was.weight = weight))
          if (was.opacity !== opacity) letter.style.opacity = String((was.opacity = opacity))
          if (was.lift !== lift) letter.style.transform = `translateY(${-(was.lift = lift)}em)`
        })
      }

      // The recap stacks from the bottom up, then each line is cut away letter by letter.
      const renderRecap = () => {
        recapLines.forEach((line, row) => {
          const shown = state.stack > recapLines.length - 1 - row
          const erased = gsap.utils.clamp(0, 1, (state.erase - row * RECAP_LINE_DELAY) / RECAP_LINE_ERASE)
          line.forEach((letter, column) => {
            const opacity = shown && column / line.length >= erased ? '1' : '0'
            if (letter.style.opacity !== opacity) letter.style.opacity = opacity
          })
        })
      }

      // Each letter box is locked at Medium so the heavier and lighter cuts never shift the line.
      const measure = () => {
        letters.forEach((letter) => {
          letter.style.width = ''
          letter.style.fontWeight = ''
        })
        drawn.forEach((was) => delete was.weight)
        const size = parseFloat(getComputedStyle(track).fontSize)
        letters.forEach((letter) => {
          letter.dataset.width = letter.getBoundingClientRect().width / Number(gsap.getProperty(heading, 'scale')) / size
        })
        letters.forEach((letter) => {
          letter.style.width = `${letter.dataset.width}em`
        })
        metrics.left = letters.map((letter) => letter.offsetLeft)
        metrics.widths = letters.map((letter) => letter.offsetWidth)
        metrics.firstCentre = focusBounds('first', metrics.left, metrics.widths)
        metrics.lastCentre = focusBounds('last', metrics.left, metrics.widths)
        recap.style.left = `${metrics.left[FOCUS_LAST_START]}px`
        metrics.ready = true
        render()
      }

      document.fonts.ready.then(() => {
        if (!cancelled) measure()
      })

      const media = gsap.matchMedia()

      // Grows to fill the screen, reads along the sentence, then returns to its own size.
      media.add('(min-width: 768px)', () => {
        phone = false
        Object.assign(state, FOCUS_START)
        measure()

        gsap
          .timeline({
            defaults: { ease: 'power2.inOut' },
            onUpdate: () => {
              render()
              renderRecap()
            },
            scrollTrigger: {
              trigger: section.current,
              start: 'center center',
              end: '+=375%',
              pin: true,
              scrub: true,
              invalidateOnRefresh: true,
              onRefresh: measure,
            },
          })
          .to(frame, { scaleY: fillScreen, duration: 1 }, 0)
          .to(heading, { scale: FOCUS_TEXT_ZOOM, y: toCentre, duration: 1 }, 0)
          .to(state, { open: 1, duration: 0.4, ease: 'none' }, 1)
          .to(state, { head: last + FOCUS_HEAD_LEAD, duration: 5.6, ease: 'none' }, 1)
          .to(state, { open: 0, duration: 0.4, ease: 'none' }, 6.6)
          .to(state, { stack: FOCUS_RECAP.length, duration: 0.6, ease: 'none' }, 7)
          .to(state, { erase: 1, duration: 0.6, ease: 'none' }, 7.7)
          .to(frame, { scaleY: 1, duration: 1 }, 8.3)
          .to(heading, { scale: 1, y: 0, duration: 1 }, 8.3)
      })

      // Phones: CSS sticky holds the line, so only the letters follow the scroll.
      media.add('(max-width: 767.98px)', () => {
        phone = true
        Object.assign(state, FOCUS_START)
        measure()

        gsap
          .timeline({
            defaults: { ease: 'none' },
            onUpdate: render,
            scrollTrigger: { trigger: section.current, start: 'top top', end: 'bottom 200%', scrub: 0.3, invalidateOnRefresh: true, onRefresh: measure },
          })
          .to(state, { open: 1, duration: 0.4 }, 0)
          .to(state, { head: last + FOCUS_HEAD_LEAD, duration: 5 }, 0)
          .to(state, { open: 0, duration: 0.4 }, 4.8)
      })

      return () => {
        cancelled = true
        media.revert()
      }
    },
    { scope: section },
  )

  return (
    <section ref={section} className={`relative z-20 flex justify-center overflow-x-clip px-page text-white ${reduced ? 'py-24' : 'h-[320svh]'} md:h-auto md:pb-[clamp(120px,22vw,334px)] md:pt-[clamp(80px,16.67vw,252px)]`}>
      <div data-focus-frame className="absolute inset-x-0 bottom-0 top-0 bg-night" />
      {reduced ? (
        <h2 className="relative w-full max-w-194.25 text-center text-display font-medium leading-[1.28] tracking-[-0.006em]">{FOCUS_SENTENCE}</h2>
      ) : (
        <div className="sticky top-0 flex h-svh w-full items-center justify-center md:static md:h-auto md:items-start">
        <h2 aria-label={FOCUS_SENTENCE} className="relative h-[1.28em] w-full max-w-194.25 text-[28px] font-medium md:text-display leading-[1.28] tracking-[-0.006em] will-change-transform">
          <span data-focus-track aria-hidden="true" className="absolute left-1/2 top-0 flex w-max whitespace-pre will-change-transform">
            {FOCUS_LETTERS.map(({ char, italic, first }, index) => (
              <span key={index} data-focus-letter className={`inline-block text-center ${italic ? 'italic' : ''}`} style={{ opacity: first ? 1 : 0 }}>
                {char}
              </span>
            ))}
            <span data-focus-recap className="absolute bottom-full flex flex-col items-start leading-none">
              {FOCUS_RECAP.map((line) => (
                <span key={line} data-focus-recap-line className="flex">
                  {[...line].map((char, index) => (
                    <span key={index} style={{ opacity: 0 }}>
                      {char}
                    </span>
                  ))}
                </span>
              ))}
            </span>
          </span>
        </h2>
        </div>
      )}
    </section>
  )
}

const PHILOSOPHY_GAP = '3.8495em'
const OPEN_IMAGE = { duration: 0.7, ease: 'power3.inOut' }

function Philosophy() {
  const scope = useRef(null)

  useGSAP(
    () => {
      if (prefersReducedMotion()) return undefined

      const scrollTrigger = { trigger: '[data-philosophy]', start: 'top 70%', toggleActions: 'play none none reverse' }
      const media = gsap.matchMedia()

      // From 640px the lines are fixed, so the words can part around the opening picture.
      media.add('(min-width: 640px)', () => {
        gsap
          .timeline({ scrollTrigger })
          .fromTo('[data-philosophy-gap]', { width: 0 }, { width: PHILOSOPHY_GAP, ...OPEN_IMAGE }, 0)
          .fromTo('[data-philosophy-image]', { width: 0, right: 0 }, { width: '2.73em', right: '0.56em', ...OPEN_IMAGE }, 0)
      })

      // Below that the lines wrap freely, so only the picture opens and the words hold still.
      media.add('(max-width: 639.98px)', () => {
        gsap.fromTo('[data-philosophy-image]', { clipPath: 'inset(0 50%)' }, { clipPath: 'inset(0 0%)', ...OPEN_IMAGE, scrollTrigger })
      })

      return () => media.revert()
    },
    { scope },
  )

  // On phones Philosophy rises over the pinned Focus line. It overlaps Focus by a full screen; Collaboration
  // and Community follow it above Focus too, so the line stays pinned until they have covered the whole screen.
  return (
    <section ref={scope} className="flex flex-col items-center px-4 py-26 max-md:relative max-md:z-30 max-md:bg-page max-md:motion-safe:-mt-[100svh] md:px-page md:py-24 lg:h-158.25 lg:py-0 lg:pt-50.25">
      <p data-reveal data-philosophy className="w-full max-w-[15.48em] text-center text-[20px] md:text-h1 md:-translate-x-[8.5px] leading-[1.53] tracking-normal text-fg">
        Everything I make starts with{' '}
        <br className="max-sm:hidden" />
        <span className="relative whitespace-pre font-script">
          minimalism
          <span data-philosophy-gap className="inline-block" style={{ width: PHILOSOPHY_GAP }} />
          <img data-philosophy-image src={`${P}/philosophy.webp`} alt="" className="absolute right-[0.56em] top-0 h-[1.625em] w-[2.73em] max-w-none object-cover" />
        </span>
        <wbr />
        so people{' '}
        <br className="max-sm:hidden" />
        only see what matters.
      </p>
      <p data-reveal className="mt-8 text-base-lg leading-6 text-muted md:mt-18">(Design Philosophy)</p>
    </section>
  )
}

// Logo sizes follow gsap.com's brand wall: on desktop each logo is 0.75x its Figma size (about 80 to 130px wide,
// like GSAP's) with wide gaps; on phones they sit in a grid and each fits a 70px-wide cell, as GSAP's do.

function LogoGrid({ rows, phoneColumns = 3 }) {
  const columns = phoneColumns === 2 ? 'grid-cols-2' : 'grid-cols-3'
  return (
    <div className={`mx-auto grid max-w-85 ${columns} items-center justify-items-center gap-x-6 gap-y-8 md:flex md:max-w-none md:flex-wrap md:justify-center md:gap-x-20 md:gap-y-10`}>
      {rows.map((row, index) => [
        index > 0 && <span key={`break-${index}`} aria-hidden="true" className="hidden md:block md:basis-full" />,
        ...row.map(({ src, alt, height }) => (
          <img
            key={alt}
            loading="lazy"
            src={src}
            alt={alt}
            style={{ '--logo-h': `${height}px` }}
            className="h-[calc(var(--logo-h)*0.6)] w-auto max-w-[70px] object-contain md:h-[calc(var(--logo-h)*0.75)] md:max-w-none"
          />
        )),
      ])}
    </div>
  )
}

function Collaboration() {
  return (
    <section className="bg-void px-page pt-24 text-white max-md:relative max-md:z-30 md:pt-30 lg:pt-40">
      <div data-reveal className="flex justify-center">
        {[1, 2, 3, 4].map((n) => (
          <img loading="lazy" decoding="async" key={n} src={`${P}/avatar-${n}.webp`} alt="" width="59" height="59" className="-ml-1.5 size-9 first:ml-0 md:-ml-2 md:size-12" />
        ))}
      </div>
      <p data-reveal className="mx-auto mt-6 max-w-103.25 text-center text-body-lg tracking-[-0.01em] md:mt-7">
        Teams I’ve worked with
      </p>
      <div data-reveal className="mt-10 lg:mt-16">
        <LogoGrid rows={partnerLogos} />
      </div>
    </section>
  )
}

const BOOKS_ALT = 'A row of books: DIY, Principles of Design, 2021–2026, About Me, Product Engineering, Skill Book and My Design Journey'

// The book stack, then the roles, newest first.
function Journey() {
  return (
    <section className="bg-void px-page pt-16 text-white max-md:relative max-md:z-30 lg:pt-45">
      <img data-reveal loading="lazy" src={`${P}/books.svg`} alt={BOOKS_ALT} width="320" height="247" className="mx-auto block w-44 md:w-80 lg:w-[320px] lg:translate-x-[8px]" />
      <h2 className="sr-only">Experience</h2>
      {/* Same scale as Home's side projects: body-lg at 1.4 leading, 1px dividers with my-3.25 around them. */}
      <ul className="mx-auto mt-12 max-w-293 divide-y divide-[#272727] lg:mt-20">
        {experience.map(({ role, company, date, current }) => (
          <li data-reveal key={role} className="flex items-start justify-between gap-6 py-3.25 text-body-lg leading-[1.4] first:pt-0 last:pb-0">
            <div className="flex flex-col">
              <h3 className="font-medium">{role}</h3>
              <p>{company}</p>
            </div>
            <p className={`shrink-0 uppercase ${current ? 'text-white' : 'text-[#737373]'}`}>{date}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Community() {
  return (
    // Desktop spacing is Figma's, in px: 128 above the stickers ("image 94", 165 x 67), 32 to the line and 187 below
    // the logos to the green band. The line to logos gap matches Teams I’ve worked with.
    <section className="bg-void px-page pb-20 pt-24 text-white max-md:relative max-md:z-30 lg:pb-[187px] lg:pt-[128px]">
      <img data-reveal loading="lazy" src={`${P}/community-stickers.webp`} alt="" width="165" height="67" className="mx-auto block h-auto w-28 md:w-[165px]" />
      <h2 data-reveal className="mx-auto mt-8 max-w-103.25 text-center text-body-lg tracking-[-0.01em] lg:mt-[32px]">
        Communities I’ve built with
      </h2>
      <div data-reveal className="mt-10 lg:mt-16">
        <LogoGrid rows={[communityLogos]} phoneColumns={2} />
      </div>
    </section>
  )
}

const HOBBIES_ALT = 'Things I enjoy outside design: a game controller, a potion bottle, a puzzle piece, a ring and a football boot, drawn in green dots'

// The green band from Figma: the dotted drawing darkens the green, with a soft light wash on top. The wave stripes are left out on purpose;
// the ground is an unlit dot matrix, baked into hobbies.webp around the icons (hobbies-ground.webp is the same ground without icons).
// The 1512 x 515 composition covers the band, so it crops at the sides instead of stretching on wide screens.
// Where the pointer (or a finger) is, the icons erode into 0, 1 and * and grow back once it moves on.
function Hobbies() {
  const section = useRef(null)

  return (
    <section ref={section} className="relative isolate h-[min(34.06vw,515px)] overflow-hidden bg-[#6aeb8f] max-md:z-30">
      <div className="absolute left-1/2 top-1/2 aspect-[1512/515] w-[max(100%,calc(min(34.06vw,515px)*1512/515))] -translate-x-1/2 -translate-y-1/2 bg-[#6aeb8f]">
        <img loading="lazy" src={`${P}/hobbies.webp`} alt={HOBBIES_ALT} width="2132" height="738" className="absolute inset-x-0 top-0 h-[100.19%] w-full object-cover mix-blend-darken" />
        <GlyphErosion src={`${P}/hobbies.webp`} groundSrc={`${P}/hobbies-ground.webp`} trigger={section} />
        <div className="absolute inset-x-0 top-0 h-[100.19%] bg-[#108131] opacity-28 mix-blend-soft-light" />
      </div>
    </section>
  )
}

function Profile() {
  return (
    <>
      <Hero />
      <Intro />
      <div className="bg-night">
        <Focus />
      </div>
      <Philosophy />
      <Collaboration />
      <Journey />
      <Community />
      <Hobbies />
    </>
  )
}

export default Profile
