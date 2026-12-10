# @onix/ui-kit

Отдельный UI-слой ONIX: дизайн-токены, shadcn/Base UI примитивы, layout- и brand-компоненты, а также Storybook.

Репозиторий: https://github.com/Zubrium/ui.git

## Структура

```text
src/
  styles/     токены и Tailwind-маппинг (canonical source)
  lib/        утилиты и общие типы
  hooks/      useColorTheme, useDocumentMeta
  ui/         примитивы, layout, составные компоненты и *.stories.tsx
.storybook/   конфигурация Storybook
eslint.config.js  переиспользуемые правила UI-слоя
components.json   источник истины для shadcn CLI
```

## Команды

```bash
npm ci
npm run lint
npm run typecheck
npm test
npm run storybook         # Storybook локально
npm run build-storybook   # статическая сборка Storybook
npm run build             # dist/index.js + dist/styles.css + dist/index.d.ts
```

Storybook 10 требует Node 22+. Для GitHub Pages используется `STORYBOOK_BASE_PATH=/<repo>/` (в workflow подставляется имя репозитория автоматически, сейчас `/ui/`).

`npm run build` выполняет сборки в порядке JS → CSS → типы. Отдельный CSS-entry
нужен, чтобы Geist остался внешними `.woff2`-файлами: library-режим Vite
инлайнит ассеты и раздувал бы `styles.css` до ~142 kB base64.

## Каталог примитивов

Исходники в `src/ui/primitives` и каталог Storybook используют одни группы.

| Группа | Примитивы |
| --- | --- |
| Actions | Button, ButtonLink |
| Forms | Checkbox, Field, Input, Label, RadioGroup, Select, Slider, Switch, Textarea |
| Navigation | Breadcrumb, Tabs |
| Overlays | AlertDialog, Dialog, DropdownMenu, Popover, Tooltip |
| Feedback | Alert, Progress, Skeleton, Spinner, Toast |
| Display | Badge, Card, Collapsible, Separator, Table |

В **Foundations → Surfaces** можно сравнить NavPanel, карточки, поля, кнопки и диалог. Переключатели **Theme** и **Palette** работают независимо. **Custom tokens** показывает пример переопределения цветов, в том числе у открытого диалога.

Поля и переключатели используют плоские поверхности с контуром и явным фокусом. Карточки используют лёгкую тень и блик по кромке. Меню, диалоги и уведомления используют более заметную тень. Порядок всплывающих панелей задают `--layer-modal`, `--layer-popover` и `--layer-toast`.

## Потребители

Frontend подключает пакет как `file:../ui-kit`:

```ts
import { Button, Card, useDocumentMeta } from '@onix/ui-kit'
import '@onix/ui-kit/styles.css'
```

Правило против literal-цветов экспортируется для frontend:

```js
import { uiKitColorPlugin } from '@onix/ui-kit/eslint'
```

## Темы и переопределение токенов

По умолчанию действует нейтральная светлая палитра. Чтобы выбрать режим или палитру ONIX, установите атрибуты на `<html>`.

```html
<html lang="ru" data-theme="dark" data-palette="onix">
```

`data-theme` принимает `light` или `dark`. `data-palette` можно опустить, чтобы использовать нейтральную палитру. Хук `useColorTheme` переключает режим независимо от палитры.

Для собственной палитры загрузите переопределения после `@onix/ui-kit/styles.css` и задайте их на том же корневом элементе. Порталы меню, диалогов и уведомлений наследуют токены документа.

```css
:root[data-palette='studio'] {
  --surface-solid: #eaf2ef;
  --surface-raised: #f7fffc;
  --surface-overlay: #f0fff8;
  --color-accent: #186557;
  --color-accent-hover: #115446;
  --color-accent-text: #15574b;
  --color-accent-soft: #87cabb;
  --color-on-accent: #ffffff;
  --color-focus: #185f97;
}
```

Установите `data-palette="studio"`. Для тёмного режима задайте отдельные значения в `:root[data-palette='studio'][data-theme='dark']`. Меняйте акцент вместе с `--color-on-accent` для контраста текста на кнопках. Карточки и диалоги используют `--color-highlight`, `--color-shadow`, `--stroke-surface-gradient`, `--shadow-card` и `--shadow-overlay`. Навигация использует отдельные токены `--stroke-panel-gradient` и `--shadow-capsule`. Полный список находится в `src/styles/tokens.css`.
