import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../actions/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './collapsible'

const meta = { title: 'Primitives/Display/Collapsible', component: Collapsible } satisfies Meta<typeof Collapsible>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <Collapsible className="max-w-sm">
      <CollapsibleTrigger render={<Button variant="outline" />}>Условия доставки</CollapsibleTrigger>
      <CollapsibleContent className="pt-3 text-sm text-muted-foreground">
        Срок доставки зависит от города. Его можно уточнить при оформлении заказа.
      </CollapsibleContent>
    </Collapsible>
  ),
}
