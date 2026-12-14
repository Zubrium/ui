import { lazy, Suspense } from 'react'
import type { EditorProps } from './model'

const EditorSurface = lazy(() => import('./EditorSurface').then(({ EditorSurface }) => ({ default: EditorSurface })))

export function Editor(props: EditorProps) {
  return (
    <Suspense fallback={<p role="status">Загрузка редактора…</p>}>
      <EditorSurface {...props} />
    </Suspense>
  )
}

export type { EditorDocument, EditorInput, EditorMode, EditorNode, EditorProps } from './model'
