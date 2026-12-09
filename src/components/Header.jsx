import { useEffect, useRef, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { nav, site } from '../data/site.js'
import { setScrollLocked } from '../lib/motion.js'
import { openTalk } from './TalkDialog.jsx'
import ThemeToggle from './ThemeToggle.jsx'

const link = 'leading-[1.4] transition-opacity duration-200 hover:opacity-60'
const reveal = 'block transition-transform duration-[250ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none'
const menuRow = 'block overflow-hidden text-[40px] leading-[1.25] tracking-[-0.02em]'
const footerCell = 'flex h-18 items-center justify-center text-[16px]'
const MENU_LINK_STAGGER = 40
const MENU_LINK_DELAY = 80
const MENU_BREAKPOINT = '(min-width: 768px)'
const SCROLL_THRESHOLD = 8
const ALWAYS_VISIBLE_ZONE = 80
const HEADER_CENTRE_Y = 32
const DARK_BELOW = 128

const LIGHT_PAGE = { color: 'rgb(250, 250, 250)', dark: false }
const DARK_PAGE = { color: 'rgb(18, 18, 18)', dark: true }
const pageBackground = () => (document.documentElement.classList.contains('dark') ? DARK_PAGE : LIGHT_PAGE)

// Finds the first solid background behind the header, ignoring pictures.
function backgroundBehindHeader(header) {
  const stack = document.elementsFromPoint(window.innerWidth / 2, HEADER_CENTRE_Y)

  for (const element of stack) {
    if (header.contains(element) || element.tagName === 'IMG' || element.tagName === 'CANVAS') continue
    const color = getComputedStyle(element).backgroundColor
    const channels = color.match(/^rgba?\(([^)]+)\)/)?.[1].split(/[ ,/]+/).map(Number)
    if (!channels || (channels.length > 3 && channels[3] < 0.5)) continue
    const [red, green, blue] = channels
    return { color: `rgb(${red}, ${green}, ${blue})`, dark: 0.299 * red + 0.587 * green + 0.114 * blue < DARK_BELOW }
  }

  return pageBackground()
}

function MenuIcon({ open }) {
  const line = 'absolute left-1/2 top-1/2 -ml-2.5 -mt-[0.75px] h-[1.5px] w-5 bg-current transition-transform duration-300 ease-out'

  return (
    <>
      <span className={`${line} ${open ? 'rotate-45' : '-translate-y-0.75'}`} />
      <span className={`${line} ${open ? '-rotate-45' : 'translate-y-0.75'}`} />
    </>
  )
}

