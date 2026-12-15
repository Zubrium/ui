# Public API

- `@zubrium/ui/layouts` provides Page, Section, Container, Stack, Grid, Split,
  Spacer, Anchor, Position, Collection and Hero.
- `@zubrium/ui/primitives` provides Heading, Text, Button, ButtonLink, fields,
  selection controls, tabs, feedback, cards and supporting parts.
- `@zubrium/ui/components` provides Navigation, Overlay, Menu, Table, Command,
  Calendar, Chart, Media, files, editors, Canvas, sound, color controls and
  ThemeToggle. Some components require optional peer dependencies. Check the
  package manifest and its narrower component entry points.
- `@zubrium/ui` exports the public API and theme helpers. Prefer narrow
  imports when possible. Load `@zubrium/ui/styles.css` once.

Use ThemeScope for a local theme. Theme and accent settings must be supported
by the installed version. The kit supplies light and dark tokens, focus styles
and motion preferences. Prefer semantic tokens over hardcoded colors.

Heading's `as` selects h1 through h6 independently of `size`. Text's
`variant` selects body, lead, caption or label. Both accept children, refs
and HTML attributes. Use one h1 for the page's main heading.

For exact prop types, ask the MCP for the component or read the installed
package declarations. Compound parts belong to their parent, for example
`Table.Row` and `Navigation.Provider`.
