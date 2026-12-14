import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Overlay } from './index'
import { Button } from '../../primitives/actions/button'

const meta = { title: 'Components/Overlay' } satisfies Meta
export default meta
type Story = StoryObj<typeof meta>

function Demo() {
  const [removed, setRemoved] = useState(false)
  return (
    <div className="flex items-center gap-3">
      <Overlay
        mode="alert"
        trigger={<Button variant="destructive">Удалить черновик</Button>}
        title="Удалить черновик?"
        description="Черновик исчезнет из списка проектов."
        actionLabel="Удалить"
        onAction={() => setRemoved(true)}
      />
      {removed && <output className="text-sm">Черновик удалён.</output>}
    </div>
  )
}

export const Alert: Story = { render: () => <Demo /> }
