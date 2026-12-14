import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Collection } from '@/ui/layouts/Collection'

describe('Collection layout', () => {
  it('renders one collection family in a grid view', () => {
    render(
      <Collection
        view="grid"
        aria-label="Files"
        items={[{ id: 'a', title: 'Alpha' }, { id: 'b', title: 'Beta' }]}
        getKey={(item) => item.id}
        renderItem={(item) => <span>{item.title}</span>}
      />,
    )

    expect(screen.getByRole('region', { name: 'Files' })).toBeInTheDocument()
    expect(screen.getByText('Alpha')).toBeInTheDocument()
    expect(screen.getByText('Beta')).toBeInTheDocument()
  })
})
