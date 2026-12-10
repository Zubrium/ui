import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { ColorPicker, ColorPickerInput, ColorPickerPanel } from './ColorPicker'

const meta = {
  title: 'Components/ColorPicker',
  component: ColorPicker,
  parameters: { layout: 'centered' },
} satisfies Meta<typeof ColorPicker>

export default meta
type Story = StoryObj<typeof meta>

export const Popover: Story = {
  render: function Demo() {
    const [color, setColor] = useState('#3b82f6') // eslint-disable-line onix-ui/no-hardcoded-colors -- story demo value
    return (
      <div className="space-y-3">
        <ColorPicker value={color} onChange={setColor} />
        <div className="text-xs text-muted-foreground">HEX: <span className="font-mono">{color}</span></div>
      </div>
    )
  },
}

export const WithAlpha: Story = {
  render: function Demo() {
    const [color, setColor] = useState('#3b82f680') // eslint-disable-line onix-ui/no-hardcoded-colors -- story demo value
    return <ColorPicker value={color} onChange={setColor} alpha />
  },
}

export const Input: Story = {
  render: function Demo() {
    const [color, setColor] = useState('#10b981') // eslint-disable-line onix-ui/no-hardcoded-colors -- story demo value
    return (
      <div className="w-[320px] max-w-full space-y-3">
        <ColorPickerInput value={color} onChange={setColor} />
        <div className="h-10 rounded-md border" style={{ backgroundColor: color }} />
      </div>
    )
  },
}

export const InputWithAlpha: Story = {
  render: function Demo() {
    const [color, setColor] = useState('#8b5cf6cc') // eslint-disable-line onix-ui/no-hardcoded-colors -- story demo value
    return <div className="w-[340px] max-w-full"><ColorPickerInput value={color} onChange={setColor} alpha /></div>
  },
}

export const InlinePanel: Story = {
  render: function Demo() {
    const [color, setColor] = useState('#f97316') // eslint-disable-line onix-ui/no-hardcoded-colors -- story demo value
    return (
      <div className="rounded-lg border bg-card">
        {/* eslint-disable-next-line onix-ui/no-hardcoded-colors -- story demo presets */}
        <ColorPickerPanel value={color} onChange={setColor} alpha presets={['#0f172a','#334155','#ffffff','#ef4444','#f97316','#eab308','#22c55e','#06b6d4','#3b82f6','#a855f7']} />
      </div>
    )
  },
}

export const ControlledHexString: Story = {
  render: function Demo() {
    const [color, setColor] = useState('#111827') // eslint-disable-line onix-ui/no-hardcoded-colors -- story demo value
    return (
      <div className="w-[320px] max-w-full space-y-3">
        <ColorPickerInput value={color} onChange={setColor} />
        <div className="flex flex-wrap gap-2">
          {['#111827', '#ef4444', '#22c55e', '#3b82f6'].map((preset) => ( // eslint-disable-line onix-ui/no-hardcoded-colors -- story demo presets
            <button key={preset} type="button" className="h-8 rounded border px-2 font-mono text-xs" onClick={() => setColor(preset)}>
              {preset}
            </button>
          ))}
        </div>
      </div>
    )
  },
}
