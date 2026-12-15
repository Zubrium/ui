# Changelog

## 0.4.0

### Breaking changes

- Удалены PageIntro и связанные типы. Переход на Heading, Text и Stack описан в [руководстве](docs/migration-0.4.md).

### Added

- Heading и Text с независимой семантикой, адаптивной шкалой и настройками типографики.
- Section поддерживает минимальную высоту viewport и отступ шапки.
- Anchor и Position поддерживают обрезку через clip.
- Добавлены примеры композиции и проверки типографики в Storybook.

### Changed

- Hero использует Heading и Text.
- Текст кнопок может переноситься при увеличении масштаба.
