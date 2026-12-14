import { GripVertical, Ellipsis } from 'lucide-react'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react'
import { Button } from '../../ui/primitives/actions/button'
export type Action = {
  id: string
  label: string
  icon?: import('lucide-react').LucideIcon
  aliases?: string[]
  shortcut?: string
  disabled?: boolean
  pressed?: boolean
  repeat?: boolean
  allowInput?: boolean
  run: () => void
  scope?: RefObject<HTMLElement | null>
}
type Bindings = Record<string, string>
const normalize = (key: string) =>
  key
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .map((combo) => combo.split('+').sort().join('+'))
    .join(' ')
function validate(actions: Action[], bindings: Bindings) {
  const seen = new Set<string>()
  const keys = new Map<Action['scope'], Map<string, string>>()
  for (const a of actions) {
    if (seen.has(a.id)) throw Error('Повтор команды ' + a.id)
    seen.add(a.id)
    const key = normalize(bindings[a.id] ?? a.shortcut ?? '')
    if (!key) continue
    if (!a.scope && key.length === 1) throw Error('Нужна локальная область ' + a.id)
    const group = keys.get(a.scope) ?? new Map<string, string>()
    for (const [prev, id] of group)
      if ((prev + ' ').startsWith(key + ' ') || (key + ' ').startsWith(prev + ' '))
        throw Error('Конфликт ' + id + ' / ' + a.id)
    group.set(key, a.id)
    keys.set(a.scope, group)
  }
}
type Registry = {
  actions: Action[]
  register: (a: Action) => () => void
  execute: (id: string) => void
  search: (q: string) => Action[]
  load: (json: string) => void
  save: () => string
  reset: () => void
}
const Context = createContext<Registry | null>(null)
export function CommandsProvider({ children }: { children: ReactNode }) {
  const [items, set] = useState<Action[]>([])
  const [bindings, rebind] = useState<Bindings>({})
  const register = useCallback((action: Action) => {
    set((old) => [...old, action])
    return () => set((old) => old.filter((a) => a !== action))
  }, [])
  const actions = useMemo(() => {
    validate(items, bindings)
    return items.map((a) => ({ ...a, shortcut: bindings[a.id] ?? a.shortcut }))
  }, [items, bindings])
  useEffect(() => {
    let prefix = '',
      last = 0
    const reset = () => {
      prefix = ''
    }
    function keydown(e: KeyboardEvent) {
      if (e.isComposing || e.defaultPrevented || !(e.target instanceof Element)) return
      if (e.key === 'Escape') reset()
      if (['Control', 'Alt', 'Shift', 'Meta'].includes(e.key)) return
      const target = e.target
      const modal = target.closest('[aria-modal=true],dialog[open]')
      const input = target.closest('input,textarea,select,[contenteditable=true],[role=textbox]')
      const mac = /Mac|iPhone|iPad/.test(navigator.platform)
      const key = normalize(
        [
          e.ctrlKey && (mac ? 'ctrl' : 'mod'),
          e.metaKey && (mac ? 'mod' : 'meta'),
          e.altKey && 'alt',
          e.shiftKey && 'shift',
          e.key === ' ' ? 'space' : e.key,
        ]
          .filter(Boolean)
          .join('+'),
      )
      if (['mod+r', 'mod+w', 'mod+t', 'mod+l', 'mod+q'].map(normalize).includes(key)) return
      if (e.timeStamp - last > 1000) reset()
      const seq = prefix + key
      const available = actions
        .filter((a) => {
          const root = a.scope?.current
          return (
            (!a.scope || root?.contains(target)) &&
            (!modal || (root && modal.contains(root))) &&
            (!input || a.allowInput) &&
            a.shortcut &&
            (normalize(a.shortcut) + ' ').startsWith(seq + ' ')
          )
        })
        .sort((a, b) =>
          a.scope === b.scope ? 0 : !b.scope || b.scope.current?.contains(a.scope?.current ?? null) ? -1 : 1,
        )
      reset()
      const a = available[0]
      if (!a || a.disabled) return
      e.preventDefault()
      if (e.repeat && !a.repeat) return
      if (normalize(a.shortcut!) === seq) a.run()
      else {
        prefix = seq + ' '
        last = e.timeStamp
      }
    }
    document.addEventListener('keydown', keydown)
    document.addEventListener('focusin', reset)
    return () => {
      document.removeEventListener('keydown', keydown)
      document.removeEventListener('focusin', reset)
    }
  }, [actions])
  const registry: Registry = {
    actions,
    register,
    execute: (id) => {
      const a = actions.find((a) => a.id === id)
      if (a && !a.disabled) a.run()
    },
    search: (q) =>
      actions.filter((a) =>
        [a.label, ...(a.aliases ?? [])].join(' ').toLowerCase().includes(q.toLowerCase()),
      ),
    save: () => JSON.stringify({ version: 1, bindings }),
    reset: () => rebind({}),
    load: (json) => {
      const data = JSON.parse(json)
      if (
        data?.version !== 1 ||
        !data.bindings ||
        typeof data.bindings !== 'object' ||
        Array.isArray(data.bindings) ||
        Object.entries(data.bindings).some(
          ([id, v]) => typeof v !== 'string' || !items.some((a) => a.id === id),
        )
      )
        throw Error('Неверные сочетания')
      validate(items, data.bindings)
      rebind(data.bindings)
    },
  }
  return <Context.Provider value={registry}>{children}</Context.Provider>
}
export function useCommands() {
  const ctx = useContext(Context)
  if (!ctx) throw Error('CommandsProvider required')
  return ctx
}
export function useCommand(action: Action) {
  const { register } = useCommands()
  const { id, label, icon, shortcut, disabled, pressed, repeat, allowInput, scope, run, aliases } = action
  const handler = useRef(run)
  useEffect(() => {
    handler.current = run
  }, [run])
  const names = JSON.stringify(aliases)
  useEffect(
    () =>
      register({
        id,
        label,
        icon,
        shortcut,
        disabled,
        pressed,
        repeat,
        allowInput,
        scope,
        aliases: names ? JSON.parse(names) : undefined,
        run: () => handler.current(),
      }),
    [register, id, label, icon, shortcut, disabled, pressed, repeat, allowInput, scope, names],
  )
}
export const useShortcut = useCommand

