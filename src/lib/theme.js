// Light and dark mode. index.html sets the class before first paint; this keeps it in sync after.
const KEY = 'theme'

export const currentTheme = () => (document.documentElement.classList.contains('dark') ? 'dark' : 'light')

export function setTheme(theme) {
  const root = document.documentElement
  // Switch instantly: hold every transition for one frame so colours don't fade at different speeds.
  root.classList.add('theme-switching')
  root.classList.toggle('dark', theme === 'dark')
  root.style.colorScheme = theme
  try { localStorage.setItem(KEY, theme) } catch { /* private mode */ }
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('theme-switching')))
  window.dispatchEvent(new CustomEvent('themechange', { detail: theme }))
}
