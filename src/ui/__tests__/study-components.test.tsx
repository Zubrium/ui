import { useState } from 'react'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ChoiceCards, RatingScale, SusQuestions, Steps, BlockList, SiteViewport, EventReplay } from '../components'

describe('study compositions', () => {
  it('supports multiple choices and discrete ratings', () => {
    const change = vi.fn()
    render(<><ChoiceCards label="Выбор" multiple options={[{ value: 'a', label: 'A' }]} value={[]} onChange={change} />
      <RatingScale label="Оценка" max={10} onChange={change} /></>)
    fireEvent.click(screen.getByRole('checkbox', { name: 'A' }))
    expect(change).toHaveBeenLastCalledWith(['a'])
    fireEvent.click(screen.getByRole('radio', { name: '10' }))
    expect(change).toHaveBeenLastCalledWith(10)
  })
  it('renders ten independent SUS questions', () => {
    render(<SusQuestions value={[]} onChange={vi.fn()} />)
    expect(screen.getAllByRole('group')).toHaveLength(10)
  })
  it('blocks invalid steps and permits valid transitions', async () => {
    const change = vi.fn()
    const { rerender } = render(<Steps current="a" onChange={change} steps={[
      { id: 'a', label: 'A', content: 'First', validate: () => false }, { id: 'b', label: 'B', content: 'Second' },
    ]} />)
    fireEvent.click(screen.getByRole('button', { name: 'Далее' }))
    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(change).not.toHaveBeenCalled()
    rerender(<Steps current="a" onChange={change} steps={[
      { id: 'a', label: 'A', content: 'First', validate: () => true }, { id: 'b', label: 'B', content: 'Second' },
    ]} />)
    fireEvent.click(screen.getByRole('button', { name: 'Далее' }))
    await waitFor(() => expect(change).toHaveBeenCalledWith('b'))
  })
  it('duplicates editable blocks with a new id', () => {
    function Example() {
      const [blocks, set] = useState([{ id: 'a', data: 'Text' }])
      return <BlockList value={blocks} onChange={set} create={() => ''} render={b => <span>{b.data}</span>} />
    }
    render(<Example />)
    fireEvent.click(screen.getByRole('button', { name: 'Дублировать' }))
    expect(screen.getAllByText('Text')).toHaveLength(2)
  })
  it('rejects unapproved iframe origins', () => {
    const { container } = render(<SiteViewport src="https://other.example" title="Site" origins={['https://example.com']} />)
    expect(container.querySelector('iframe')).toBeNull()
    expect(screen.getByRole('alert')).toBeInTheDocument()
  })
  it('replays without input payloads', () => {
    render(<EventReplay duration={1000} events={[{ at: 0, kind: 'click', x: .2, y: .3 }]} frames={[{ at: 0, src: '/frame.jpg', alt: 'Frame' }]} />)
    expect(screen.getByRole('img', { name: 'Frame' })).toBeInTheDocument()
    expect(screen.getByRole('slider')).toBeInTheDocument()
  })
})
