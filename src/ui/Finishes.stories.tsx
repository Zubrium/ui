import { useState } from 'react'
import { Folder, Layers, Settings, Star } from 'lucide-react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import * as UI from '@/index'
import { alternateTokens, defaults, studioTokens } from '@/styles/studio'
import './finishes.css'

const profiles = [
  { title: 'A · Бархат', note: 'Мягкий край, минимум тени', matte: 92, depth: 60, offset: 2, blur: 5, width: 2, edge: .06 },
  { title: 'B · Сатин', note: 'Больше света на кромке', matte: 76, depth: 85, offset: 3, blur: 3, width: 1.5, edge: .11 },
  { title: 'C · Плотный пластик', note: 'Короткая тень, чёткий край', matte: 87, depth: 125, offset: 3, blur: 2.5, width: 1.25, edge: .19 },
  { title: 'D · Баланс', note: 'Рассеянный свет, опора под активным элементом' },
]
const links = [
  { id: 'files', title: 'Файлы', icon: Folder, to: '#files' },
  { id: 'layers', title: 'Слои', icon: Layers, to: '#layers' },
  { id: 'options', title: 'Опции', icon: Settings, to: '#options' },
]

function Comparison() {
  const [dark, setDark] = useState(false)
  const [tint, setTint] = useState(false)
  const [primary, setPrimary] = useState(defaults.primary)
  const [active, setActive] = useState('layers')
  const [period, setPeriod] = useState('day')
  const [level, setLevel] = useState(64)
  const [snap, setSnap] = useState(true)
  const [grid, setGrid] = useState(true)
  const [starred, setStarred] = useState(false)
  const [name, setName] = useState('Коллекция')
  return <UI.ThemeScope mode={dark ? 'dark' : 'light'}>
    <main className="finish-lab">
      <header>
        <h1>Soft Touch</h1>
        <UI.Label><UI.Switch checked={dark} onCheckedChange={setDark} />Тёмная тема</UI.Label>
        <UI.Label><UI.Switch checked={tint} onCheckedChange={setTint} />Тонировка</UI.Label>
        <UI.Label><input type="color" value={primary} onChange={e => setPrimary(e.target.value)} />Акцент</UI.Label>
      </header>
      <div className="finish-grid">
        {profiles.map(profile => <UI.ThemeScope key={profile.title} accent="auto" material={tint ? 'tinted' : 'soft'}
          tokens={profile.edge === undefined
            ? alternateTokens({ ...defaults, alternate: primary })
            : { ...studioTokens({ ...defaults, ...profile, primary }), '--edge-weight': profile.edge }}>
          <section aria-label={profile.title}>
            <h2>{profile.title}</h2><p>{profile.note}</p>
            <div className="finish-row">
              <UI.NavPanel items={links} activeId={active} onNavigate={item => setActive(item.id)} />
              <UI.Tabs value={period} onValueChange={v => setPeriod(String(v))}>
                <UI.TabsList aria-label="Период">
                  <UI.TabsTrigger value="day">День</UI.TabsTrigger>
                  <UI.TabsTrigger value="week">Неделя</UI.TabsTrigger>
                </UI.TabsList>
              </UI.Tabs>
            </div>
            <div className="finish-row">
              <UI.Input aria-label="Название" value={name} onChange={e => setName(e.target.value)} />
              <UI.Button aria-pressed={starred} onClick={() => setStarred(!starred)}><Star fill={starred ? 'currentColor' : 'none'} />Важное</UI.Button>
              <UI.Button variant="neutral" onClick={() => { setLevel(64); setGrid(true); setSnap(true); setStarred(false); setName('Коллекция'); setPeriod('day'); setActive('layers') }}>Сбросить</UI.Button>
            </div>
            <div className="finish-row">
              <UI.Label><UI.Checkbox checked={grid} onCheckedChange={setGrid} />Сетка</UI.Label>
              <UI.Label><UI.Switch checked={snap} onCheckedChange={setSnap} />Привязка</UI.Label>
              <UI.Slider value={level} onValueChange={v => setLevel(Number(v))}>
                <UI.SliderLabel className="sr-only">Масштаб</UI.SliderLabel>
                <UI.SliderControl><UI.SliderTrack><UI.SliderIndicator /></UI.SliderTrack><UI.SliderThumb /></UI.SliderControl>
              </UI.Slider>
            </div>
          </section>
        </UI.ThemeScope>)}
      </div>
    </main>
  </UI.ThemeScope>
}

export default { title: 'Foundations/Soft Touch', parameters: { layout: 'fullscreen' } } satisfies Meta
export const ComparisonLab: StoryObj = { render: () => <Comparison /> }
