'use client'

import * as React from 'react'
import { HexAlphaColorPicker, HexColorInput, HexColorPicker } from 'react-colorful'
import { PipetteIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/ui/primitives/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/ui/primitives/popover'

type ColorFormat = 'hex'

export interface ColorPickerProps {
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  alpha?: boolean
  presets?: string[]
  className?: string
  disabled?: boolean
  format?: ColorFormat
  showInput?: boolean
  showEyedropper?: boolean
}

export interface ColorPickerInputProps extends Omit<React.ComponentProps<'input'>, 'value' | 'onChange' | 'defaultValue'> {
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  alpha?: boolean
  presets?: string[]
  showEyedropper?: boolean
}

export interface ColorSwatchProps extends React.ComponentProps<'button'> {
  color: string
  selected?: boolean
}

export interface ColorSwatchListProps {
  colors: string[]
  value?: string
  onSelect?: (color: string) => void
  className?: string
}

/* eslint-disable onix-ui/no-hardcoded-colors -- color picker presets are literal color values by design */
const DEFAULT_PRESETS = [
  '#111827', '#6B7280', '#F3F4F6', '#FFFFFF',
  '#EF4444', '#F97316', '#F59E0B', '#84CC16',
  '#10B981', '#06B6D4', '#3B82F6', '#6366F1',
  '#8B5CF6', '#D946EF', '#EC4899', '#F43F5E',
]
/* eslint-enable onix-ui/no-hardcoded-colors */

function normalizeHex(value: string | undefined, alpha: boolean): string {
  const raw = (value ?? '').trim()
  const withHash = raw.startsWith('#') ? raw : raw ? `#${raw}` : ''
  const hex = withHash.toLowerCase()
  if (!withHash) return alpha ? '#000000ff' : '#000000' // eslint-disable-line onix-ui/no-hardcoded-colors -- fallback color
  // react-colorful accepts #rgb/#rgba/#rrggbb/#rrggbbaa; normalize basic cases
  if (/^#([0-9a-f]{3})$/i.test(hex)) {
    const [r, g, b] = hex.slice(1).split('')
    return alpha ? `#${r}${r}${g}${g}${b}${b}ff` : `#${r}${r}${g}${g}${b}${b}`
  }
  if (/^#([0-9a-f]{4})$/i.test(hex)) {
    const [r, g, b, a] = hex.slice(1).split('')
    const expanded = `#${r}${r}${g}${g}${b}${b}${a}${a}`
    return alpha ? expanded : expanded.slice(0, 7)
  }
  if (/^#([0-9a-f]{6})$/i.test(hex)) return alpha ? `${hex}ff` : hex
  if (/^#([0-9a-f]{8})$/i.test(hex)) return alpha ? hex : hex.slice(0, 7)
  return alpha ? '#000000ff' : '#000000' // eslint-disable-line onix-ui/no-hardcoded-colors -- fallback color
}

function getEyeDropper(): { open: () => Promise<{ sRGBHex: string }> } | null {
  if (typeof window === 'undefined') return null
  const anyWindow = window as unknown as { EyeDropper?: new () => { open: () => Promise<{ sRGBHex: string }> } }
  if (!anyWindow.EyeDropper) return null
  return new anyWindow.EyeDropper()
}

function ColorSwatch({ color, selected = false, className, style, ...props }: ColorSwatchProps) {
  return (
    <button
      type="button"
      data-slot="color-swatch"
      aria-label={`Цвет ${color}`}
      aria-pressed={selected}
      className={cn(
        'size-7 rounded-md border border-border/70 shadow-xs outline-none transition-transform hover:scale-105 focus-visible:ring-2 focus-visible:ring-ring',
        selected && 'ring-2 ring-ring ring-offset-2 ring-offset-background',
        className,
      )}
      /* eslint-disable onix-ui/no-hardcoded-colors -- checkerboard pattern for transparency preview */
      style={{
        backgroundImage:
          'linear-gradient(45deg, rgba(0,0,0,.08) 25%, transparent 25%, transparent 75%, rgba(0,0,0,.08) 75%), linear-gradient(45deg, rgba(0,0,0,.08) 25%, transparent 25%, transparent 75%, rgba(0,0,0,.08) 75%)',
        backgroundPosition: '0 0, 6px 6px',
        backgroundSize: '12px 12px',
        ...style,
      }}
      /* eslint-enable onix-ui/no-hardcoded-colors */
      {...props}
    >
      <span className="block size-full rounded-[5px]" style={{ backgroundColor: color }} />
    </button>
  )
}

function ColorSwatchList({ colors, value, onSelect, className }: ColorSwatchListProps) {
  return (
    <div data-slot="color-swatch-list" className={cn('grid grid-cols-8 gap-2', className)}>
      {colors.map((color) => (
        <ColorSwatch
          key={color}
          color={color}
          selected={normalizeHex(value, true).slice(0, 7) === normalizeHex(color, true).slice(0, 7)}
          onClick={() => onSelect?.(normalizeHex(color, color.length > 7))}
        />
      ))}
    </div>
  )
}

function useControllableColor({
  value,
  defaultValue,
  onChange,
  alpha,
}: Pick<ColorPickerProps, 'value' | 'defaultValue' | 'onChange' | 'alpha'>) {
  const isAlpha = !!alpha
  const [internal, setInternal] = React.useState(() => normalizeHex(defaultValue ?? '#3b82f6', isAlpha)) // eslint-disable-line onix-ui/no-hardcoded-colors -- default picker color
  const current = normalizeHex(value ?? internal, isAlpha)

  const setValue = React.useCallback((next: string) => {
    const normalized = normalizeHex(next, isAlpha)
    if (value === undefined) setInternal(normalized)
    onChange?.(normalized)
  }, [isAlpha, onChange, value])

  return [current, setValue] as const
}

function ColorPickerPanel({
  value,
  onChange,
  alpha = false,
  presets = DEFAULT_PRESETS,
  showInput = true,
  showEyedropper = true,
  className,
}: Omit<ColorPickerProps, 'defaultValue' | 'format'> & { value: string; onChange: (value: string) => void }) {
  const Picker = alpha ? HexAlphaColorPicker : HexColorPicker
  const [eyeDropperSupported] = React.useState(() => !!getEyeDropper())

  const pickWithEyedropper = async () => {
    const eyeDropper = getEyeDropper()
    if (!eyeDropper) return
    try {
      const result = await eyeDropper.open()
      onChange(normalizeHex(result.sRGBHex, alpha))
    } catch {
      // user cancelled or unsupported
    }
  }

  return (
    <div data-slot="color-picker-panel" className={cn('w-[280px] space-y-3 p-3', className)}>
      <div className={cn('onix-color-picker [&_.react-colorful]:w-full [&_.react-colorful]:h-[180px] [&_.react-colorful__saturation]:rounded-md [&_.react-colorful__saturation]:border [&_.react-colorful__saturation]:border-border/60 [&_.react-colorful__hue]:mt-3 [&_.react-colorful__hue]:h-3 [&_.react-colorful__hue]:rounded-full [&_.react-colorful__alpha]:mt-3 [&_.react-colorful__alpha]:h-3 [&_.react-colorful__alpha]:rounded-full [&_.react-colorful__pointer]:size-4 [&_.react-colorful__pointer]:border-2 [&_.react-colorful__pointer]:border-background [&_.react-colorful__pointer]:shadow')}>
        <Picker color={value} onChange={(next) => onChange(normalizeHex(next, alpha))} />
      </div>

      {showInput ? (
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <span className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">#</span>
            <HexColorInput
              color={value}
              prefixed={false}
              alpha={alpha}
              onChange={(next) => onChange(normalizeHex(`#${next}`, alpha))}
              className={cn(
                'border-input bg-transparent text-foreground placeholder:text-muted-foreground flex h-9 w-full min-w-0 rounded-md border px-3 py-1 pl-6 text-sm shadow-xs outline-none transition-[color,box-shadow]',
                'focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]',
              )}
              aria-label="HEX цвет"
            />
          </div>
          {showEyedropper ? (
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="size-9"
              onClick={pickWithEyedropper}
              disabled={!eyeDropperSupported}
              title={eyeDropperSupported ? 'Пипетка' : 'Пипетка не поддерживается браузером'}
              aria-label="Пипетка"
            >
              <PipetteIcon className="size-4" />
            </Button>
          ) : null}
        </div>
      ) : null}

      {presets.length > 0 ? (
        <div className="space-y-2">
          <div className="text-xs font-medium text-muted-foreground">Пресеты</div>
          <ColorSwatchList colors={presets} value={value} onSelect={onChange} />
        </div>
      ) : null}
    </div>
  )
}

function ColorPicker({
  value,
  defaultValue,
  onChange,
  alpha = false,
  presets = DEFAULT_PRESETS,
  className,
  disabled,
  showInput = true,
  showEyedropper = true,
}: ColorPickerProps) {
  const [color, setColor] = useControllableColor({ value, defaultValue, onChange, alpha })

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="outline"
            disabled={disabled}
            className={cn('h-9 w-[180px] justify-start gap-2 px-2.5 font-normal', className)}
          />
        }
      >
        <span className="size-5 rounded border border-border/70" style={{ backgroundColor: color }} />
        <span className="truncate font-mono text-xs uppercase">{color}</span>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-0">
        <ColorPickerPanel
          value={color}
          onChange={setColor}
          alpha={alpha}
          presets={presets}
          showInput={showInput}
          showEyedropper={showEyedropper}
        />
      </PopoverContent>
    </Popover>
  )
}

function ColorPickerInput({
  value,
  defaultValue,
  onChange,
  alpha = false,
  presets = DEFAULT_PRESETS,
  showEyedropper = true,
  className,
  disabled,
  placeholder,
  ...props
}: ColorPickerInputProps) {
  const [color, setColor] = useControllableColor({ value, defaultValue, onChange, alpha })

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <Popover>
        <PopoverTrigger
          render={
            <button
              type="button"
              disabled={disabled}
              className="size-9 shrink-0 rounded-md border border-input p-1 shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
              aria-label="Открыть выбор цвета"
            />
          }
        >
          <span className="block size-full rounded-sm border border-border/50" style={{ backgroundColor: color }} />
        </PopoverTrigger>
        <PopoverContent align="start" className="w-auto p-0">
          <ColorPickerPanel
            value={color}
            onChange={setColor}
            alpha={alpha}
            presets={presets}
            showInput={false}
            showEyedropper={showEyedropper}
          />
        </PopoverContent>
      </Popover>

      <div className="relative flex-1">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">#</span>
        <HexColorInput
          color={color}
          prefixed={false}
          alpha={alpha}
          onChange={(next) => setColor(normalizeHex(`#${next}`, alpha))}
          className={cn(
            'border-input bg-transparent text-foreground placeholder:text-muted-foreground flex h-9 w-full min-w-0 rounded-md border px-3 py-1 pl-7 font-mono text-sm uppercase shadow-xs outline-none transition-[color,box-shadow]',
            'focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]',
            disabled && 'pointer-events-none opacity-50',
          )}
          disabled={disabled}
          placeholder={(placeholder ?? (alpha ? 'RRGGBBAA' : 'RRGGBB')).replace(/^#/, '')}
          aria-label="HEX цвет"
          {...(props as React.ComponentProps<typeof HexColorInput>)}
        />
      </div>
    </div>
  )
}

export { ColorPicker, ColorPickerInput, ColorPickerPanel, ColorSwatch, ColorSwatchList }
