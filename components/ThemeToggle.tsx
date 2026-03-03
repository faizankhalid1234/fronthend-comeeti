import { useEffect, useState } from 'react'
import { Moon, Sun } from 'lucide-react'

export type ThemeMode = 'light' | 'dark'

export default function ThemeToggle() {
  const [theme, setTheme] = useState<ThemeMode>('light')

  useEffect(() => {
    if (typeof window === 'undefined') return
    const stored = localStorage.getItem('theme') as ThemeMode | null
    const prefersDark =
      window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
    const initial: ThemeMode =
      stored === 'light' || stored === 'dark'
        ? stored
        : prefersDark
        ? 'dark'
        : 'light'
    setTheme(initial)
    document.documentElement.classList.toggle('dark', initial === 'dark')
  }, [])

  const toggleTheme = () => {
    const next: ThemeMode = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    if (typeof window !== 'undefined') {
      localStorage.setItem('theme', next)
      document.documentElement.classList.toggle('dark', next === 'dark')
    }
  }

  const isDark = theme === 'dark'

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium border border-slate-600/80 bg-slate-900/60 text-slate-200 hover:bg-slate-800/80 transition-colors"
      aria-label="Toggle theme"
    >
      {isDark ? <Moon size={14} className="text-emerald-300" /> : <Sun size={14} className="text-amber-400" />}
      <span>{isDark ? 'Dark' : 'Light'}</span>
    </button>
  )
}

