import type { Meta, StoryObj } from '@storybook/react-vite'
import { Slider, SliderControl, SliderIndicator, SliderLabel, SliderThumb, SliderTrack, SliderValue } from './slider'

const meta = { title: 'Primitives/Forms/Slider', component: Slider } satisfies Meta<typeof Slider>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <Slider className="max-w-sm" defaultValue={65} min={0} max={100}>
      <div className="flex items-center justify-between gap-3">
        <SliderLabel>Яркость</SliderLabel>
        <SliderValue />
      </div>
      <SliderControl>
        <SliderTrack><SliderIndicator /></SliderTrack>
        <SliderThumb />
      </SliderControl>
    </Slider>
  ),
}

export const Range: Story = {
  render: () => (
    <Slider className="max-w-sm" defaultValue={[25, 75]} min={0} max={100}>
      <div className="flex items-center justify-between gap-3">
        <SliderLabel>Диапазон яркости</SliderLabel>
        <SliderValue />
      </div>
      <SliderControl>
        <SliderTrack><SliderIndicator /></SliderTrack>
        <SliderThumb index={0} getAriaLabel={() => 'Минимальная яркость'} />
        <SliderThumb index={1} getAriaLabel={() => 'Максимальная яркость'} />
      </SliderControl>
    </Slider>
  ),
}

export const Vertical: Story = {
  render: () => <Slider orientation="vertical" min={-10} max={10} step={2} defaultValue={2}>
    <SliderLabel>Баланс</SliderLabel><SliderValue />
    <SliderControl className="h-52"><SliderTrack><SliderIndicator /></SliderTrack><SliderThumb /></SliderControl>
  </Slider>,
}
export const Disabled: Story = {
  render: () => <Slider disabled defaultValue={40}>
    <SliderLabel>Громкость</SliderLabel><SliderValue />
    <SliderControl><SliderTrack><SliderIndicator /></SliderTrack><SliderThumb /></SliderControl>
  </Slider>,
}
