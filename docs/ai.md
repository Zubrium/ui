# Zubrium UI для ИИ

Пакет содержит MCP сервер для поиска публичного API и Skill с правилами
композиции интерфейсов. MCP работает через stdio в локальном процессе клиента.
Он не изменяет файлы проекта и не требует доступа к приложению.

## MCP

Нужны Node.js 22.12 или новее и доступ к GitHub Packages. Настройте реестр
для области `@zubrium` в пользовательском или проектном `.npmrc`.

~~~ini
@zubrium:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
~~~

Для доступа к GitHub Packages используйте токен GitHub с правом
`read:packages` в переменной окружения `NODE_AUTH_TOKEN`. Передайте
переменную процессу редактора. Не сохраняйте токен в репозитории.

### Codex

~~~toml
[mcp_servers.zubrium-ui]
command = "npx"
args = ["--yes", "--package=@zubrium/ui@0.5.0", "zubrium-ui-mcp"]
env_vars = ["NODE_AUTH_TOKEN"]
~~~

### Cursor

В конфигурации MCP добавьте сервер в `mcpServers`.

~~~json
{
  "mcpServers": {
    "zubrium-ui": {
      "command": "npx",
      "args": ["--yes", "--package=@zubrium/ui@0.5.0", "zubrium-ui-mcp"]
    }
  }
}
~~~

### VS Code

В `.vscode/mcp.json` добавьте сервер в `servers`.

~~~json
{
  "servers": {
    "zubrium-ui": {
      "type": "stdio",
      "command": "npx",
      "args": ["--yes", "--package=@zubrium/ui@0.5.0", "zubrium-ui-mcp"]
    }
  }
}
~~~

Замените версию в команде на версию UI-кита в проекте. Если пакет уже
установлен, можно запускать `node node_modules/@zubrium/ui/dist/ai/server.mjs`.

### Инструменты

| Инструмент | Назначение |
| --- | --- |
| `search_components` | Поиск по имени и назначению на русском и английском. Параметры `query`, `kind`, `limit`. |
| `get_component` | Публичный импорт, свойства, определения типов и части компонента. Например, `name: "Table.Row"`. |
| `get_design_tokens` | Имена и объявленные значения токенов выбранной категории. |
| `get_guidance` | Правила Skill, справка по API или примеры композиции. |

Ресурсы `zubrium://guidance/skill`, `zubrium://guidance/api` и
`zubrium://guidance/composition` доступны клиентам, которые поддерживают
MCP Resources. Каталог строится из экспортов текущей версии. Для компонентов
с несколькими режимами смотрите поля `variants` и `typeDefinitions`.
Полное определение наследуемых HTML и сторонних свойств находится в
типах установленного пакета. Значения токенов зависят от темы и плотности.

## Skill

Установите Skill из публичного репозитория

~~~bash
npx skills add Zubrium/ui --skill zubrium-ui
~~~

Для ручной установки скопируйте каталог `skills/zubrium-ui` в каталог
Skills вашего агента. Он содержит `SKILL.md` и справочные примеры.
Skill работает самостоятельно, MCP добавляет поиск по API.
