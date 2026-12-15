# @zubrium/ui

Отдельный UI-слой ONIX: дизайн-токены, shadcn/Base UI примитивы, layout- и brand-компоненты, а также Storybook.

Репозиторий: https://github.com/Zubrium/ui.git

## Структура

```text
src/
  styles/     токены и Tailwind-маппинг (canonical source)
  lib/        утилиты и общие типы
  hooks/      useColorTheme, useDocumentMeta
  ui/
    primitives/ фундаментальные контролы и визуальные элементы
    components/ семейства компонентов с вариантами и состояниями
    layouts/    структуры размещения и коллекции
    __tests__/  проверки каталогов и поведения
  stories/fixtures/ локальные медиа для демонстраций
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
npm run test:browser -- --full  # после сборки Storybook
npm run test:gallery            # после сборки библиотеки и Storybook, экран 320 px
npm run test:workflows          # Chrome с тестовыми медиаустройствами
npm run build             # dist/index.js + dist/styles.css + dist/index.d.ts
```

Storybook 10 требует Node 22+. Для GitHub Pages используется `STORYBOOK_BASE_PATH=/<repo>/` (в workflow подставляется имя репозитория автоматически, сейчас `/ui/`).

`npm run build` выполняет сборки в порядке JS → CSS → типы. Отдельный CSS-entry
сохраняет Onest и JetBrains Mono отдельными файлами WOFF2 в dist/assets.
При ручной поставке копируйте каталог assets рядом со styles.css и сохраняйте
уведомления из [licenses/fonts](licenses/fonts). При сборке через Vite
импортируйте `@zubrium/ui/styles.css` один раз в точке входа приложения.

## Типографика

Для композиции используйте `Heading` и `Text` из `@zubrium/ui/primitives`.
Уровень заголовка задаётся через `as`, визуальный размер — через `size`.
Примеры сочетания с раскладками приведены в [документации](docs/layouts.md).


Интерфейс использует Onest Variable, код и сочетания клавиш — JetBrains Mono Variable.
Обе гарнитуры поставляются локально с кириллицей и латиницей. Geist доступен
для сравнения только в Storybook. Шрифты распространяются по SIL OFL 1.1.
[Руководство](src/ui/Guide.mdx) описывает роли, настройку плотности, локальные
переопределения и переход с Geist.

После сборки Storybook запустите `npm run test:typography`. Проверка сравнивает
лицензии в проекте и Storybook с установленными версиями Fontsource,
проверяет три плотности кнопок и фактические шрифты кириллицы и латиницы
в Chromium. При обновлении шрифтов сверяйте и обновляйте файлы в licenses/fonts.

## Каталог примитивов

Исходники в `src/ui/primitives` и каталог Storybook используют одни группы.

| Группа     | Примитивы                                                                   |
| ---------- | --------------------------------------------------------------------------- |
| Actions    | Button, ButtonLink                                                          |
| Forms      | Checkbox, Field, Input, Label, RadioGroup, Select, Slider, Switch, Textarea |
| Navigation | Breadcrumb, Tabs                                                            |
| Overlays   | Popover, Tooltip                                                            |
| Feedback   | Alert, Progress, Skeleton, Spinner, Toast                                   |
| Display    | Badge, Card, Collapsible, Separator                                        |

Составные сценарии представлены единым семейством с режимами: Navigation (капсула и боковая панель), Overlay (диалог, лист и подтверждение), Menu (выпадающее и контекстное), Table (семантическая и табличная с данными), Command (строка, палитра и Dock), Calendar (дата, диапазон и расписание), Chart (контейнер и аналитическая визуализация), Media (изображение, аудио, видео, анимация и embed). `Collection` находится в Layouts и поддерживает grid/list/carousel, загрузку страниц и виртуализацию. Foundations — справочный раздел Storybook вне этих трёх групп.

В **Foundations → Material Studio → Editor** можно сравнить NavPanel, карточки, поля, кнопки и диалог. Переключатели **Theme** и **Palette** работают независимо. **Custom tokens** показывает пример переопределения цветов, в том числе у открытого диалога.

Поля используют внутреннюю тень, а переключатели и кнопки выделены светлой кромкой. Фокус обозначен контрастным контуром. Карточки используют лёгкую тень и блик по кромке. Меню, диалоги и уведомления используют более заметную тень. Порядок всплывающих панелей задают `--layer-modal`, `--layer-popover` и `--layer-toast`.

## Потребители

Для установки из GitHub Packages добавьте в `.npmrc` проекта

```ini
@zubrium:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
```

Передайте в `NODE_AUTH_TOKEN` GitHub токен с доступом к пакетам
(`read:packages` для локального personal access token). В GitHub Actions
можно использовать `GITHUB_TOKEN`, если репозиторию предоставлен доступ к пакету.
Не сохраняйте токен в файлах проекта.

