import type { ChangeEvent } from 'react'
import { Textarea } from '../../primitives/forms/textarea'
import { formatCompletedText, formatTypography, typographyEdit } from '@/lib/typograf'
import { TypographyLanguage, useTypographyLanguage } from './TypographyLanguage'
import type { EditorProps } from './model'

export function PlainEditor({ initial, label, readOnly, onChange, typograf }: EditorProps) {
  const { locale, choose, enabled } = useTypographyLanguage(typograf)
  function update(element: HTMLTextAreaElement, composing = false, paste = false) {
    if (enabled && !composing && element.selectionStart === element.selectionEnd) {
      const caret = element.selectionStart
      const before = element.value.slice(0, caret)
      const after = paste ? formatTypography(before, { locale }) : formatCompletedText(before, locale)
      if (before !== after) {
        const edit = typographyEdit(before, after)
        element.setRangeText(edit.insert, edit.from, edit.to, 'preserve')
        element.setSelectionRange(caret + after.length - before.length, caret + after.length - before.length)
      }
    }
    onChange?.({ version: 1, content: {
      type: 'doc',
      content: element.value.split('\n').map(text => ({ type: 'paragraph', content: text ? [{ type: 'text', text }] : [] })),
    } })
  }
  function change(event: ChangeEvent<HTMLTextAreaElement>) {
    const native = event.nativeEvent as InputEvent
    update(event.currentTarget, native.isComposing, native.inputType === 'insertFromPaste')
  }
  return <div className="ui-editor grid gap-2">
    {enabled && !readOnly && <TypographyLanguage locale={locale} onChange={choose} />}
    <Textarea aria-label={label} readOnly={readOnly} defaultValue={initial?.format === 'text' ? initial.value : ''}
      onChange={change} onCompositionEnd={event => update(event.currentTarget)} />
  </div>
}