function Header() {
  const [open, setOpen] = useState(false)
  const [scrolledAway, setScrolledAway] = useState(false)
  const [behind, setBehind] = useState(pageBackground)
  const headerRef = useRef(null)

  // Slides away while scrolling down and returns as soon as the visitor scrolls up.
  useEffect(() => {
    let last = window.scrollY
    let queued = false

    const checkBackground = () => {
      queued = false
      const next = backgroundBehindHeader(headerRef.current)
      setBehind((now) => (now.color === next.color ? now : next))
    }
    const queueBackgroundCheck = () => {
      if (queued) return
      queued = true
      requestAnimationFrame(checkBackground)
    }

    const onScroll = () => {
      queueBackgroundCheck()
      const current = window.scrollY
      const moved = current - last
      if (Math.abs(moved) < SCROLL_THRESHOLD) return
      setScrolledAway(moved > 0 && current > ALWAYS_VISIBLE_ZONE)
      last = current
    }

    queueBackgroundCheck()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', queueBackgroundCheck)
    window.addEventListener('themechange', queueBackgroundCheck)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', queueBackgroundCheck)
      window.removeEventListener('themechange', queueBackgroundCheck)
    }
  }, [])

  const setMenu = (next) => {
    setScrollLocked(next)
    setOpen(next)
  }

  // Let's Talk opens the booking form. The mailto link stays as the fallback without JavaScript.
  const goToContact = (event) => {
    event.preventDefault()
    setMenu(false)
    openTalk()
  }

  useEffect(() => {
    if (!open) return undefined

    const close = () => {
      setScrollLocked(false)
      setOpen(false)
    }
    const onKeyDown = (event) => {
      if (event.key === 'Escape') close()
    }
    const desktop = window.matchMedia(MENU_BREAKPOINT)

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('popstate', close)
    desktop.addEventListener('change', close)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('popstate', close)
      desktop.removeEventListener('change', close)
    }
  }, [open])

  const rowMotion = (index) => ({
    className: `${reveal} ${open ? 'translate-y-0' : 'translate-y-full'}`,
    style: { transitionDelay: open ? `${MENU_LINK_DELAY + index * MENU_LINK_STAGGER}ms` : '0ms' },
  })
  const menuLinkTone = (active) => (active ? 'text-white' : 'text-white/45')

  return (
    <>
    <header ref={headerRef} style={{ '--header-bg': open ? 'transparent' : behind.color }} className={`pointer-events-none fixed inset-x-0 top-0 z-50 flex h-16 items-center justify-between bg-(--header-bg) px-[max(var(--spacing-page),calc((100%-1512px)/2+var(--spacing-page)))] text-[14px] tracking-[-0.006em] transition-[translate,color,background-color] duration-300 ease-out md:h-19.5 focus-within:translate-y-0 motion-reduce:transition-none sm:text-nav [&>*]:pointer-events-auto ${scrolledAway && !open ? '-translate-y-full' : 'translate-y-0'} ${open || behind.dark ? 'text-white' : 'text-black'}`}>
      <Link to="/" onClick={() => setMenu(false)} className={`${link} relative z-10 font-bold uppercase before:absolute before:-inset-x-2 before:-inset-y-3`}>{site.brand}</Link>

      <div className="relative z-10 flex items-center gap-8 lg:gap-12">
        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex lg:gap-12">
          {nav.map((item) => (
            <NavLink key={item.to} to={item.to} className={link}>{item.label}</NavLink>
          ))}
          <a href={site.mailto} onClick={goToContact} className={link}>Let’s Talk</a>
        </nav>

        <div className="flex items-center">
          {/* The icon sits 9px inside its 36px box, so pull it out to line up with the page edge. */}
          <ThemeToggle className="max-md:mr-0 md:-mr-[9px]" />
          <button
            type="button"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setMenu(!open)}
            className="relative -mr-3 size-11 cursor-pointer md:hidden"
          >
            <MenuIcon open={open} />
          </button>
        </div>
      </div>
    </header>

      <div
        id="mobile-menu"
        className={`fixed inset-0 z-40 flex flex-col bg-void text-white transition-[clip-path,visibility] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none md:hidden ${open ? 'visible [clip-path:inset(0)]' : 'invisible [clip-path:inset(0_0_100%_0)]'}`}
      >
        <nav aria-label="Mobile" className="flex flex-1 flex-col justify-center px-page font-sans">
          {nav.map((item, index) => (
            <NavLink key={item.to} to={item.to} onClick={() => setMenu(false)} className={({ isActive }) => `${menuRow} ${menuLinkTone(isActive)}`}>
              <span {...rowMotion(index)}>{item.label}</span>
            </NavLink>
          ))}
          <a href={site.mailto} onClick={goToContact} className={`${menuRow} ${menuLinkTone(false)}`}>
            <span {...rowMotion(nav.length)}>Let’s Talk</span>
          </a>
        </nav>
        <div className="grid grid-cols-2 divide-x divide-white/15 border-t border-white/15 pb-[env(safe-area-inset-bottom)] font-sans">
          <a href={site.mailto} className={footerCell}>Mail</a>
          <a href={site.socials[0].href} target="_blank" rel="noreferrer" className={footerCell}>{site.socials[0].label}</a>
        </div>
      </div>
    </>
  )
}

export default Header
