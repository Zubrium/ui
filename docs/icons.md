# Иконки

UI kit использует локальные SVG Google Material Symbols Rounded с весом 500.
По умолчанию включена заливка. Для отдельных случаев доступен контурный вариант.

```tsx
import { Icon } from '@zubrium/ui'
import { Home } from '@zubrium/ui/icons'

<Icon name="home" size={20} />
<Icon name="home" variant="outline" aria-label="Главная" role="img" />
<Home className="size-5" />
```

Иконки наследуют цвет текста. Декоративные SVG скрыты от скринридера.
Для самостоятельной смысловой иконки передайте `aria-label` и `role="img"`.
Размер задаётся через `size` или CSS. Сетевых запросов при отображении нет.

Список имён доступен в типе `SymbolName` и в `src/ui/icons/paths.ts`.
Для обновления набора измените таблицу в `scripts/update-material-symbols.py`
и запустите этот скрипт. Он получает закреплённую версию SVG через npm.
Лицензия Apache 2.0 и сведения об авторстве находятся в
`licenses/material-symbols`.
