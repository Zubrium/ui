import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import type { DateRange } from 'react-day-picker'
import { Calendar } from './Calendar'
import { DatePicker, DateRangePicker } from './DatePicker'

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
    return <Calendar mode="single" selected={date} onSelect={setDate} className="rounded-md border" />
  },
}

export const Range: Story = {
  render: function Demo() {
    const [range, setRange] = useState<DateRange | undefined>()
    return <Calendar mode="range" selected={range} onSelect={setRange} numberOfMonths={2} className="rounded-md border" />
  },
}

export const WithDropdowns: Story = {
  render: function Demo() {
    const [date, setDate] = useState<Date | undefined>(new Date())
    return <Calendar mode="single" selected={date} onSelect={setDate} captionLayout="dropdown" className="rounded-md border" />
  },
}

export const DatePickerSingle: Story = {
  render: function Demo() {
    const [date, setDate] = useState<Date | undefined>()
    return <DatePicker value={date} onChange={setDate} />
  },
}

export const DatePickerRange: Story = {
  render: function Demo() {
    const [range, setRange] = useState<DateRange | undefined>()
    return <DateRangePicker value={range} onChange={setRange} />
  },
}
