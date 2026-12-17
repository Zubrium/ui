import { useEffect, useRef, useState } from 'react'
import type { TypografOptions, TypographyLocale } from '@/lib/typograf'

export function useTypographyLanguage(options: false | TypografOptions | undefined) {
  const [chosen, choose] = useState<TypographyLocale>()
  const locale = chosen ?? (options ? options.locale : undefined) ?? 'ru'
  const current = useRef<TypographyLocale | false>(options === false ? false : locale)
  useEffect(() => { current.current = options === false ? false : locale }, [options, locale])
  return { locale, choose, current, enabled: options !== false }
}

export function TypographyLanguage({ locale, onChange }: {
  locale: TypographyLocale; onChange: (locale: TypographyLocale) => void
}) {
  return <select className="ui-entry max-w-48" aria-label="Язык типографики" value={locale}
    onChange={event => onChange(event.target.value as TypographyLocale)}>
    <option value="ru">Русский</option>
    <option value="en-US">English (US)</option>
    <option value="en-GB">English (UK)</option>
  </select>
}
