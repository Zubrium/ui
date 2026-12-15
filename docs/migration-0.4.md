# Миграция на 0.4

Компонент `PageIntro` и его типы удалены из публичного API. Удалите импорты
из `@zubrium/ui` и `@zubrium/ui/layouts`. Импортируйте `Heading` и `Text`
из `@zubrium/ui/primitives` или корневого entry point.

До обновления

```tsx
<PageIntro eyebrow="Каталог" title="Материалы команды" description="Выберите раздел." />
```

После обновления

```tsx
<Stack direction="column" gap="md">
  <Text variant="label">Каталог</Text>
  <Heading as="h1" size="display">Материалы команды</Heading>
  <Text variant="lead">Выберите раздел.</Text>
</Stack>
```

Для горизонтальной композиции задайте Stack адаптивное направление или
используйте Grid и Split. Разделитель добавляйте через Separator.
Размер заголовка задаётся независимо от уровня. Для явного переноса вставьте
`<br />` в содержимое Heading. Для ограничения ширины используйте `measure`.
Для фонового декора используйте Anchor isolate и Position clip с
`pointerEvents="none"` и `inert`. Высоту первого экрана задаёт
`Section minHeight="viewport" headerOffset="header"`.

Готовый Hero остаётся доступным для типовых экранов и использует новые
типографические примитивы. Подключение `@zubrium/ui/styles.css` сохраняется.
