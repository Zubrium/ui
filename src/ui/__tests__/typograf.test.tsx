import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Editor } from '@tiptap/core'
import { StarterKit } from '@tiptap/starter-kit'
import { formatCompletedText, formatTypography, typographyEdit } from '@/lib/typograf'
import { Heading, Text } from '../primitives/typography/Typography'
import { typographyExtension } from '../components/TextEditor/typograf-extension'

describe('Typograf', () => {
  it('formats plain strings in the selected locale and preserves outer whitespace', () => {
    expect(formatTypography('  "Привет"  ')).toBe('  «Привет»  ')
    expect(formatTypography('"Hello"', { locale: 'en-US' })).toBe('“Hello”')
    expect(formatCompletedText('Незаконченное', 'ru')).toBe('Незаконченное')
    expect(typographyEdit('abc def', 'abc def')).toEqual({ from: 3, to: 4, insert: ' ' })
  })

  it('formats only opted-in string children', () => {
    render(<><Heading typograf>"Привет"</Heading><Text>"Обычный"</Text>
      <Text typograf><strong>"Разметка"</strong></Text></>)
    expect(screen.getByText('«Привет»')).toBeInTheDocument()
    expect(screen.getByText('"Обычный"')).toBeInTheDocument()
    expect(screen.getByText('"Разметка"')).toBeInTheDocument()
  })

  it('formats completed editor text and leaves code untouched', () => {
    const editor = new Editor({ extensions: [StarterKit, typographyExtension(() => 'ru')], content: '<p></p>' })
    try {
      editor.commands.insertContent('"Привет" ')
      expect(editor.getText()).toBe('«Привет» ')
      editor.commands.undo()
      expect(editor.getText()).toBe('')
      editor.commands.setCodeBlock()
      editor.commands.insertContent('"Код" ')
      expect(editor.getText().trimEnd()).toBe('"Код"')
    } finally { editor.destroy() }
  })
})
