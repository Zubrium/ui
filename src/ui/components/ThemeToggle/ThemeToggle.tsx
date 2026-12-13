import { Moon, Sun } from 'lucide-react'
import { useColorTheme } from '@/hooks/useColorTheme'
import { cn } from '@/lib/utils'
import { Button } from '@/ui/primitives/actions/button'

export interface ThemeToggleProps {
  initialTheme?: 'light' | 'dark'
  visible?: boolean
  className?: string
  lightLabel?: string
  darkLabel?: string
}

export function ThemeToggle({
  initialTheme,
  visible = true,
  className,
  lightLabel = 'Включить светлую тему',
  darkLabel = 'Включить тёмную тему',
}: ThemeToggleProps) {
  const { theme, toggleTheme } = useColorTheme(initialTheme)
  const nextThemeLabel = theme === 'dark' ? lightLabel : darkLabel
  const Icon = theme === 'dark' ? Sun : Moon

  return (
    <div data-part="themeToggleSlot" data-state={visible ? 'visible' : 'hidden'} aria-hidden={!visible} className={cn(!visible && 'invisible', className)}>
      <Button
        type="button"
        data-part="themeToggle"
        variant="outline"
        size="icon"
        className="size-(--header-theme-button-size) rounded-full"
        aria-label={nextThemeLabel}
        aria-pressed={theme === 'dark'}
        title={nextThemeLabel}
        tabIndex={visible ? 0 : -1}
        onClick={toggleTheme}
      >
        <Icon aria-hidden="true" className="size-(--header-theme-icon-size)" strokeWidth={1.8} />
      </Button>
    </div>
  )
}