```bash
npm install @zubrium/ui
```

Подключение в приложении

```ts
import { Button, Card } from "@zubrium/ui/primitives";
import "@zubrium/ui/styles.css";
```

Правило против literal-цветов экспортируется для frontend:

```js
import { uiKitColorPlugin } from "@zubrium/ui/eslint";
```

## Выпуск пакета

При пуше в `main` workflow `ui-kit` запускает проверки, включая полную
браузерную матрицу. После успеха он публикует проверенную сборку в GitHub
Packages. Если `main` уже изменился, устаревший запуск пропускается.
Публикации выполняются последовательно с правом `packages: write`.

Первый выпуск использует версию из `package.json`. Следующие увеличивают
patch последней версии в реестре. Для minor или major измените версию в
`package.json` и `package-lock.json`. Автоматическая версия записывается
в публикуемый пакет. Повторный запуск для опубликованного коммита пропускается.

После первого выпуска владелец пакета может установить публичную видимость
в настройках GitHub Packages. Сделать публичный пакет снова приватным нельзя.
Проверьте связь пакета с `Zubrium/ui` и доступ Actions к нему.

## Темы и переопределение токенов

По умолчанию действует нейтральная светлая палитра. Чтобы выбрать режим или палитру ONIX, установите атрибуты на `<html>`.

```html
<html lang="ru" data-theme="dark" data-palette="onix"></html>
```

`data-theme` принимает `light` или `dark`. `data-palette` можно опустить, чтобы использовать нейтральную палитру. Хук `useColorTheme` переключает режим независимо от палитры.

Для собственной палитры загрузите переопределения после `@zubrium/ui/styles.css` и задайте их на том же корневом элементе. Порталы меню, диалогов и уведомлений наследуют токены документа.

```css
:root[data-palette="studio"] {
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

Установите `data-palette="studio"`. Для тёмного режима задайте отдельные значения в `:root[data-palette='studio'][data-theme='dark']`. Меняйте акцент вместе с `--color-on-accent` для контраста текста на кнопках. Глубину поверхностей задают токены `--rim`, `--shadow-capsule` и `--shadow-moving` в `src/styles/relief.css`.

## Локальные темы и несколько основных цветов

[Руководство Storybook](src/ui/Guide.mdx) описывает шкалы, клавиатурное управление и настройку состояний. Откройте **Foundations → Material Studio → Editor** для настройки материала и **States** для проверки полей.

```tsx
import { Button, ThemeScope, primaryTokens } from '@zubrium/ui'

const primary = { fill: '#214f98', foreground: '#ffffff', text: '#173e7a', hover: '#173e7a' }
const publish = { fill: '#176451', foreground: '#ffffff', text: '#104a3d', active: '#103c32' }

<ThemeScope mode="light" primary={primary} tokens={{ '--radius-control': '18px' }}>
  <Button>Сохранить</Button>
  <Button style={primaryTokens(publish)}>Опубликовать</Button>
