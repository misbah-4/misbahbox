import { useEffect, useState } from 'react'
import { currentTheme, setTheme } from '../lib/theme.js'

// Icon button after 02ui.com: a moon in light mode, a sun in dark mode. Icons from Lucide (ISC).
function Moon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-[18px]">
      <path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401" />
    </svg>
  )
}

function Sun() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-[18px]">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2m-7.07-17.07 1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </svg>
  )
}

function ThemeToggle({ className = '' }) {
  const [theme, setLocal] = useState(currentTheme)

  useEffect(() => {
    const sync = () => setLocal(currentTheme())
    window.addEventListener('themechange', sync)
    return () => window.removeEventListener('themechange', sync)
  }, [])

  const dark = theme === 'dark'

  return (
    <button
      type="button"
      onClick={() => setTheme(dark ? 'light' : 'dark')}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={`relative grid size-[36px] cursor-pointer place-items-center opacity-70 transition-opacity duration-150 hover:opacity-100 before:absolute before:-inset-1 ${className}`}
    >
      {dark ? <Sun /> : <Moon />}
    </button>
  )
}

export default ThemeToggle