export function Dock({
  ids,
  vertical = false,
  mode = 'inline',
  label = 'Инструменты',
  maxVisible = 6,
  position,
  onMove,
}: {
  ids?: string[]
  vertical?: boolean
  mode?: 'inline' | 'fixed' | 'floating'
  label?: string
  maxVisible?: number
  position?: [number, number]
  onMove?: (xy: [number, number]) => void
}) {
  const { actions } = useCommands()
  const list = ids ? ids.flatMap((id) => actions.filter((a) => a.id === id)) : actions
  const root = useRef<HTMLDivElement>(null)
  const [xy, set] = useState<[number, number]>([12, 12])
  const [open, toggle] = useState(false)
  const more = useRef<HTMLButtonElement>(null)
  const [active, focus] = useState('')
  const [capacity, resize] = useState(maxVisible)
  const move = useCallback(
    (x: number, y: number) => {
      const el = root.current
      if (!el) return
      const next: [number, number] = [
        Math.max(0, Math.min(innerWidth - el.offsetWidth, x)),
        Math.max(0, Math.min(innerHeight - el.offsetHeight, y)),
      ]
      set(next)
      onMove?.(next)
    },
    [onMove],
  )
  useEffect(() => {
    const el = root.current
    if (!el) return
    function layout() {
      resize(
        Math.max(
          1,
          Math.min(
            maxVisible,
            Math.floor(((vertical ? innerHeight : el?.parentElement?.clientWidth || innerWidth) - 120) / 115),
          ),
        ),
      )
    }
    layout()
    const ro = new ResizeObserver(layout)
    ro.observe(el.parentElement ?? el)
    window.addEventListener('resize', layout)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', layout)
    }
  }, [vertical, maxVisible])
  useEffect(() => {
    if (mode !== 'floating') return
    function keepVisible() {
      const el = root.current
      if (!el) return
      const { x, y, right, bottom } = el.getBoundingClientRect()
      if (right > innerWidth || bottom > innerHeight || x < 0 || y < 0) move(x, y)
    }
    keepVisible()
    window.addEventListener('resize', keepVisible)
    return () => window.removeEventListener('resize', keepVisible)
  }, [mode, move, capacity, open, position])
  const current =
    list.slice(0, open ? undefined : capacity).find((a) => a.id === active && !a.disabled) ??
    list.slice(0, capacity).find((a) => !a.disabled)
  const [left, top] = position ?? xy
  return (
    <div
      ref={root}
      role="toolbar"
      aria-label={label}
      aria-orientation={vertical ? 'vertical' : 'horizontal'}
      className="flex flex-wrap items-center gap-1 w-fit max-w-full rounded-3xl bg-card p-1.5 shadow-(--shadow-capsule)"
      style={{
        flexDirection: vertical ? 'column' : 'row',
        position: mode === 'inline' ? 'relative' : 'fixed',
        ...(mode === 'fixed' ? { bottom: 12, left: 12 } : mode === 'floating' ? { left, top } : {}),
        zIndex: 5,
        maxWidth: '100%',
        maxHeight: '100dvh',
        overflow: 'auto',
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) {
          toggle(false)
          more.current?.focus()
          return
        }
        if (e.shiftKey && mode === 'floating' && e.key.startsWith('Arrow')) {
          e.preventDefault()
          move(
            left + (e.key === 'ArrowRight' ? 10 : e.key === 'ArrowLeft' ? -10 : 0),
            top + (e.key === 'ArrowDown' ? 10 : e.key === 'ArrowUp' ? -10 : 0),
          )
          return
        }
        const buttons = Array.from(
          e.currentTarget.querySelectorAll<HTMLButtonElement>('button:not(:disabled)'),
        )
        const i = buttons.indexOf(e.target as HTMLButtonElement)
        const index =
          e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? buttons.length - 1
              : e.key === (vertical ? 'ArrowDown' : 'ArrowRight')
                ? i + 1
                : e.key === (vertical ? 'ArrowUp' : 'ArrowLeft')
                  ? i - 1
                  : null
        if (index !== null) {
          e.preventDefault()
          buttons[(index + buttons.length) % buttons.length]?.focus()
        }
      }}
    >
      {mode === 'floating' && (
        <span
          className="touch-none cursor-move p-2"
          title="Shift + стрелки"
          onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
          onPointerMove={(e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) move(e.clientX - 12, e.clientY - 12)
          }}
        >
          <GripVertical size={18} />
        </span>
      )}
      {list.slice(0, open ? undefined : capacity).map((a) => (
        <Button
          key={a.id}
          size="sm"
          variant="ghost"
          title={[a.label, a.shortcut].filter(Boolean).join(' · ')}
          disabled={a.disabled}
          aria-pressed={a.pressed}
          tabIndex={a === current ? 0 : -1}
          onFocus={() => focus(a.id)}
          onClick={() => {
            a.run()
            if (open) {
              toggle(false)
              more.current?.focus()
            }
          }}
        >
          {a.icon && <a.icon aria-hidden="true" />}
          {a.label}
        </Button>
      ))}
      {list.length > capacity && (
        <Button
          ref={more}
          variant="ghost"
          aria-expanded={open}
          tabIndex={current ? -1 : 0}
          onClick={() => {
            if (open) {
              toggle(false)
              return
            }
            toggle(true)
            requestAnimationFrame(() =>
              root.current?.querySelectorAll<HTMLButtonElement>('button')[capacity]?.focus(),
            )
          }}
        >
          <Ellipsis /> Ещё
        </Button>
      )}
    </div>
  )
}
