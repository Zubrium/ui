import { Extension } from '@tiptap/core'
import { Plugin, PluginKey } from '@tiptap/pm/state'
import { isHistoryTransaction } from '@tiptap/pm/history'
import { formatCompletedText, typographyEdit, type TypographyLocale } from '@/lib/typograf'

const key = new PluginKey('zubrium-typograf')

export function typographyExtension(getLocale: () => TypographyLocale | false) {
  return Extension.create({
    name: 'zubriumTypograf',
    addProseMirrorPlugins() {
      return [new Plugin({
        key,
        props: {
          handleDOMEvents: {
            compositionend(view) {
              // Wait for the browser to commit the composed text.
              setTimeout(() => {
                if (!view.isDestroyed && view.hasFocus()) view.dispatch(view.state.tr.setMeta(key, 'flush'))
              }, 0)
              return false
            },
          },
        },
        appendTransaction(transactions, _old, state) {
          const locale = getLocale()
          if (!locale || transactions.some(tr => tr.getMeta(key) === 'formatted' || isHistoryTransaction(tr))) return
          if (transactions.some(tr => tr.getMeta('composition'))) return
          if (!transactions.some(tr => tr.docChanged || tr.getMeta(key) === 'flush')) return
          const { selection, schema } = state
          if (!selection.empty || selection.$from.parent.type.spec.code) return
          const before = selection.$from.nodeBefore
          if (!before?.isText || !before.text || before.marks.some(mark => ['code', 'link'].includes(mark.type.name))) return
          const formatted = formatCompletedText(before.text, locale)
          if (formatted === before.text) return
          const edit = typographyEdit(before.text, formatted)
          const start = selection.from - before.nodeSize
          return state.tr.replaceWith(start + edit.from, start + edit.to,
            edit.insert ? schema.text(edit.insert, before.marks) : []).setMeta(key, 'formatted')
        },
      })]
    },
  })
}
