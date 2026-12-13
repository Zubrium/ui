import { useId, useState, type CSSProperties } from 'react'
import { Toast } from '@base-ui/react/toast'
import { Check, ChevronDown, Download, Layers, Moon, Plus, RotateCcw, Sun, SlidersHorizontal, Folder } from 'lucide-react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import * as UI from '@/index'
import { adjustments, alternateTokens, defaults, exportStudio, presets, studioTokens, type Adjustment, type Settings } from '@/styles/studio'
import './studio.css'

const sliders = Object.keys(adjustments) as Adjustment[]
const densityNames = { compact: 'Компактно', comfortable: 'Обычно', spacious: 'Свободно' } as const
const nav = [
  { id: 'projects', title: 'Проекты', icon: Folder, to: '/projects' },
  { id: 'layers', title: 'Слои', icon: Layers, to: '/layers' },
  { id: 'settings', title: 'Параметры', icon: SlidersHorizontal, to: '/settings' },
]
const formats = { svg: 'Вектор · SVG', png: 'Изображение · PNG', pdf: 'Документ · PDF' }

function Sample({ settings }: { settings: Settings }) {
  const id = useId()
  const [tab, setTab] = useState('projects')
  const [name, setName] = useState('Коллекция 04')
  const [level, setLevel] = useState(68)
  const [saved, setSaved] = useState(false)
  const { add, toasts } = Toast.useToastManager()
  function notify(message: string) {
    add({ title: message, description: name || 'Без названия' })
  }
  return <div className="ms-samples">
    <UI.Card>
      <UI.CardHeader><UI.CardTitle>Действия</UI.CardTitle></UI.CardHeader>
      <UI.CardContent className="ms-stack">
        <div className="ms-row">
          <UI.Button variant="primary" onClick={() => notify('Настройки сохранены')}><Check />Сохранить</UI.Button>
          <UI.Button variant="secondary" onClick={() => setSaved(!saved)} aria-pressed={saved}>{saved ? 'В избранном' : 'Избранное'}</UI.Button>
          <UI.Button variant="neutral" onClick={() => setSaved(false)}>Отменить</UI.Button>
        </div>
        <div className="ms-row">
          <UI.Button style={alternateTokens(settings)} onClick={() => notify('Создана копия')}><Plus />Копия</UI.Button>
          <UI.TooltipProvider><UI.Tooltip>
            <UI.TooltipTrigger render={<UI.Button variant="ghost" />}>Подсказка</UI.TooltipTrigger>
            <UI.TooltipContent>Копия использует второй основной цвет.</UI.TooltipContent>
          </UI.Tooltip></UI.TooltipProvider>
          <UI.AlertDialog>
            <UI.AlertDialogTrigger render={<UI.Button variant="destructive" />}>Удалить</UI.AlertDialogTrigger>
            <UI.AlertDialogContent>
              <UI.AlertDialogHeader><UI.AlertDialogTitle>Очистить название?</UI.AlertDialogTitle>
                <UI.AlertDialogDescription>Изменится только образец в редакторе.</UI.AlertDialogDescription></UI.AlertDialogHeader>
              <UI.AlertDialogFooter><UI.AlertDialogCancel>Отмена</UI.AlertDialogCancel><UI.AlertDialogAction onClick={() => setName('')}>Очистить</UI.AlertDialogAction></UI.AlertDialogFooter>
            </UI.AlertDialogContent>
          </UI.AlertDialog>
        </div>
        <UI.Separator />
        <div className="ms-row">
          <UI.Label><UI.Checkbox defaultChecked />Сетка</UI.Label>
          <UI.Label><UI.Switch defaultChecked />Привязка</UI.Label>
          <UI.Label><UI.Checkbox disabled />Архив</UI.Label>
        </div>
        <UI.RadioGroup className="ms-row" aria-label="Режим вывода" defaultValue="rgb">
          <UI.Label><UI.RadioGroupItem value="rgb" />Экран</UI.Label>
          <UI.Label><UI.RadioGroupItem value="print" />Печать</UI.Label>
        </UI.RadioGroup>
        <UI.Slider value={level} onValueChange={v => setLevel(Number(v))}>
          <div className="flex justify-between"><UI.SliderLabel>Масштаб</UI.SliderLabel><UI.SliderValue /></div>
          <UI.SliderControl><UI.SliderTrack><UI.SliderIndicator /></UI.SliderTrack><UI.SliderThumb /></UI.SliderControl>
        </UI.Slider>
      </UI.CardContent>
    </UI.Card>
    <UI.Card>
      <UI.CardHeader><UI.CardTitle>Параметры файла</UI.CardTitle></UI.CardHeader>
      <UI.CardContent className="ms-stack">
        <UI.Field invalid={!name.trim()}>
          <UI.FieldLabel>Название</UI.FieldLabel>
          <UI.Input value={name} onChange={event => setName(event.target.value)} />
          {!name.trim() && <UI.FieldError match>Введите название</UI.FieldError>}
        </UI.Field>
        <div className="grid gap-2">
          <UI.Label htmlFor={id}>Формат</UI.Label>
          <UI.Select items={formats} defaultValue="svg">
            <UI.SelectTrigger id={id} aria-label="Формат"><UI.SelectValue /></UI.SelectTrigger>
            <UI.SelectContent>{Object.entries(formats).map(([key,title]) => <UI.SelectItem key={key} value={key}>{title}</UI.SelectItem>)}</UI.SelectContent>
          </UI.Select>
        </div>
        <UI.Label className="grid gap-2">Заметка<UI.Textarea placeholder="Добавить описание" /></UI.Label>
        <UI.Progress value={level}><div className="flex justify-between"><UI.ProgressLabel>Подготовка</UI.ProgressLabel><UI.ProgressValue /></div></UI.Progress>
      </UI.CardContent>
    </UI.Card>
    <div className="ms-stack">
      <UI.NavPanel items={nav} activeId={tab} onNavigate={item => setTab(item.id)} />
      <UI.Tabs value={tab} onValueChange={v => setTab(String(v))}>
        <UI.TabsList aria-label="Разделы">{nav.map(item => <UI.TabsTrigger key={item.id} value={item.id}>{item.title}</UI.TabsTrigger>)}</UI.TabsList>
        {nav.map(item => <UI.TabsContent key={item.id} value={item.id}>
          <UI.Breadcrumb><UI.BreadcrumbList><UI.BreadcrumbItem>
            <UI.BreadcrumbLink render={<button type="button" onClick={() => setTab('projects')} />}>Студия</UI.BreadcrumbLink>
          </UI.BreadcrumbItem><UI.BreadcrumbSeparator /><UI.BreadcrumbItem><UI.BreadcrumbPage>{item.title}</UI.BreadcrumbPage></UI.BreadcrumbItem></UI.BreadcrumbList></UI.Breadcrumb>
        </UI.TabsContent>)}
      </UI.Tabs>
    </div>
      <div className="ms-stack">
        <UI.Table>
          <UI.TableHeader><UI.TableRow><UI.TableHead>Файл</UI.TableHead><UI.TableHead>Статус</UI.TableHead></UI.TableRow></UI.TableHeader>
          <UI.TableBody>
            <UI.TableRow><UI.TableCell>{name || 'Без названия'}</UI.TableCell><UI.TableCell><UI.Badge>Готов</UI.Badge></UI.TableCell></UI.TableRow>
            <UI.TableRow><UI.TableCell><UI.Skeleton className="h-3 w-20" /></UI.TableCell><UI.TableCell><UI.Spinner label="Загрузка" /></UI.TableCell></UI.TableRow>
          </UI.TableBody>
        </UI.Table>
        <UI.Alert variant="success"><UI.AlertTitle>Синхронизация завершена</UI.AlertTitle></UI.Alert>
      </div>
      <div className="ms-row ms-wide">
        <UI.Dialog><UI.DialogTrigger render={<UI.Button variant="neutral" />}>Диалог</UI.DialogTrigger>
          <UI.DialogContent><UI.DialogHeader><UI.DialogTitle>Свойства</UI.DialogTitle><UI.DialogDescription>{name || 'Без названия'}</UI.DialogDescription></UI.DialogHeader>
            <UI.DialogClose render={<UI.Button />}>Готово</UI.DialogClose></UI.DialogContent>
        </UI.Dialog>
        <UI.DropdownMenu><UI.DropdownMenuTrigger render={<UI.Button variant="neutral" />}>Меню<ChevronDown /></UI.DropdownMenuTrigger>
          <UI.DropdownMenuContent><UI.DropdownMenuItem onClick={() => notify('Копия создана')}>Дублировать</UI.DropdownMenuItem>
            <UI.DropdownMenuItem onClick={() => setSaved(!saved)}>{saved ? 'Убрать из избранного' : 'В избранное'}</UI.DropdownMenuItem></UI.DropdownMenuContent>
        </UI.DropdownMenu>
        <UI.Popover><UI.PopoverTrigger render={<UI.Button variant="secondary" />}>Панель</UI.PopoverTrigger>
          <UI.PopoverContent aria-label="Видимость"><UI.Label><UI.Switch defaultChecked />Показывать слои</UI.Label></UI.PopoverContent></UI.Popover>
        <UI.Collapsible><UI.CollapsibleTrigger render={<UI.Button variant="link" />}>Состав</UI.CollapsibleTrigger>
          <UI.CollapsibleContent>3 слоя, 2 цвета</UI.CollapsibleContent></UI.Collapsible>
      </div>
    <UI.ToastViewport>{toasts.map(toast => <UI.ToastRoot key={toast.id} toast={toast}><div><UI.ToastTitle /><UI.ToastDescription /></div><UI.ToastClose /></UI.ToastRoot>)}</UI.ToastViewport>
  </div>
}

