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
import { Button } from '../../primitives/actions/button'
export type Action = {
  id: string
  label: string
  icon?: import('lucide-react').LucideIcon
  aliases?: string[]
  shortcut?: string
  disabled?: boolean
  when?: () => boolean
  pressed?: boolean
  repeat?: boolean
  allowInput?: boolean
  run: () => void
  scope?: RefObject<HTMLElement | null>
}
type Bindings = Record<string, string>
const isMac = () => typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)
const binding = (a: Action, bindings: Bindings) =>
  Object.hasOwn(bindings, a.id) ? bindings[a.id] : a.shortcut
const modifiers = new Set(['shift', 'ctrl', 'alt', 'meta', 'mod'])
const normalize = (key: string) =>
  key
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .map((combo) =>
      combo
        .split('+')
        .map((part) => (part === (isMac() ? 'meta' : 'ctrl') ? 'mod' : part))
        .sort()
        .join('+'),
    )
    .join(' ')
const reserved = new Set(
  [
    'mod+r',
    'mod+w',
    'mod+t',
    'mod+n',
    'mod+q',
    'mod+l',
    'mod+space',
    'mod+shift+t',
    'mod+shift+w',
    'mod+shift+n',
    'mod+shift+delete',
    'mod+shift+i',
    'mod+shift+j',
    'mod+alt+i',
    'mod+plus',
    'mod+minus',
    'mod+0',
    'alt+f4',
    'alt+tab',
    'ctrl+alt+delete',
    'ctrl+shift+escape',
    'f5',
  ].map(normalize),
)
function validate(actions: Action[], bindings: Bindings) {
  const seen = new Set<string>()
  const keys = new Map<Action['scope'], Map<string, string>>()
  for (const a of actions) {
    if (seen.has(a.id)) throw Error('Повтор команды ' + a.id)
    seen.add(a.id)
    const key = normalize(binding(a, bindings) ?? '')
    if (!key) continue
    for (const combo of key.split(' ')) {
      const parts = combo.split('+')
      if (
        parts.includes('') ||
        new Set(parts).size !== parts.length ||
        parts.filter((k) => !modifiers.has(k)).length !== 1
      )
        throw Error('Неверное сочетание ' + a.id)
    }
    if (key.split(' ').some((combo) => reserved.has(combo))) throw Error('Системное сочетание клавиш ' + a.id)
    if (!a.scope && key.split(' ')[0].length === 1) throw Error('Нужна локальная область ' + a.id)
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
    return items.map((a) => ({ ...a, shortcut: binding(a, bindings) }))
  }, [items, bindings])
  useEffect(() => {
    let prefix = '',
      last = 0
    const reset = () => {
      prefix = ''
    }
    function keydown(e: KeyboardEvent) {
      if (
        e.isComposing ||
        e.defaultPrevented ||
        (e.altKey && e.getModifierState('AltGraph')) ||
        !(e.target instanceof Element)
      )
        return reset()
      if (e.key === 'Escape') return reset()
      if (['Control', 'Alt', 'Shift', 'Meta'].includes(e.key)) return
      const target = e.target
      const dialogs = Array.from(
        document.querySelectorAll<HTMLElement>('[aria-modal=true],dialog[open]'),
      ).filter((el) => el.getClientRects().length > 0)
      const modal = dialogs
        .sort((a, b) => {
          const za = Number.parseInt(getComputedStyle(a).zIndex, 10) || 0
          const zb = Number.parseInt(getComputedStyle(b).zIndex, 10) || 0
          return za - zb || (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1)
        })
        .at(-1)
      const input = target.closest(
        'input,textarea,select,[contenteditable]:not([contenteditable=false]),[role=textbox]',
      )
      const mac = isMac()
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
      if (
        ['mod+n', 'mod+shift+t', 'mod+shift+w', 'mod+shift+n', 'mod+r', 'mod+w', 'mod+t', 'mod+l', 'mod+q']
          .map(normalize)
          .includes(key)
      )
        return reset()
      if (e.timeStamp - last > 1000) reset()
      const seq = prefix + key
      const available = actions
        .filter((a) => {
          const root = a.scope?.current
          return (
            (!a.scope || root?.contains(target)) &&
            (!modal || (root && modal.contains(root))) &&
            (!input || a.allowInput) &&
            !a.disabled &&
            (a.when?.() ?? true) &&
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
    window.addEventListener('blur', reset)
    document.addEventListener('compositionstart', reset)
    return () => {
      document.removeEventListener('keydown', keydown)
      document.removeEventListener('focusin', reset)
      window.removeEventListener('blur', reset)
      document.removeEventListener('compositionstart', reset)
    }
  }, [actions])
  const registry: Registry = {
    actions,
    register,
    execute: (id) => {
      const a = actions.find((a) => a.id === id)
      if (a && !a.disabled && (a.when?.() ?? true)) a.run()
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
  const { id, label, icon, shortcut, disabled, when, pressed, repeat, allowInput, scope, run, aliases } =
    action
  const handler = useRef({ run, when })
  useEffect(() => {
    handler.current = { run, when }
  }, [run, when])
  const names = JSON.stringify(aliases)
  useEffect(
    () =>
      register({
        id,
        label,
        icon,
        shortcut,
        disabled,
        when: () => handler.current.when?.() ?? true,
        pressed,
        repeat,
        allowInput,
        scope,
        aliases: names ? JSON.parse(names) : undefined,
        run: () => handler.current.run(),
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
  const grip = useRef<[number, number]>([0, 0])
  const [xy, set] = useState<[number, number]>([12, 12])
  const [open, toggle] = useState(false)
  const more = useRef<HTMLButtonElement>(null)
  const [active, focus] = useState('')
  const [capacity, resize] = useState(maxVisible)
  const move = useCallback(
    (x: number, y: number) => {
      const el = root.current
      if (!el) return
      const viewport = window.visualViewport
      const style = getComputedStyle(el)
      const inset = (side: string) => parseFloat(style.getPropertyValue('--dock-' + side)) || 0
      const left = (viewport?.offsetLeft ?? 0) + inset('left')
      const top = (viewport?.offsetTop ?? 0) + inset('top')
      const right = (viewport?.offsetLeft ?? 0) + (viewport?.width ?? innerWidth) - inset('right')
      const bottom = (viewport?.offsetTop ?? 0) + (viewport?.height ?? innerHeight) - inset('bottom')
      const next: [number, number] = [
        Math.max(left, Math.min(right - el.offsetWidth, x)),
        Math.max(top, Math.min(bottom - el.offsetHeight, y)),
      ]
      const box = el.getBoundingClientRect()
      if (Math.abs(box.x - next[0]) < 0.5 && Math.abs(box.y - next[1]) < 0.5) return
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
      const { x, y } = el.getBoundingClientRect()
      move(x, y)
    }
    keepVisible()
    window.addEventListener('resize', keepVisible)
    const viewport = window.visualViewport
    viewport?.addEventListener('resize', keepVisible)
    viewport?.addEventListener('scroll', keepVisible)
    const observer = new ResizeObserver(keepVisible)
    if (root.current) observer.observe(root.current)
    return () => {
      observer.disconnect()
      viewport?.removeEventListener('resize', keepVisible)
      viewport?.removeEventListener('scroll', keepVisible)
      window.removeEventListener('resize', keepVisible)
    }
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
        ...{
          '--dock-top': 'env(safe-area-inset-top, 0px)',
          '--dock-left': 'env(safe-area-inset-left, 0px)',
          '--dock-right': 'env(safe-area-inset-right, 0px)',
          '--dock-bottom': 'env(safe-area-inset-bottom, 0px)',
        },
        flexDirection: vertical ? 'column' : 'row',
        position: mode === 'inline' ? 'relative' : 'fixed',
        ...(mode === 'fixed'
          ? {
              bottom: 'calc(12px + var(--dock-bottom))',
              left: 'calc(12px + var(--dock-left))',
            }
          : mode === 'floating'
            ? { left, top }
            : {}),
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
          onPointerDown={(e) => {
            const box = root.current!.getBoundingClientRect()
            grip.current = [e.clientX - box.x, e.clientY - box.y]
            e.currentTarget.setPointerCapture(e.pointerId)
          }}
          onPointerMove={(e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId))
              move(e.clientX - grip.current[0], e.clientY - grip.current[1])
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
          disabled={a.disabled || !(a.when?.() ?? true)}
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
              Array.from(root.current?.querySelectorAll<HTMLButtonElement>('button') ?? [])
                .slice(capacity)
                .find((button) => !button.disabled)
                ?.focus(),
            )
          }}
        >
          <Ellipsis /> Ещё
        </Button>
      )}
    </div>
  )
}
