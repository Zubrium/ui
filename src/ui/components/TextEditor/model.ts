import type { Asset } from '../shared/contracts'
import type { TypografOptions } from '@/lib/typograf'

export type EditorNode = {
  type: string
  attrs?: Record<string, unknown>
  content?: EditorNode[]
  marks?: { type: string; attrs?: Record<string, unknown> }[]
  text?: string
  [key: string]: unknown
}

export type EditorDocument = { version: 1; content: EditorNode }
export type EditorMode = 'plain' | 'rich' | 'blocks'
export type EditorInput =
  | { format: 'json'; value: EditorDocument }
  | { format: 'html' | 'markdown' | 'text'; value: string }

export type EditorProps = {
  initial?: EditorInput
  label: string
  mode?: EditorMode
  readOnly?: boolean
  /** Automatic formatting at word boundaries. Set false to disable. */
  typograf?: false | TypografOptions
  onChange?: (doc: EditorDocument) => void
  pickAsset?: () => Promise<(Asset & { alt?: string }) | undefined>
  resolveAsset?: (id: string) => string
  mention?: () => Promise<{ id: string; label: string } | undefined>
  comment?: (selection: string) => Promise<string | undefined>
}

