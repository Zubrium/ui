import type { Meta, StoryObj } from '@storybook/react-vite'
import { ArrowUpRight, Check, Plus } from 'lucide-react'
import { useState } from 'react'
import { ThemeScope, primaryTokens } from '@/styles/theme'
import { Button } from './primitives/actions/button'
import { Card, CardContent, CardHeader, CardTitle } from './primitives/display/card'
import { Checkbox } from './primitives/forms/checkbox'
import { Switch } from './primitives/forms/switch'
import { Input } from './primitives/forms/input'
import { Label } from './primitives/forms/label'
import { Popover, PopoverContent, PopoverTrigger } from './primitives/overlays/popover'
import { Progress, ProgressLabel, ProgressValue } from './primitives/feedback/progress'

type StudioArgs = { fill: string; foreground: string; hover: string; radius: number }
// Storybook color controls require concrete initial color values.
// eslint-disable-next-line onix-ui/no-hardcoded-colors
const defaults = { fill: '#275caa', foreground: '#ffffff', hover: '#184683', radius: 32 }
const meta = {
  title: 'Foundations/Themes',
  args: defaults,
  argTypes: {
    fill: { control: 'color' },
    foreground: { control: 'color' },
    hover: { control: 'color' },
    radius: { control: { type: 'range', min: 4, max: 40 } },
  },
} satisfies Meta<StudioArgs>
export default meta
type Story = StoryObj<StudioArgs>

export const Studio: Story = {
  render: ({ fill, foreground, hover, radius }) => (
    <main className="mx-auto max-w-5xl py-6">
      <h1 className="text-3xl font-semibold tracking-tight">Темы мастерской</h1>
      <p className="mt-2 mb-7 max-w-prose text-muted-foreground">
        Выберите цвет и радиус в Controls. Откройте «Доступ», чтобы проверить тему во всплывающей панели.
      </p>
      <div className="grid gap-5 md:grid-cols-2">
        {(['light', 'dark'] as const).map(mode => (
          <ThemeScope key={mode} mode={mode} primary={{ fill, foreground, hover, text: 'var(--color-info)' }}
            tokens={{ '--radius-control': `${radius}px` }}>
            <section className="rounded-2xl bg-background p-4 sm:p-7">
              <h2 className="mb-5 text-lg font-medium">{mode === 'light' ? 'Дневная смена' : 'Ночная смена'}</h2>
              <Card>
                <CardHeader><CardTitle>Чертежи светильника</CardTitle></CardHeader>
                <CardContent className="grid gap-6">
                  <Progress value={75}>
                    <div className="flex justify-between"><ProgressLabel>Готовность</ProgressLabel><ProgressValue /></div>
                  </Progress>
                  <Label><Switch defaultChecked /> Уведомлять команду</Label>
                  <div className="flex flex-wrap gap-3">
                    <Popover>
                      <PopoverTrigger render={<Button />}><Plus />Доступ</PopoverTrigger>
                      <PopoverContent aria-label="Доступ к чертежам">
                        <Label><Checkbox defaultChecked />Разрешить скачивание</Label>
                      </PopoverContent>
                    </Popover>
                    <Button style={primaryTokens({ fill: 'var(--color-success)', foreground: 'var(--surface-raised)', text: 'var(--color-success)', hover: 'color-mix(in srgb, var(--color-success), var(--color-ink) 25%)' })}
                      onClick={event => event.currentTarget.closest('section')?.querySelector<HTMLInputElement>('input[type=text]')?.focus()}>
                      <ArrowUpRight />К названию
                    </Button>
                  </div>
                  <Label className="grid gap-2">Название<Input type="text" defaultValue="Линия 04" /></Label>
                </CardContent>
              </Card>
            </section>
          </ThemeScope>
        ))}
      </div>
    </main>
  ),
}

export const States: Story = {
  render: function States() {
    const [saved, setSaved] = useState(false)
    return (
      <Card className="mx-auto max-w-md">
        <CardHeader><CardTitle>Права редактора</CardTitle></CardHeader>
        <CardContent className="grid gap-5">
          <Label className="grid gap-2">Проект<Input readOnly value="Линия 04" /></Label>
          <Label className="grid gap-2">Почта<Input aria-invalid aria-describedby="mail-error" defaultValue="editor@" /></Label>
          <span id="mail-error" className="text-sm text-destructive">Добавьте домен после @.</span>
          <Label><Checkbox indeterminate readOnly />Часть файлов доступна</Label>
          <Label><Checkbox disabled checked />Просмотр</Label>
          <Label><Switch defaultChecked />Редактирование</Label>
          <div className="flex flex-wrap gap-3">
            <Button aria-pressed={saved} onClick={() => setSaved(!saved)}>{saved && <Check />}В избранном</Button>
            <Button disabled>Отправить</Button>
          </div>
        </CardContent>
      </Card>
    )
  },
}
