import { Editor } from './index'
export default { title: 'Components/Editor' }
export const Blocks = {
  args: { readOnly: false, mode: 'blocks' as const },
  render: (args: { readOnly: boolean; mode: 'blocks' }) => (
    <Editor
      label="Документ"
      {...args}
      initial={{
        format: 'html',
        value: '<h2>План проекта</h2><p>Введите / в пустом блоке для выбора команды.</p>',
      }}
    />
  ),
}
export const Markdown = {
  render: () => (
    <Editor
      label="Документ"
      mode="rich"
      initial={{ format: 'markdown', value: '## Раздел\n\nТекст с **выделением**' }}
    />
  ),
}
export const ReadOnly = {
  render: () => <Editor label="Документ" readOnly initial={{ format: 'text', value: 'Режим просмотра' }} />,
}
export const Plain = {
  render: () => (
    <Editor label="Заметка" mode="plain" initial={{ format: 'text', value: 'Текст без форматирования' }} />
  ),
}

export const Typograf = {
  render: () => <Editor label="Документ" mode="rich" typograf={{ locale: 'ru' }}
    initial={{ format: 'text', value: 'Введите текст с "кавычками" и тире - здесь.' }} />,
}
