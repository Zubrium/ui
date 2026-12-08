import { Moon, Sun } from 'lucide-react'
import { useColorTheme } from '@/hooks/useColorTheme'

export interface ThemeToggleProps {
  visible?: boolean
  className?: string
  lightLabel?: string
  darkLabel?: string
}

export function ThemeToggle({
  visible = true,
  className,
  lightLabel = 'Включить светлую тему',
  darkLabel = 'Включить тёмную тему',
}: ThemeToggleProps) {
  const { theme, toggleTheme } = useColorTheme()
  const nextThemeLabel = theme === 'dark' ? lightLabel : darkLabel
  const Icon = theme === 'dark' ? Sun : Moon

  return (
    <div data-part="themeToggleSlot" data-state={visible ? 'visible' : 'hidden'} aria-hidden={!visible} className={className}>
      <button
        type="button"
        data-part="themeToggle"
        aria-label={nextThemeLabel}
        aria-pressed={theme === 'dark'}
        title={nextThemeLabel}
        tabIndex={visible ? 0 : -1}
        onClick={toggleTheme}
      >
        <Icon aria-hidden="true" strokeWidth={1.8} />
      </button>
    </div>
  )
}
