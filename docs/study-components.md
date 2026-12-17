# Interactive study compositions

Import the components and their types from `@zubrium/ui` or `@zubrium/ui/components`. Storybook includes examples under Questions, Steps, SiteViewport, SelectionArea, EventReplay and BlockList.

- `ChoiceCards` and `RatingScale` use controlled values. For multiple choices, the application validates required selections. `SusQuestions` emits ten answers in order and leaves scoring to the application. Review the translation for your study.
- `Steps` receives the current step id and a change callback. A step may return a boolean or promise from `validate`. The application owns the step data and error messages.
- `SiteViewport` accepts HTTPS origins, viewport sizes and zoom. An optional trusted `EmbedAdapter` provides the bridge. Messages must match the frame window, origin and event allowlist. The browser may fire load even when framing is blocked by CSP or X-Frame-Options. Use the external link and inspect the site configuration when the frame is blank. Grant sandbox permissions only to trusted sites.
- `SelectionArea` uses coordinates from 0 to 1 relative to its surface. Move and resize handles support arrow keys, with Shift for larger increments. Distance is measured from the rectangle center in normalized coordinates. Use an image or a surface whose pointer interaction may be intercepted.
- `EventReplay` uses milliseconds, normalized cursor and scroll coordinates, and timestamped frames. A custom `renderFrame` can render a compatible page using the scroll position. Supply redacted frames and events. The component accepts no input values and performs no recording. The application must remove sensitive information before providing frames.
- `BlockList` is controlled and delegates block rendering and creation to the application. Duplication uses structuredClone by default; supply `clone` for other data types.

Storage, participant management, consent, redaction and product metrics belong to the application.
