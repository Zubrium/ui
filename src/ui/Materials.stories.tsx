import { useState } from 'react'
import { House, Inbox, Star } from 'lucide-react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { NavPanel } from './components/NavPanel'
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider } from './components/Sidebar/Sidebar'
import { Tabs, TabsList, TabsTrigger } from './primitives/navigation/tabs'
import { Button } from './primitives/actions/button'
import { materialAccents } from '@/styles/theme'
import { accentNames } from './accentNames'
import './materials.css'

const items = [
  { id: 'home', title: 'Главная', icon: House, to: '/home' },
  { id: 'inbox', title: 'Входящие', icon: Inbox, to: '/inbox' },
]
const finishes = [
  ['soft', 'Софт-тач', 'Акцент на тексте и иконке'],
  ['tinted', 'Цветной софт-тач', 'Тонкая тонировка пластика'],
]
function Comparison() {
  const [accent, setAccent] = useState<string>('blue')
  const [active, setActive] = useState('home')
  const [selected, setSelected] = useState('recent')
  const [starred, setStarred] = useState(true)
  const [white, setWhite] = useState(true)
  return (
    <main className="material-study" data-accent={accent}>
      <h1>Выбранное состояние</h1>
      <p>Выберите пункт в любой строке. Остальные образцы повторят выбор.</p>
      <div className="material-tools">
        <div role="group" aria-label="Цвет акцента">
          {materialAccents.map(key => (
            <button type="button" className="ui-focus" key={key} data-accent={key}
              aria-pressed={accent === key} onClick={() => setAccent(key)}>
              <span aria-hidden />{accentNames[key]}
            </button>
          ))}
        </div>
        <label><input type="checkbox" checked={white} onChange={event => setWhite(event.target.checked)} /> Фон карточки</label>
      </div>
      <SidebarProvider className="min-h-0">
        <div className="material-list" data-raised={white}>
          {finishes.map(([key, name, note]) => (
            <section key={key} data-material={key} aria-label={name}>
              <header><h2>{name}</h2><p>{note}</p></header>
              <SidebarMenu>
                {items.map(({ id, title, icon: Icon }) => (
                  <SidebarMenuItem key={id}>
                    <SidebarMenuButton isActive={active === id} aria-pressed={active === id} onClick={() => setActive(id)}>
                      <Icon /><span>{title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
              <div className="material-nav">
                <NavPanel items={items} activeId={active} onNavigate={item => setActive(item.id)} />
              </div>
              <Tabs value={selected} onValueChange={value => setSelected(String(value))}>
                <TabsList aria-label="Период">
                  <TabsTrigger value="recent">День</TabsTrigger>
                  <TabsTrigger value="week">Неделя</TabsTrigger>
                </TabsList>
              </Tabs>
              <Button variant="ghost" aria-pressed={starred} onClick={() => setStarred(!starred)}>
                <Star />Важное
              </Button>
            </section>
          ))}
        </div>
      </SidebarProvider>
    </main>
  )
}

export default { title: 'Foundations/Materials', parameters: { layout: 'fullscreen' } } satisfies Meta
export const ComparisonLab: StoryObj = { name: 'Сравнение', render: () => <Comparison /> }
