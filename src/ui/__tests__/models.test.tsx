import { describe, it, expect, vi } from 'vitest'
import { useState } from 'react'
import { render, fireEvent, screen, waitFor } from '@testing-library/react'
import { FileQueue } from '../components/Files/queue'
import { manifestVariants, pictureSources, Photo } from '../components/Media/photo'
import { Embed, embedProvider } from '../components/Media/embed'
import { histogram, toCSV } from '../components/Chart/analytics'
import { contrast, tonalScale, resolveColors } from '@/styles/color'
import { CommandsProvider, useCommand, useCommands } from '../components/Command/registry'
import { InfiniteScroll, PagedList } from '../layouts/Collection/lists'
import { spring } from '../components/Sound/sound'
import type { Asset, UploadContext } from '../components/shared/contracts'
const file = (name: string) => new File(['test'], name, { type: 'image/png' })
const asset = { name: 'test', id: '1', mime: 'image/png', url: '/1', bytes: 4 }
describe('queue', () => {
  it('preserves independent progress and ignores late success', async () => {
    const tasks: { ctx: UploadContext; resolve: (item: Asset) => void }[] = []
    const q = new FileQueue(
      {
        upload: (_, ctx) => new Promise((resolve) => tasks.push({ ctx, resolve })),
      },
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
        adapters={[
          {
            match: () => true,
            resolve: () => new URL('https://other.invalid'),
          },
        ]}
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
it('routes shortcuts to the deepest focused scope and honors dynamic availability', async () => {
  const global = vi.fn(),
    local = vi.fn()
  const scope = { current: null as HTMLElement | null }
  function Inner() {
    useCommand({
      id: 'global',
      label: 'Global',
      shortcut: 'Alt+J',
      run: global,
    })
    useCommand({
      id: 'local',
      label: 'Local',
      shortcut: 'Alt+J',
      scope,
      when: () => false,
      run: local,
    })
    return (
      <div
        ref={(el) => {
          scope.current = el
        }}
      >
        <button>Editor</button>
      </div>
    )
  }
  render(
    <CommandsProvider>
      <Inner />
    </CommandsProvider>,
  )
  const button = screen.getByRole('button', { name: 'Editor' })
  button.focus()
  fireEvent.keyDown(button, { key: 'j', altKey: true })
  expect(local).not.toHaveBeenCalled()
  expect(global).toHaveBeenCalledOnce()
})
it('keeps invalid shortcut imports atomic and resets sequences on Escape', () => {
  const run = vi.fn()
  function Example() {
    const registry = useCommands()
    useCommand({
      id: 'sequence',
      label: 'Save draft',
      aliases: ['черновик'],
      shortcut: 'Alt+K Alt+S',
      run,
    })
    return (
      <button
        onClick={() => {
          const before = registry.save()
          expect(() =>
            registry.load(JSON.stringify({ version: 1, bindings: { sequence: 'Mod+R' } })),
          ).toThrow()
          expect(registry.save()).toBe(before)
        }}
      >
        Validate
      </button>
    )
  }
  render(
    <CommandsProvider>
      <Example />
    </CommandsProvider>,
  )
  fireEvent.click(screen.getByText('Validate'))
  fireEvent.keyDown(document.body, { key: 'k', altKey: true })
  fireEvent.keyDown(document.body, { key: 'Escape' })
  fireEvent.keyDown(document.body, { key: 's', altKey: true })
  expect(run).not.toHaveBeenCalled()
  fireEvent.keyDown(document.body, { key: 'k', altKey: true })
  fireEvent.keyDown(document.body, { key: 's', altKey: true })
  expect(run).toHaveBeenCalledOnce()
})
it('finishes an active spring when reduced motion becomes enabled', () => {
  let change: (() => void) | undefined
  let complete: FrameRequestCallback | undefined
  const remove = vi.fn()
  const cancelFrame = vi.fn()
  const media = {
    matches: false,
    addEventListener: (_type: string, listener: () => void) => {
      change = listener
    },
    removeEventListener: remove,
  }
  vi.stubGlobal('matchMedia', () => media)
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    complete = callback
    return 7
  })
  vi.stubGlobal('cancelAnimationFrame', cancelFrame)
  try {
    const update = vi.fn()
    const cancel = spring(0, 10, update)
    expect(complete).toBeDefined()
    media.matches = true
    change?.()
    expect(update).toHaveBeenLastCalledWith(10)
    expect(cancelFrame).toHaveBeenCalledWith(7)
    expect(remove).toHaveBeenCalledOnce()
    cancel()
  } finally {
    vi.unstubAllGlobals()
  }
})
it('does not execute global shortcuts inside the top modal or text input', () => {
  const run = vi.fn()
  function Example() {
    useCommand({ id: 'global-test', label: 'Global', shortcut: 'Alt+U', run })
    return (
      <>
        <input aria-label="Search" />
        <div role="dialog" aria-modal="true">
          <button>Inside</button>
        </div>
      </>
    )
  }
  render(
    <CommandsProvider>
      <Example />
    </CommandsProvider>,
  )
  Object.defineProperty(screen.getByRole('dialog'), 'getClientRects', {
    value: () => [document.createElement('span')],
  })
  fireEvent.keyDown(screen.getByRole('button', { name: 'Inside' }), {
    key: 'u',
    altKey: true,
  })
  fireEvent.keyDown(screen.getByRole('textbox', { name: 'Search' }), {
    key: 'u',
    altKey: true,
  })
  expect(run).not.toHaveBeenCalled()
})
it('routes a modal-local command first and restores the underlying scope after close', () => {
  const outer = vi.fn()
  const modalRun = vi.fn()
  const outerScope = { current: null as HTMLElement | null }
  const modalScope = { current: null as HTMLElement | null }
  function Example() {
    const [open, setOpen] = useState(true)
    useCommand({
      id: 'underlying',
      label: 'Open',
      shortcut: 'Alt+O',
      scope: outerScope,
      run: outer,
    })
    useCommand({
      id: 'modal',
      label: 'Confirm',
      shortcut: 'Alt+O',
      scope: modalScope,
      run: () => {
        modalRun()
        setOpen(false)
      },
    })
    return (
      <div
        ref={(el) => {
          outerScope.current = el
        }}
      >
        <button>Underlying area</button>
        {open && (
          <div
            role="dialog"
            aria-modal="true"
            ref={(el) => {
              modalScope.current = el
            }}
          >
            <button>Modal area</button>
          </div>
        )}
      </div>
    )
  }
  render(
    <CommandsProvider>
      <Example />
    </CommandsProvider>,
  )
  fireEvent.keyDown(screen.getByRole('button', { name: 'Modal area' }), {
    key: 'o',
    altKey: true,
  })
  expect(modalRun).toHaveBeenCalledOnce()
  expect(outer).not.toHaveBeenCalled()
  const previous = screen.getByRole('button', { name: 'Underlying area' })
  previous.focus()
  fireEvent.keyDown(previous, { key: 'o', altKey: true })
  expect(outer).toHaveBeenCalledOnce()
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
        return {
          mode: 'cursor',
          items: [key, key],
          previousCursor: null,
          nextCursor: null,
        }
      }}
    />
  )
  const { rerender } = render(list('a'))
  rerender(list('b'))
  await waitFor(() => expect(screen.getAllByText('b')).toHaveLength(1))
  expect(requests[0].aborted).toBe(true)
})

