---
name: zubrium-ui
description: Build and edit React interfaces using the public @zubrium/ui design system. Use when a project uses Zubrium UI or the user requests it, including layouts, typography, forms, navigation, overlays and themes.
---

# Zubrium UI

Build the requested interface from the published package. Read the consumer's
package manifest and existing UI first. Match its installed version and preserve
the user's routing, data flow, language and design intent.

1. Check public exports and props. If the Zubrium MCP is connected, use
   `search_components` and `get_component`. Otherwise read the installed
   declarations under the package's public entry points.
2. Compose pages with `Page`, `Section`, `Container`, `Stack`, `Grid` and
   `Split`. Use `Anchor` and `Position` for local layers. Add `Separator`
   explicitly. Use `Heading` for semantic headings and `Text` for text roles.
3. Import from `@zubrium/ui/layouts`, `@zubrium/ui/primitives` or
   `@zubrium/ui/components` as appropriate. Import `@zubrium/ui/styles.css`
   once at the application entry. Check narrow component entry points when
   optional peer dependencies matter.
4. Use kit tokens and variants. Set responsive values with `base` and named
   breakpoints. Prefer semantic HTML, labels, keyboard access and visible
   focus. Keep decorative layers outside the focus order.
5. Compose compound components according to their API. Use `Overlay` for
   dialogs and sheets, `Menu` for menus, `Calendar` for date modes and
   `Media` for playback. Keep state in the consuming application.
6. Never invent props or import private source paths. If a capability is
   missing, explain the gap and use the closest supported composition.

Read [references/composition.md](references/composition.md) for examples and
[references/api.md](references/api.md) for entry points and theme guidance.
