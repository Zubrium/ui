# Раскладки и слои

Импортируйте раскладки из `@zubrium/ui/layouts` и один раз подключите
`@zubrium/ui/styles.css`. Компоненты не требуют пользовательского CSS.

## Позиционирование

```tsx
import { Anchor, Position } from '@zubrium/ui/layouts'

<Anchor isolate>
  <img src="/landscape.webp" alt="Горное озеро" />
  <Position position="absolute" localLayer="foreground"
    placement="block-end-inline-start" insetInlineStart="md" insetBlockEnd="md">
    Горное озеро
  </Position>
</Anchor>
```

Anchor создаёт containing block с `position: relative`. Опция `isolate`
создаёт отдельный stacking context через `isolation: isolate`. По умолчанию
изоляция выключена. Используйте её для локальных слоёв в пределах иллюстрации
или карточки. Порядок снизу вверх — `background`, `content`, `decoration`,
`foreground`. Декор, не перехватывающий ввод, получает `pointerEvents="none"`.

Глобальные слои идут снизу вверх — `navigation`, `cookie`, `modal`,
`popover`, `toast`. Реестр `GLOBAL_LAYERS` ссылается на CSS-токены кита.
`layer="overlay"` равен `layer="modal"`, а `layer="base"` оставляет
`z-index: auto`. Типы запрещают одновременно передавать `layer` и
`localLayer`. Локальные слои используйте внутри `Anchor isolate`.

Position поддерживает `static`, `relative`, `absolute`, `fixed` и `sticky`.
Абсолютное позиционирование использует ближайший подходящий containing block.
Fixed обычно привязан к viewport. Transform и некоторые другие CSS-свойства
могут изменить containing block и создать stacking context.

Пресеты `placement` задают логические углы или центр. Отступы принимают
токены `none`, `xs`, `sm`, `md`, `lg`, `xl`, числа в пикселях и CSS-значения.
Приоритет от высокого к низкому — отдельные логические отступы, логические
оси, физические стороны, общий `inset`, пресет. `insetX` задаёт физические
левую и правую стороны при отсутствии более конкретного значения.
Логические стороны следуют направлению документа, включая RTL. Центр
использует `translate` для смещения на половину размера элемента.

Anchor, Position и раскладки принимают HTML-пропсы, `ref`, `className`,
`aria-*`, `data-*` и полиморфный `as`. Пользовательский `style` применяется
после стилей кита и может их переопределить. Для пользовательского компонента
`as` он должен передавать полученные пропсы и ref DOM-элементу.

## Порталы

У дочернего элемента не получится выйти из stacking context родителя даже
с большим z-index. Для диалогов, меню и popover используйте компоненты кита,
которые помещают содержимое в портал. ToastViewport также использует портал
в body и принимает `portalContainer` для явного выбора контейнера. Если
контейнер сам создаёт stacking context, порядок ограничен им. Для локальной
темы используйте ThemeScope, чтобы токены передавались в портал.

Backdrop и содержимое диалога используют уровень modal. Base UI управляет
порядком DOM, фокусом, блокировкой фона и Escape. Popover и toast используют
более высокие уровни. Position остаётся презентационным элементом и не
заменяет Dialog или Popover.

## Адаптивность

```tsx
import { Grid, PageIntro, Split, Stack } from '@zubrium/ui/layouts'

<Stack direction={{ base: 'column', lg: 'row' }} gap={{ base: 'sm', md: 'lg' }}>
  <PageIntro layout="auto" eyebrow="Каталог" title="Материалы команды"
    description="Выберите раздел." />
  <Split ratio="2/1" collapse="md">
    <Grid columns={{ base: 1, sm: 2, lg: 3 }}>{/* карточки */}</Grid>
    <aside>Фильтры</aside>
  </Split>
</Stack>
```

`base` обязателен. Значение действует до следующего указанного порога,
пропущенные пороги наследуют последнее значение. Пороги viewport совпадают
с BREAKPOINTS — xs 420, sm 640, md 768, lg 900, grid 960, xl 1024 px.
Скалярные значения Stack действуют на всех ширинах. Скаляры Grid сохраняют
прежнее сворачивание до одной колонки при ширине до 768 px. Для авторазмещения
используйте `minColumnWidth`. При ресайзе Grid число панелей должно
соответствовать числу колонок.

Split сворачивает горизонтальную раскладку по ширине viewport. `md`
означает до 768 px включительно, `lg` до 900 px, `never` отключает
сворачивание. В раскрытом состоянии применяется ratio для двух панелей.
Ручные размеры и сохранённая раскладка имеют приоритет при ресайзе.
Вертикальный Split использует ratio по высоте. Для ресайза на узком экране
ручки скрываются до раскрытия.