it('keeps transport FIFO independent of display order', async () => {
  const calls: string[] = []
  const q = new FileQueue(
    {
      upload: async (f) => {
        calls.push(f.name)
        return asset
      },
    },
    { parallel: 1 },
  )
  q.add(['a', 'c', 'b'].map(file))
  q.sort()
  q.move(q.snapshot()[1].id, 0)
  await waitFor(() => expect(calls).toEqual(['a', 'c', 'b']))
})
it('recovers from synchronous transport failure without duplicate requests', () => {
  const upload = vi.fn(() => {
    throw Error('offline')
  })
  const q = new FileQueue({ upload })
  q.add(['a', 'b', 'c', 'd'].map(file))
  expect(upload).toHaveBeenCalledTimes(4)
  expect(q.snapshot().every((r) => r.state === 'error')).toBe(true)
})
it('selects manifest versions and reserves the mobile crop', async () => {
  const load = manifestVariants([
    {
      assetId: 'x',
      version: '1',
      source: {
        src: '/base',
        width: 640,
        height: 360,
        sources: [
          {
            media: '(max-width: 480px)',
            width: 320,
            height: 400,
            type: 'image/webp',
            candidates: [
              { width: 320, src: '/small' },
              { width: 960, src: '/big' },
            ],
          },
        ],
      },
    },
  ])
  const request = {
    assetId: 'x',
    version: '1',
    widths: [320, 960],
    formats: ['image/webp' as const],
    signal: new AbortController().signal,
  }
  const source = await load(request)
  const { container } = render(<Photo {...source} alt="Image" />)
  const el = container.querySelector('source')
  expect(el).toHaveAttribute('width', '320')
  expect(el).toHaveAttribute('height', '400')
  expect(el).toHaveAttribute('srcset', '/small 320w')
  await expect(load({ ...request, version: '2' })).rejects.toThrow()
  await expect(load({ ...request, signal: AbortSignal.abort() })).rejects.toThrow()
})
it('rejects insecure provider input before rewriting the origin', () => {
  const { container } = render(
    <Embed src="http://youtu.be/example" title="Video" origins={['https://www.youtube-nocookie.com']} />,
  )
  expect(container.querySelector('iframe')).toBeNull()
})

