import type { CSSProperties } from 'react'

export default { title: 'Primitives/Corners', parameters: { layout: 'fullscreen' } }

export const Scale = {
  render: () => <div className="grid gap-6 p-6">
    <div className="grid grid-cols-[repeat(auto-fit,minmax(8rem,1fr))] gap-4">
      {(['xs', 'sm', 'md', 'lg', 'xl', '2xl'] as const).map(size =>
        <div key={size} className="grid gap-2">
          <div className="ui-card-surface h-24 bg-control" style={{ borderRadius: `var(--radius-${size})` }} />
          <span>{size}</span>
        </div>)}
    </div>
    <div className="ui-card-surface grid gap-2 p-2" style={{
      borderRadius: 'var(--radius-xl)', '--corner-outer': 'var(--radius-xl)', '--corner-inset': 'var(--space-sm)',
    } as CSSProperties}>
      <div className="ui-inset-corners ui-choice bg-selection p-3" data-selected="true">Вложенная поверхность</div>
      <div className="ui-inset-corners bg-control p-3">Обычная поверхность</div>
    </div>
    <div className="flex items-center gap-4">
      <div className="ui-card-surface size-12 rounded-full bg-control" />
      <div className="ui-card-surface rounded-full bg-control px-6 py-3">Капсула</div>
    </div>
  </div>,
}