PageIntro с `layout="auto"` переходит к вертикальной композиции при ширине
собственного контейнера до 48rem. `vertical` и `horizontal` задают
композицию явно. Заголовок допускает перенос длинных слов. CSS container
queries требуют современного браузера.

## Миграция с 0.1.0

Существующие физические отступы, `insetX`, `base` и `overlay` остаются
доступны. Для новых экранов можно заменить `overlay` на `modal` и физические
углы на логические пресеты. Оберните иллюстрации в `Anchor isolate` и
замените ручные z-index на `localLayer`. Для адаптивных колонок передайте
объект с `base` и порогами. У Split изменена граница `lg` с 1024 на 900 px
и статический режим теперь соблюдает ratio при раскрытии. PageIntro
автоматически учитывает ширину вложенного контейнера.

## Первый экран

`Hero` объединяет заголовок, описание, действия и декоративную иллюстрацию.
Импорт доступен из `@zubrium/ui/layouts`. Подключите
`@zubrium/ui/styles.css` один раз в приложении.

```tsx
import { Hero } from '@zubrium/ui/layouts'
import { ButtonLink } from '@zubrium/ui/primitives'

<Hero
  layout="background"
  height="viewport"
  headerOffset="header"
  overlay="strong"
  title={<>Пространство для<br />новых возможностей</>}
  eyebrow="Платформа"
  description="Инструменты для вашей команды."
  actions={<ButtonLink render={<a href="/start" />}>Начать</ButtonLink>}
  illustration={<PlatformIllustration />}
  caption="Обзор платформы"
  navigation={<><a href="/about">О платформе</a><a href="/contact">Контакты</a></>}
  navigationLabel="Разделы платформы"
/>
```

`PlatformIllustration` может быть SVG, изображением или компонентом Lottie.
Hero скрывает декоративный слой от вспомогательных технологий и исключает
его из фокуса и обработки указателя. Пауза, загрузка и соблюдение
`prefers-reduced-motion` внутри иллюстрации остаются ответственностью
потребителя. Значимую информацию и интерактивные элементы размещайте в
текстовых слотах или за пределами иллюстрации.

### Параметры Hero

| Проп | Значения и поведение |
| --- | --- |
| `layout` | `split` по умолчанию или `background` с иллюстрацией под текстом. |
| `illustrationSide`, `ratio` | `start` / `end` и `balanced` / `copy-wide` / `art-wide` для split. Стороны учитывают RTL. |
| `align` | `start`, `center` (по умолчанию), `end` по вертикали. |
| `collapseAt` | `sm` (640px), `md` (768px, по умолчанию), `lg` (900px). Учитывается ширина самого Hero. |
| `mobileOrder` | `illustration-first` (по умолчанию) или `content-first`. Нижняя строка остаётся в потоке. |
| `illustrationSize` | `sm`, `md`, `lg`, `full` ограничивают высоту иллюстрации в одноколоночной композиции. |
| `height`, `headerOffset` | `content` (по умолчанию) или `viewport` с минимальной динамической высотой экрана. Отступ — `none`, `header` из токена шапки или число пикселей. Контент свободно увеличивает высоту. На низких экранах минимальная высота отключается. |
| `overlay` | `none`, `soft` (по умолчанию), `strong` для фоновой композиции. Проверяйте контраст с конкретной иллюстрацией. |
| `titleWidth`, `hyphenate` | `normal`, `wide` (по умолчанию), `none`; автоматические переносы выключены по умолчанию. Явные разрывы задаются через `<br />`. |

`title` выводится в единственном `h1`. Остальные слоты необязательны.
`navigation` принимает содержимое навигационной области, например ссылки.
Компонент принимает HTML-пропсы, `ref` и `as`. Пользовательский `style`
переопределяет стили кита. Для программной настройки отступа шапки передайте
число через `headerOffset`.

Для обычного двухколоночного экрана достаточно
`<Hero layout="split" ratio="copy-wide" title="Обзор" illustration={<Artwork />} />`.
Примеры всех композиций доступны в Storybook в разделе Layouts / Hero.

### PageIntro

`PageIntro` сохраняет прежний вид по умолчанию. Параметры `titleSize="display"`,
`descriptionSize="compact"` и `divider={false}` включают крупный заголовок,
компактное описание и отключают разделитель. `titleWidth` и `hyphenate`
управляют шириной и переносами. Заголовок и описание принимают React-контент.
