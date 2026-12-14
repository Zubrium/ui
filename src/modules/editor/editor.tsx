import { Bold, Italic, Link2, Undo2, Redo2, Paperclip } from 'lucide-react'
import { useEffect, useState } from 'react'
import { EditorContent, useEditor, type JSONContent, type Editor as Engine } from '@tiptap/react'
import { BubbleMenu, FloatingMenu } from '@tiptap/react/menus'
import { StarterKit } from '@tiptap/starter-kit'
import { Image } from '@tiptap/extension-image'
import { TableKit } from '@tiptap/extension-table'
import { Typography } from '@tiptap/extension-typography'
import { Mention } from '@tiptap/extension-mention'
import { Markdown } from '@tiptap/markdown'
import { Mark, Node } from '@tiptap/core'
import DOMPurify from 'dompurify'
import { Textarea } from '../../ui/primitives/forms/textarea'
import { Button } from '../../ui/primitives/actions/button'
import { download } from '../shared/download'
import type { Asset } from '../shared/contracts'
export type EditorDocument = { version: 1; content: JSONContent }
type Mode = 'plain' | 'rich' | 'blocks'
type Input =
  { format: 'json'; value: EditorDocument } | { format: 'html' | 'markdown' | 'text'; value: string }
export type EditorProps = {
  initial?: Input
  label: string
  mode?: Mode
  readOnly?: boolean
  onChange?: (doc: EditorDocument) => void
  pickAsset?: () => Promise<(Asset & { alt?: string }) | undefined>
  resolveAsset?: (id: string) => string
  mention?: () => Promise<{ id: string; label: string } | undefined>
  comment?: (selection: string) => Promise<string | undefined>
}
const Picture = Image.extend({
  addAttributes() {
    return { ...this.parent?.(), assetId: { default: null }, align: { default: 'center' } }
  },
})
const Attachment = Node.create({
  name: 'attachment',
  group: 'block',
  atom: true,
  draggable: true,
  addAttributes() {
    return {
      assetId: { default: null },
      src: { default: null },
      name: { default: '' },
      mime: { default: '' },
    }
  },
  parseHTML() {
    return [
      {
        tag: 'figure[data-attachment]',
        getAttrs: (el) => ({
          assetId: el.getAttribute('data-attachment'),
          name: el.getAttribute('data-name'),
          mime: el.getAttribute('data-mime'),
        }),
      },
    ]
  },
  renderHTML({ node }) {
    const { assetId, src, mime, name } = node.attrs
    const base = { 'data-attachment': assetId, 'data-mime': mime, 'data-name': name }
    if (!src || !/^(https?:|blob:|\/[^/])/.test(src)) return ['figure', base, 'Файл недоступен · ' + name]
    const kind = String(mime).split('/')[0]
    if (kind === 'audio' || kind === 'video')
      return [
        'figure',
        base,
        [kind, { src, controls: '', preload: 'metadata', 'aria-label': name }],
        ['figcaption', name],
      ]
    return ['figure', base, ['a', { href: src, download: name }, name]]
  },
})
const Note = Mark.create({
  name: 'comment',
  addAttributes() {
    return { id: { default: null } }
  },
  parseHTML() {
    return [{ tag: 'mark[data-comment]' }]
  },
  renderHTML({ mark }) {
    return ['mark', { 'data-comment': mark.attrs.id }, 0]
  },
})
export function editorDocument(editor: Engine): EditorDocument {
  const content = structuredClone(editor.getJSON())
  function clean(node: JSONContent) {
    if ((node.type === 'image' || node.type === 'attachment') && node.attrs?.assetId) delete node.attrs.src
    node.content?.forEach(clean)
  }
  clean(content)
  return { version: 1, content }
}
function restore(input: Input, resolve?: EditorProps['resolveAsset']) {
  if (input.format === 'html' && typeof window === 'undefined') return ''
  if (input.format === 'html')
    return DOMPurify.sanitize(input.value, {
      USE_PROFILES: { html: true },
      FORBID_TAGS: ['style', 'iframe'],
      FORBID_ATTR: ['style'],
    })
  if (input.format === 'text')
    return {
      type: 'doc',
      content: input.value
        .split('\n')
        .map((text) => ({ type: 'paragraph', content: text ? [{ type: 'text', text }] : [] })),
    }
  if (input.format !== 'json') return input.value
  const content = structuredClone(input.value.content)
  function visit(node: JSONContent) {
    if ((node.type === 'image' || node.type === 'attachment') && node.attrs?.assetId)
      node.attrs.src = resolve?.(node.attrs.assetId) ?? null
    node.content?.forEach(visit)
  }
  visit(content)
  return content
}
export function Editor(props: EditorProps) {
  if (props.initial?.format === 'json' && props.initial.value.version !== 1)
    return <p role="alert">Неизвестная версия документа</p>
  if (props.mode === 'plain' && props.initial && props.initial.format !== 'text')
    return <p role="alert">Сначала экспортируйте документ в текстовый формат</p>
  if (props.mode === 'plain' && (!props.initial || props.initial.format === 'text'))
    return (
      <Textarea
        aria-label={props.label}
        readOnly={props.readOnly}
        defaultValue={props.initial?.value ?? ''}
        onChange={(e) =>
          props.onChange?.({
            version: 1,
            content: {
              type: 'doc',
              content: e.target.value
                .split('\n')
                .map((text) => ({ type: 'paragraph', content: text ? [{ type: 'text', text }] : [] })),
            },
          })
        }
      />
    )
  return <Composer {...props} />
}
function Composer({
  initial = { format: 'text', value: '' },
  mode = 'blocks',
  label,
  readOnly = false,
  onChange,
  pickAsset,
  resolveAsset,
  mention,
  comment,
}: EditorProps) {
  const [error, fail] = useState('')
  const [url, link] = useState<string>()
  const [drag, grab] = useState<number>()
  const editor = useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
        link: {
          openOnClick: false,
          protocols: ['https', 'mailto'],
          isAllowedUri: (url) => /^(https?:\/\/|mailto:|\/[^/])/.test(url),
        },
      }),
      Picture,
      Attachment,
      TableKit,
      Typography,
      Mention,
      Markdown,
      Note,
    ],
    editable: !readOnly,
    editorProps: {
      attributes: {
        'aria-label': label,
        role: 'textbox',
        'aria-multiline': 'true',
        class: 'ui-focus min-h-48 p-4 rounded-2xl bg-control ui-matte',
      },
      transformPastedHTML: (h) =>
        DOMPurify.sanitize(h, { USE_PROFILES: { html: true }, FORBID_ATTR: ['style'] }),
    },
    content: restore(initial, resolveAsset),
    contentType: initial.format === 'markdown' ? 'markdown' : initial.format === 'html' ? 'html' : 'json',
    onUpdate: ({ editor }) => onChange?.(editorDocument(editor)),
  })
  useEffect(() => {
    editor?.setEditable(!readOnly, false)
  }, [editor, readOnly])
  if (!editor) return <span role="status">Загрузка редактора…</span>
  const ed = editor
  const chain = () => ed.chain().focus()
  const blocks: [string, () => boolean][] = [
    ['Абзац', () => chain().setParagraph().run()],
    ['Заголовок', () => chain().toggleHeading({ level: 1 }).run()],
    ['Подзаголовок', () => chain().toggleHeading({ level: 2 }).run()],
    ['Заголовок 3', () => chain().toggleHeading({ level: 3 }).run()],
    ['Список', () => chain().toggleBulletList().run()],
    ['Нумерация', () => chain().toggleOrderedList().run()],
    ['Цитата', () => chain().toggleBlockquote().run()],
    ['Код', () => chain().toggleCodeBlock().run()],
    ['Таблица', () => chain().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()],
  ]
  const { $from, from, to } = ed.state.selection
  const slash = mode === 'blocks' && $from.parent.textBetween(0, $from.parentOffset).match(/^\/([^/]*)$/)
  const applyLink = () => {
    if (url === undefined) return
    const href = url.trim()
    if (!href) chain().extendMarkRange('link').unsetLink().run()
    else if (!chain().extendMarkRange('link').setLink({ href }).run()) {
      fail('Недопустимый адрес')
      return
    }
    link(undefined)
  }
  const marks = (
    <>
      <Button
        variant="ghost"
        aria-pressed={ed.isActive('bold')}
        onClick={() => chain().toggleBold().run()}
        size="icon-sm"
        title="Жирный"
        aria-label="Жирный"
      >
        <Bold aria-hidden="true" />
        <span className="sr-only">Жирный</span>
      </Button>
      <Button
        variant="ghost"
        aria-pressed={ed.isActive('italic')}
        onClick={() => chain().toggleItalic().run()}
        size="icon-sm"
        title="Курсив"
        aria-label="Курсив"
      >
        <Italic aria-hidden="true" />
        <span className="sr-only">Курсив</span>
      </Button>
      <Button
        variant="ghost"
        onClick={() => {
          link(ed.getAttributes('link').href ?? 'https://')
        }}
        size="icon-sm"
        title="Ссылка"
        aria-label="Ссылка"
      >
        <Link2 aria-hidden="true" />
        <span className="sr-only">Ссылка</span>
      </Button>
    </>
  )
  function move(i: number, j: number) {
    const doc = ed.getJSON(),
      items = doc.content
    if (!items || i < 0 || j < 0 || i >= items.length || j >= items.length || i === j) return
    items.splice(j, 0, ...items.splice(i, 1))
    ed.commands.setContent(doc)
  }
  function output(format: 'json' | 'markdown' | 'text' | 'html') {
    const lost = new Set<string>()
    ed.state.doc.descendants((n) => {
      if (
        (format === 'text' && !['paragraph', 'text'].includes(n.type.name)) ||
        (format === 'markdown' && ['mention', 'image', 'table', 'attachment'].includes(n.type.name))
      )
        lost.add(n.type.name)
      n.marks.forEach((m) => {
        if (format === 'text' || (format === 'markdown' && m.type.name === 'comment')) lost.add(m.type.name)
      })
    })
    if (lost.size && !window.confirm('Возможны потери: ' + [...lost].join(', ') + '. Продолжить?')) return
    const text =
      format === 'json'
        ? JSON.stringify(editorDocument(ed))
        : format === 'html'
          ? DOMPurify.sanitize(ed.getHTML())
          : format === 'text'
            ? ed.getText()
            : ed.getMarkdown()
    download(new Blob([text]), 'document.' + format)
  }
  async function insert() {
    const item = await pickAsset?.()
    if (!item || ed.isDestroyed) return
    if (item.mime.startsWith('image/'))
      chain()
        .insertContent({
          type: 'image',
          attrs: { src: item.url, alt: item.alt ?? item.name, assetId: item.id },
        })
        .run()
    else
      chain()
        .insertContent({
          type: 'attachment',
          attrs: { src: item.url, assetId: item.id, name: item.name, mime: item.mime },
        })
        .run()
  }
  return (
    <div className="ui-editor ui-workbench ui-module">
      {!readOnly && mode !== 'plain' && (
        <>
          <div className="ui-tools">
            {marks}
            <select
              className="ui-entry max-w-48"
              aria-label="Блок"
              value=""
              onChange={(e) => blocks[+e.target.value][1]()}
            >
              <option value="" disabled>
                Блок
              </option>
              {blocks.map(([name], i) => (
                <option key={name} value={i}>
                  {name}
                </option>
              ))}
            </select>
            <Button
              variant="ghost"
              disabled={!ed.can().undo()}
              onClick={() => chain().undo().run()}
              size="icon-sm"
              title="Отменить"
              aria-label="Отменить"
            >
              <Undo2 aria-hidden="true" />
              <span className="sr-only">Отменить</span>
            </Button>
            <Button
              variant="ghost"
              disabled={!ed.can().redo()}
              onClick={() => chain().redo().run()}
              size="icon-sm"
              title="Повторить"
              aria-label="Повторить"
            >
              <Redo2 aria-hidden="true" />
              <span className="sr-only">Повторить</span>
            </Button>
            {pickAsset && (
              <Button onClick={() => void insert().catch(() => fail('Ошибка вставки'))} variant="neutral">
                <Paperclip />
                Файл
              </Button>
            )}
            {mention && (
              <Button
                onClick={() =>
                  void mention()
                    .then(
                      (person) => person && chain().insertContent({ type: 'mention', attrs: person }).run(),
                    )
                    .catch(() => fail('Ошибка упоминания'))
                }
              >
                Упоминание
              </Button>
            )}
            {comment && (
              <Button
                disabled={from === to}
                onClick={() =>
                  void comment(ed.state.doc.textBetween(from, to))
                    .then(
                      (id) => id && chain().setTextSelection({ from, to }).setMark('comment', { id }).run(),
                    )
                    .catch(() => fail('Ошибка комментария'))
                }
              >
                Комментарий
              </Button>
            )}
          </div>
          <BubbleMenu editor={ed} className="ui-overlay-surface flex rounded-full p-1">
            {marks}
          </BubbleMenu>
          {mode === 'blocks' && (
            <FloatingMenu editor={ed}>
              <Button size="sm" onClick={() => chain().insertContent('/').run()}>
                + Блок
              </Button>
            </FloatingMenu>
          )}
        </>
      )}
      {url !== undefined && (
        <div
          className="ui-tools"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && e.target instanceof HTMLInputElement) {
              e.preventDefault()
              applyLink()
            }
            if (e.key === 'Escape') {
              link(undefined)
              ed.commands.focus()
            }
          }}
        >
          <input
            ref={(node) => {
              if (node && document.activeElement !== node) node.focus()
            }}
            className="ui-entry flex-1 min-w-0"
            aria-label="Адрес ссылки"
            type="url"
            value={url}
            onChange={(e) => link(e.target.value)}
          />
          <Button
            size="sm"
            onClick={() => {
              applyLink()
            }}
          >
            {url.trim() ? 'Применить' : 'Удалить'}
          </Button>
          <Button variant="ghost" size="sm" onClick={() => link(undefined)}>
            Отмена
          </Button>
        </div>
      )}
      <EditorContent editor={ed} />
      {slash && !readOnly && (
        <div className="flex gap-2 flex-wrap">
          {blocks
            .filter(([name]) => name.toLowerCase().includes(slash[1].toLowerCase()))
            .map(([name, run]) => (
              <Button
                key={name}
                onClick={() => {
                  ed.commands.deleteRange({ from: from - slash[0].length, to: from })
                  run()
                }}
              >
                {name}
              </Button>
            ))}
        </div>
      )}
      {!readOnly && mode === 'blocks' && (
        <details>
          <summary>Порядок блоков</summary>
          {ed.getJSON().content?.map((node, i) => (
            <div
              key={i}
              className="flex gap-2 items-center"
              draggable
              onDragStart={() => grab(i)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (drag !== undefined) move(drag, i)
                grab(undefined)
              }}
            >
              {i + 1} · {node.type}
              <Button size="sm" disabled={!i} onClick={() => move(i, i - 1)}>
                Выше
              </Button>
              <Button size="sm" disabled={i === ed.state.doc.childCount - 1} onClick={() => move(i, i + 1)}>
                Ниже
              </Button>
            </div>
          ))}
        </details>
      )}
      <div className="ui-tools">
        <small className="me-auto">{ed.getText().length} симв.</small>
        <span className="contents">
          {(['json', 'markdown', 'html', 'text'] as const).map((f) => (
            <Button key={f} variant="ghost" size="sm" onClick={() => output(f)}>
              {f === 'markdown' ? 'MD' : f.toUpperCase()}
            </Button>
          ))}
        </span>
      </div>
      {error && <p role="alert">{error}</p>}
    </div>
  )
}