function Preview({ settings, dark }: { settings: Settings; dark: boolean }) {
  return <UI.ThemeScope mode={dark ? 'dark' : 'light'} accent="auto" material={settings.material} density={settings.density} tokens={studioTokens(settings)}>
    <UI.ToastProvider><Sample settings={settings} /></UI.ToastProvider>
  </UI.ThemeScope>
}

function Studio() {
  const [s, set] = useState(defaults)
  const [dark, setDark] = useState(false)
  const [compare, setCompare] = useState(false)
  function change<K extends keyof Settings>(key: K, value: Settings[K]) {
    set(current => ({ ...current, [key]: value }))
    setCompare(false)
  }
  function download() {
    const url = URL.createObjectURL(new Blob([exportStudio(s)], { type: 'text/css' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'soft-touch.css'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  return <main className="ms">
    <header className="ms-row">
      <h1>Material Studio</h1>
      <UI.Button variant="ghost" aria-pressed={compare} onClick={() => setCompare(!compare)}>{compare ? 'Редактор' : 'Сравнить'}</UI.Button>
      <UI.Button variant="neutral" size="icon" aria-label="Тёмный образец" aria-pressed={dark} onClick={() => setDark(!dark)}>{dark ? <Sun /> : <Moon />}</UI.Button>
      {!compare && <UI.Button onClick={download}><Download />Скачать CSS</UI.Button>}
    </header>
    {compare ? <div className="ms-compare">{presets.map(({name, settings}) => {
      const current = { ...settings, primary: s.primary, alternate: s.alternate, density: s.density }
      return <section key={name}>
        <div className="ms-row"><h2>{name}</h2><UI.Button size="sm" onClick={() => { set(current); setCompare(false) }}>Применить</UI.Button></div>
        <Preview settings={current} dark={dark} />
      </section>
    })}</div> :
    <div className="ms-workspace">
      <aside className="ms-tools">
        <div className="ms-row"><h2>Материал</h2><UI.Button variant="ghost" size="sm" onClick={() => set(defaults)}><RotateCcw />Сбросить</UI.Button></div>
        <div className="ms-row">
          <label>Основной<input type="color" value={s.primary} onChange={e => change('primary', e.target.value)} /></label>
          <label>Второй<input type="color" value={s.alternate} onChange={e => change('alternate', e.target.value)} /></label>
        </div>
        <label>Покрытие<select value={s.material} onChange={e => change('material', e.target.value as Settings['material'])}>
          <option value="soft">Софт-тач</option><option value="tinted">Цветной софт-тач</option>
        </select></label>
        <label>Плотность<select value={s.density} onChange={e => change('density', e.target.value as UI.Density)}>
          {Object.entries(densityNames).map(([key,label]) => <option key={key} value={key}>{label}</option>)}
        </select></label>
        {sliders.map(key => {
          const [name,min,max,unit] = adjustments[key]
          return <label key={key}>{name}<span>{s[key]}{unit}</span>
            <input aria-label={name} type="range" style={{ '--portion': ((s[key] - min) / (max - min)) * 100 + '%' } as CSSProperties} min={min} max={max} step={key === 'offset' ? .5 : 1} value={s[key]}
              onChange={event => {
                const value = Number(event.target.value)
                if (key === 'tint') set({ ...s, material: 'tinted', tint: value })
                else change(key, value)
              }} />
          </label>
        })}
      </aside>
      <Preview settings={s} dark={dark} />
    </div>}
  </main>
}

export default { title: 'Foundations/Material Studio', parameters: { layout: 'fullscreen' } } satisfies Meta
export const Editor: StoryObj = { render: () => <Studio /> }

export const States: StoryObj = {
  render: function States() {
    const [saved, setSaved] = useState(false)
    return (
      <UI.Card className="mx-auto my-6 max-w-md">
        <UI.CardHeader><UI.CardTitle>Права редактора</UI.CardTitle></UI.CardHeader>
        <UI.CardContent className="grid gap-5">
          <UI.Label className="grid gap-2">Проект<UI.Input readOnly value="Линия 04" /></UI.Label>
          <UI.Label className="grid gap-2">Почта<UI.Input aria-invalid aria-describedby="mail-error" defaultValue="editor@" /></UI.Label>
          <span id="mail-error" className="text-sm text-destructive">Добавьте домен после @.</span>
          <UI.Label><UI.Checkbox indeterminate readOnly />Часть файлов доступна</UI.Label>
          <UI.Label><UI.Checkbox disabled checked />Просмотр</UI.Label>
          <UI.Label><UI.Switch defaultChecked />Редактирование</UI.Label>
          <div className="flex flex-wrap gap-3">
            <UI.Button aria-pressed={saved} onClick={() => setSaved(!saved)}>{saved && <Check />}В избранном</UI.Button>
            <UI.Button disabled>Отправить</UI.Button>
          </div>
        </UI.CardContent>
      </UI.Card>
    )
  },
}