</ThemeScope>
```

Для именованной палитры используйте селектор `:is(:root, [data-ui-scope])[data-palette="studio"]`. Указывайте режим вместе с палитрой при локальной смене освещения. ThemeScope переносит токены в порталы. Стили, заданные только на кнопке открытия, действуют внутри самой кнопки.

## Рабочие области

Панели редакторов, записи, воспроизведения, аналитики и планирования используют общий слой [workspace.css](src/styles/workspace.css). Внутри панели основной фон задаёт `--surface-raised`, рабочее поле использует `--surface-subtle`. Активные инструменты наследуют `--surface-selected` и `--selected-ink`. Тень `--shadow-moving` выделяет подвижные элементы. Вложенным группам инструментов отдельная тень не нужна.

Проверьте последовательность выбора файла, обработки, аннотации и вставки в документ в **Components → Editor → Workflows → Illustration**. В **Media → Files → Playback** доступен путь от записи до воспроизведения. Оба примера работают локально.

## Тестирование Storybook

Истории доступны в панели тестов Storybook и запускаются из терминала через Vitest в реальном Chromium. Проверки работают локально и не требуют облачного Chromatic addon. Каждая история получает тест рендера. Истории с `play` выполняют пользовательские действия и утверждения. axe проверяет доступность, а найденное нарушение завершает тест ошибкой. Для изменения существующей истории запустите её тест из панели или выполните полный набор.

```bash
npx playwright install chromium
npm run test:storybook:watch
npm run test:storybook
npm run test:storybook -- -t "Button"
```

`npm test` запускает изолированные unit-тесты. `npm run test:storybook` проверяет все истории, play-сценарии и axe в Chromium. `npm run test:gallery` проверяет страницы документации, 17 типов диаграмм и выбранные истории при ширине 320 px. `npm run test:visual` запускает полную матрицу размеров, тем и палитр. `npm run test:all` выполняет полный локальный набор проверок. В CI устанавливается Playwright Chromium, затем запускаются Storybook-тесты, сборки, галерея, визуальная матрица и сквозные сценарии.

## Браузерная проверка

Нужны Node 22.12+ и Playwright Chromium. Установите браузер командой `npx playwright install chromium`. Для системного браузера задайте `BROWSER_CHANNEL=chrome`. Сначала выполните `npm run build-storybook`. Скрипт сам запускает локальный сервер. Каждый снимок сохраняется в `output/playwright/`.

```bash
npm run test:browser
npm run test:browser -- --full
STORY_FILTER=navpanel npm run test:browser -- --full --reference
```

Быстрая проверка открывает все истории при ширине 375 px в двух режимах. Полная добавляет 768 и 1440 px, ONIX и Custom. Скрипт проверяет ширину документа, клавиатурные сценарии, состояния кнопок и запускает axe на мобильном размере. Флаг `--reference` сравнивает NavPanel с опубликованным Storybook в нейтральной палитре с допуском в один уровень на канал. Для этой проверки нужен доступ к GitHub Pages. Автоматические тесты дополняют ручную проверку фокуса, контраста и работы со скринридером.

## Модульные импорты

Стили подключаются один раз через `import '@zubrium/ui/styles.css'`. Для каталога доступны три общих входа `/primitives`, `/components` и `/layouts`. Семейства подключаются по владельцу через вложенные пути. Для каждого семейства установите его зависимости из таблицы ниже.

Корневой вход и `/components` статически загружают все семейства. Для их
использования установите также необязательные peer-зависимости из `package.json`.
Для подключения одного семейства используйте его вложенный вход.

| Вложенный вход | Единый компонент или layout | Дополнительные зависимости |
| --- | --- | --- |
| [`/components/navigation`](src/ui/components/Navigation/Guide.mdx) | Navigation: capsule и sidebar | Нет |
| [`/components/overlay`](src/ui/components/Overlay/Guide.mdx) | Overlay: dialog, sheet, alert | Нет |
| [`/components/menu`](src/ui/components/Menu/Guide.mdx) | Menu: dropdown и context | Нет |
| [`/components/table`](src/ui/components/Table/Guide.mdx) | Table: semantic и data | Нет |
| [`/components/commands`](src/ui/components/Command/Guide.mdx) | Command: inline, palette, dock | Нет |
| [`/components/sound`](src/ui/components/Sound/Guide.mdx) | SoundProvider, useSound | Нет |
| [`/components/calendar`](src/ui/components/Calendar/Guide.mdx) | Calendar: date, range, schedule | FullCalendar modules, luxon, rrule |
| [`/components/chart`](src/ui/components/Chart/Guide.mdx) | Chart: container и analytics | html-to-image для PNG |
| [`/components/media`](src/ui/components/Media/Guide.mdx) | Media: image, audio, video, animation, embed | lottie-web для animation |
| [`/components/files`](src/ui/components/Files/Guide.mdx) | FileInput и UploadQueue | Нет |
| [`/components/editor`](src/ui/components/TextEditor/Guide.mdx) | Editor | dompurify и Tiptap modules |
| [`/components/image-editor`](src/ui/components/ImageEditor/Guide.mdx) | ImageEditor | react-easy-crop |
| [`/components/canvas`](src/ui/components/Canvas/Guide.mdx) | Canvas | Нет |
| [`/layouts/collection`](src/ui/layouts/Collection/Guide.mdx) | Collection: grid, list, carousel | embla-carousel-react, @tanstack/react-virtual |

Старые корневые пути `/media`, `/files`, `/image`, `/editor`, `/canvas`, `/calendar`, `/charts`, `/collections` и `/interactions` удалены. Импортируйте поддержку и варианты только из вложенного входа своего семейства.

Для файлов и документов передайте собственные адаптеры. Демо используют временные ресурсы браузера. Сохранение на сервере и управление правами остаются у приложения. Для захвата медиа используйте HTTPS или localhost.

При проверке Storybook можно установить BROWSER_ENGINE=firefox или BROWSER_ENGINE=webkit. По умолчанию используется Chromium из Playwright. STORY_FILTER принимает регулярное выражение для идентификаторов историй. Тестовые медиаустройства в test:workflows не проверяют физическую камеру или реальное окно запроса разрешений.

## Раскладки и слои

[API и примеры раскладок](docs/layouts.md) · [Миграция на 0.4](docs/migration-0.4.md) · [Changelog](CHANGELOG.md).

## Инструменты для ИИ

Публичные MCP и Skill помогают агентам находить компоненты и собирать интерфейсы. Подключение описано в [руководстве](docs/ai.md).
