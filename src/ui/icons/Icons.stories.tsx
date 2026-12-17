import { useState } from 'react'
import { Icon, type SymbolName } from './index'

const names: SymbolName[] = ['home', 'settings', 'person', 'search', 'folder', 'photo_camera',
  'mic', 'videocam', 'calendar_month', 'play_arrow', 'volume_up']

export default { title: 'Foundations/Icons', parameters: { layout: 'padded' } }

export const MaterialSymbols = {
  render: function Symbols() {
    const [variant, setVariant] = useState<'filled' | 'outline'>('filled')
    return <div className="grid gap-6">
      <div className="flex gap-2">
        {(['filled', 'outline'] as const).map(value =>
          <button key={value} type="button" className="ui-card-surface rounded-lg px-4 py-2"
            aria-pressed={variant === value} onClick={() => setVariant(value)}>
            {value === 'filled' ? 'Заливка' : 'Контур'}
          </button>)}
      </div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(7rem,1fr))] gap-3">
        {names.map(name => <div key={name} className="ui-card-surface grid justify-items-center gap-2 rounded-xl p-4">
          <Icon name={name} size={28} variant={variant} /><span className="text-sm">{name}</span>
        </div>)}
      </div>
    </div>
  },
}
