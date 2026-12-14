import { describe, it, expect, vi } from 'vitest'
import { render, fireEvent, screen, waitFor } from '@testing-library/react'
import { FileQueue } from '../files/queue'
import { pictureSources, Photo } from '../media/photo'
import { Embed } from '../media/embed'
import { histogram, toCSV } from '../charts/analytics'
import { contrast, tonalScale } from '../interactions/color'
import { CommandsProvider, useCommand, useCommands } from '../interactions/commands'
import { InfiniteScroll } from '../collections/lists'
import type { Asset, UploadContext } from './contracts'
const file = (name: string) => new File(['test'], name, { type: 'image/png' })
const asset = { name: 'test', id: '1', mime: 'image/png', url: '/1', bytes: 4 }
describe('queue', () => {
  it('preserves independent progress and ignores late success', async () => {
    const tasks: { ctx: UploadContext; resolve: (item: Asset) => void }[] = []
    const q = new FileQueue(
      { upload: (_, ctx) => new Promise((resolve) => tasks.push({ ctx, resolve })) },
      { parallel: 1 },
    )
    q.add([file('z'), file('a')])
    const [{ id }] = q.snapshot()
    expect(tasks).toHaveLength(1)
    q.sort()
    q.stop(id)
    expect(tasks[0].ctx.signal.aborted).toBe(true)
    expect(tasks).toHaveLength(2)
    tasks[0].resolve(asset)
    tasks[1].resolve(asset)
    await Promise.resolve()
    expect(q.snapshot().map((r) => r.state)).toEqual(['done', 'cancelled'])
  })
  it('resumes only a paused session', async () => {
    const resume = vi.fn(async () => asset)
    const q = new FileQueue({
      upload: (_, ctx) => {
        ctx.saveCheckpoint('abc')
        return new Promise(() => {})
      },
      resume,
    })
    q.add([file('x')])
    const id = q.snapshot()[0].id
    q.stop(id, true)
    q.retry(id)
    await Promise.resolve()
    expect(resume).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ checkpoint: 'abc' }))
    expect(q.snapshot()[0].state).toBe('done')
  })
  it('checks limits before upload', () => {
    const q = new FileQueue(undefined, { maxTotal: 4, accept: ['.png'] })
    expect(q.add([file('a'), file('b.png'), file('c.png')])).toHaveLength(2)
    expect(q.snapshot()[0].file.name).toBe('b.png')
  })
})
describe('media', () => {
  it('orders art direction before generic and formats by preference', () => {
    const candidates = [
      { width: 1280, src: 'b' },
      { width: 320, src: 'a' },
    ]
    const sources = pictureSources([
      { type: 'image/webp', candidates },
      { type: 'image/avif', candidates },
      { type: 'image/jpeg', media: 'screen', candidates },
    ])
    expect(sources.map((s) => s.type)).toEqual(['image/jpeg', 'image/avif', 'image/webp'])
    expect(sources[0].srcSet).toBe('a 320w, b 1280w')
    expect(() =>
      pictureSources([{ type: 'image/png', candidates: [...candidates, ...candidates] }]),
    ).toThrow()
  })
  it('removes broken candidates and retries only once', () => {
    const onError = vi.fn()
    render(
      <Photo
        width={320}
        height={180}
        src="/main"
        sources={[{ type: 'image/webp', candidates: [{ width: 320, src: '/bad' }] }]}
        alt="View"
        fallbackSrc="/safe"
        onError={onError}
      />,
    )
    fireEvent.error(screen.getByRole('img'))
    expect(screen.getByRole('img')).toHaveAttribute('src', '/safe')
    expect(document.querySelector('source')).toBeNull()
    fireEvent.error(screen.getByRole('img'))
    expect(onError).toHaveBeenCalledOnce()
    fireEvent.click(screen.getByRole('button'))
    expect(screen.getByRole('img')).toHaveAttribute('src', '/main')
  })
  it('checks resolved origin', () => {
    render(
      <Embed
        title="Document"
        origins={['https://example.com']}
        src="https://example.com"
        adapters={[{ match: () => true, resolve: () => new URL('https://other.invalid') }]}
      />,
    )
    expect(document.querySelector('iframe')).toBeNull()
  })
})
it('avoids duplicate commands after rerenders and rejects conflicting import', () => {
  const run = vi.fn()
  function Commands() {
    const registry = useCommands()
    useCommand({ id: 'a', label: 'A', run, shortcut: 'Alt+G' })
    useCommand({ id: 'b', label: 'B', run, shortcut: 'Alt+H' })
    return (
      <button
        onClick={() =>
          expect(() => registry.load(JSON.stringify({ version: 1, bindings: { b: 'Alt+G' } }))).toThrow()
        }
      >
        Test
      </button>
    )
  }
  render(
    <CommandsProvider>
      <Commands />
    </CommandsProvider>,
  )
  fireEvent.click(screen.getByRole('button'))
  fireEvent.keyDown(document.body, { key: 'g', altKey: true })
  expect(run).toHaveBeenCalledOnce()
})
it('derives an accessible text tone and retains manual colors', () => {
  expect(tonalScale('blue')).toHaveLength(11)
  expect(contrast('white', 'white', 'auto').ratio).toBeGreaterThanOrEqual(4.5)
  expect(contrast('white', 'white', 'manual').color).toBe('white')
  expect(contrast('white', 'transparent', 'auto').manual).toBe(true)
})
it('includes the last histogram boundary and escapes CSV', () => {
  expect(histogram([0, 1, 2], 2).map((b) => b.count)).toEqual([1, 2])
  expect(histogram([2, 2])).toHaveLength(1)
  expect(toCSV([{ x: 'a"b', y: '=x' }], ['x', 'y'])).toContain('"a""b","\'=x"')
})
it('aborts stale pages when the filter changes', async () => {
  const requests: AbortSignal[] = []
  const list = (key: string) => (
    <InfiniteScroll<string>
      queryKey={key}
      renderItem={(v) => v}
      getKey={(v) => v}
      loadPage={async (r) => {
        requests.push(r.signal)
        return { mode: 'cursor', items: [key, key], previousCursor: null, nextCursor: null }
      }}
    />
  )
  const { rerender } = render(list('a'))
  rerender(list('b'))
  await waitFor(() => expect(screen.getAllByText('b')).toHaveLength(1))
  expect(requests[0].aborted).toBe(true)
})
