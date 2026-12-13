import { primaryTokens, type Density, type Material, type ThemeTokens } from './theme'

export const adjustments = {
  angle: ['Направление света', 0, 360, '°'],
  shine: ['Яркость блика', 0, 135, '%'],
  width: ['Ширина блика', 1, 8, ' px'],
  depth: ['Глубина тени', 0, 150, '%'],
  blur: ['Размытие', 1, 10, ' px'],
  offset: ['Смещение', 0, 9, ' px'],
  matte: ['Матовость', 0, 100, '%'],
  tint: ['Тонировка', 0, 35, '%'],
  radius: ['Радиус полей', 4, 24, ' px'],
  panel: ['Радиус панелей', 8, 40, ' px'],
  press: ['Ход кнопки', 0, 4, ' px'],
  speed: ['Скорость', 50, 200, '%'],
} as const

export type Adjustment = keyof typeof adjustments
export type Settings = Record<Adjustment, number> & {
  material: Material
  density: Density
  primary: string
  alternate: string
}

// Initial sRGB values for the two native color inputs.
const colors = { primary: '#245cba', alternate: '#087360' }
export const defaults: Settings = {
  ...colors, material: 'soft', density: 'comfortable', angle: 35, shine: 100, width: 2,
  depth: 100, blur: 4, offset: 3.5, matte: 82, tint: 14, radius: 16, panel: 28, press: 1, speed: 100,
}

export const presets: { name: string; settings: Settings }[] = [
  { name: 'Софт-тач', settings: defaults },
  { name: 'Цветной', settings: { ...defaults, material: 'tinted', width: 3, shine: 85, radius: 19 } },
  { name: 'Бархат', settings: { ...defaults, material: 'tinted', depth: 75, offset: 3, matte: 98, shine: 60, blur: 6, tint: 9, panel: 34 } },
]

function pigment(hex: string) {
  const channels = [1, 3, 5].map(i => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4
  })
  const dark = channels[0] * .2126 + channels[1] * .7152 + channels[2] * .0722 > .179
  const shade = dark ? 'white' : 'black'
  return primaryTokens({
    fill: hex, foreground: dark ? 'black' : 'white',
    text: `light-dark(color-mix(in srgb, ${hex} 48%, black), color-mix(in srgb, ${hex} 28%, white))`,
    hover: `color-mix(in srgb, ${hex} 94%, ${shade})`,
    active: `color-mix(in srgb, ${hex} 86%, ${shade})`,
  })
}

export function studioTokens(s: Settings): ThemeTokens {
  return {
    ...pigment(s.primary),
    '--light-angle': s.angle + 'deg', '--glint-strength': s.shine / 100,
    '--glint-width': s.width + 'px', '--shade-strength': s.depth / 100,
    '--shade-blur': s.blur + 'px', '--shade-offset': s.offset + 'px',
    '--matte': s.matte / 100, '--tint-strength': s.tint + '%',
    '--field-radius': s.radius + 'px', '--panel-radius': s.panel + 'px',
    '--press-depth': s.press + 'px', '--motion-rate': Number((100 / s.speed).toFixed(3)),
  }
}

export function alternateTokens(s: Settings) {
  return pigment(s.alternate)
}

export function exportStudio(s: Settings) {
  const rule = (selector: string, values: ThemeTokens) =>
    selector + ' {\n' + Object.entries(values).map(([k, v]) => '  ' + k + ': ' + v + ';').join('\n') + '\n}'
  return `/* Load after @onix/ui-kit/styles.css.
   <html data-material="${s.material}" data-density="${s.density}" data-accent="auto">
   Use class="alternate" for the second primary color. */\n` +
    rule(':root, :root[data-theme]', { ...studioTokens(s), '--material-tint': s.material === 'soft' ? '0%' : 'var(--tint-strength)',
      '--density-step': ({ compact: '-.375rem', comfortable: '0rem', spacious: '.375rem' })[s.density] }) +
    '\n\n' + rule('.alternate', alternateTokens(s)) + '\n'
}
