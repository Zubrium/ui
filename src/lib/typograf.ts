import Typograf from 'typograf'

export type TypographyLocale = 'ru' | 'en-US' | 'en-GB'
export type TypografOptions = { locale?: TypographyLocale }

const engines = new Map<TypographyLocale, Typograf>()

/** Format plain text while preserving leading and trailing whitespace. */
export function formatTypography(text: string, { locale = 'ru' }: TypografOptions = {}): string {
  const parts = /^(\s*)([\s\S]*?)(\s*)$/.exec(text)
  if (!parts || !parts[2]) return text
  let engine = engines.get(locale)
  if (!engine) {
    engine = new Typograf({ locale })
    engines.set(locale, engine)
  }
  return parts[1] + engine.execute(parts[2]) + parts[3]
}

/** Format at word boundaries so editing does not rewrite an unfinished word. */
export function formatCompletedText(text: string, locale: TypographyLocale): string {
  if (!/[\s.,!?;:"»”]$/.test(text)) return text
  const start = text.lastIndexOf('\n') + 1
  return text.slice(0, start) + formatTypography(text.slice(start), { locale })
}

/** Smallest replacement between two strings, in UTF-16 offsets. */
export function typographyEdit(before: string, after: string) {
  let from = 0
  while (from < before.length && from < after.length && before[from] === after[from]) from++
  let end = 0
  while (end < before.length - from && end < after.length - from &&
    before[before.length - 1 - end] === after[after.length - 1 - end]) end++
  return { from, to: before.length - end, insert: after.slice(from, after.length - end) }
}
