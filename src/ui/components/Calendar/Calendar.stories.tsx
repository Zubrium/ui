import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import type { DateRange } from 'react-day-picker'
import { Calendar } from './Calendar'

const meta = {
  title: 'Components/Calendar',
  component: Calendar,
  parameters: { layout: 'centered' },
} satisfies Meta<typeof Calendar>

export default meta
type Story = StoryObj<typeof meta>

export const Single: Story = {
  render: function Demo() {
    const [date, setDate] = useState<Date | undefined>(new Date())
    return <Calendar mode="single" selected={date} onSelect={setDate} />
  },
}

export const Range: Story = {
  render: function Demo() {
    const [range, setRange] = useState<DateRange | undefined>()
    return <Calendar mode="range" selected={range} onSelect={setRange} numberOfMonths={2} />
  },
}

export const WithDropdowns: Story = {
  render: function Demo() {
    const [date, setDate] = useState<Date | undefined>(new Date())
    return <Calendar mode="single" selected={date} onSelect={setDate} captionLayout="dropdown" />
  },
}

export const PopoverDate: Story = {
  render: function Demo() {
    const [date, setDate] = useState<Date | undefined>()
    return <Calendar mode="single" presentation="popover" selected={date} onSelect={setDate} />
  },
}

export const PopoverRange: Story = {
  render: function Demo() {
    const [range, setRange] = useState<DateRange | undefined>()
    return <Calendar mode="range" presentation="popover" selected={range} onSelect={setRange} numberOfMonths={2} />
  },
}