it('checks message source, origin and event type and disconnects the provider', () => {
  const receive = vi.fn(),
    disconnect = vi.fn()
  const origin = 'https://example.org'
  const adapter = embedProvider('app', origin, {
    events: ['ready'],
    receive,
    connect: () => disconnect,
  })
  const { container, unmount } = render(
    <Embed src={origin} origins={[origin]} adapters={[adapter]} title="Demo" />,
  )
  const source = container.querySelector('iframe')!.contentWindow
  const send = (type: string, url = origin, from = source) =>
    window.dispatchEvent(
      new MessageEvent('message', {
        source: from,
        origin: url,
        data: { type },
      }),
    )
  send('ready', 'https://other.example')
  send('ready', origin, window)
  send('unexpected')
  send('ready')
  unmount()
  send('ready')
  expect(receive).toHaveBeenCalledOnce()
  expect(disconnect).toHaveBeenCalledOnce()
})

it('retries the same failed page even when the adapter throws synchronously', async () => {
  const load = vi
    .fn()
    .mockImplementationOnce(() => {
      throw Error('offline')
    })
    .mockResolvedValue({ mode: 'page', items: ['record'], hasNext: false })
  render(
    <PagedList<string>
      queryKey="test"
      page={2}
      loadPage={load}
      onPageChange={vi.fn()}
      getKey={(s) => s}
      renderItem={(s) => s}
    />,
  )
  fireEvent.click(await screen.findByText('Повторить'))
  expect(await screen.findByText('record')).toBeVisible()
  expect(load.mock.calls.map(([r]) => r.page)).toEqual([2, 2])
})
it('stops repeated cursors, keeps the list, and retries on request', async () => {
  const load = vi
    .fn()
    .mockResolvedValueOnce({
      mode: 'cursor',
      items: ['one'],
      previousCursor: null,
      nextCursor: 'a',
    })
    .mockResolvedValueOnce({
      mode: 'cursor',
      items: [],
      previousCursor: null,
      nextCursor: 'a',
    })
    .mockResolvedValueOnce({
      mode: 'cursor',
      items: ['one', 'two'],
      previousCursor: null,
      nextCursor: null,
    })
  render(
    <InfiniteScroll<string>
      queryKey="test"
      auto={false}
      loadPage={load}
      getKey={(s) => s}
      renderItem={(s) => s}
    />,
  )
  await screen.findByText('one')
  fireEvent.click(screen.getByText('Загрузить ещё'))
  fireEvent.click(await screen.findByText('Повторить'))
  expect(await screen.findByText('two')).toBeVisible()
  expect(screen.getAllByText('one')).toHaveLength(1)
  expect(load.mock.calls.map(([r]) => r.cursor)).toEqual([undefined, 'a', 'a'])
})

/* eslint-disable onix-ui/no-hardcoded-colors -- these literals are inputs to color contrast tests */
it('applies state within each layer and never mutates brand tokens', () => {
  const base = {
    background: '#fff',
    text: '#222',
    selection: '#064499',
    states: { active: { text: '#333' } },
  }
  const local = { text: '#aaa', states: { active: { text: '#bbb' } } }
  const { values, diagnostics } = resolveColors([base, local], 'active', 'auto')
  expect(values.selection).toBe(base.selection)
  expect(diagnostics.text?.ratio).toBeGreaterThanOrEqual(4.5)
  expect(local.states.active.text).toBe('#bbb')
  expect(resolveColors([base, local], 'active', 'manual').values.text).toBe('#bbb')
  expect(resolveColors([base, { text: '#123' }], 'active', 'manual').values.text).toBe('#123')
})
/* eslint-enable onix-ui/no-hardcoded-colors */
