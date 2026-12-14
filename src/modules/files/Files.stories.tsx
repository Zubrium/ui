import { MediaCapture, UploadQueue, useFileQueue, type UploadAdapter } from './index'
import { useEffect, useMemo, useState } from 'react'
import { AudioPlayer, VideoPlayer } from '../media'
import { useUploadItems } from './queue'
export default { title: 'Media/Files' }
const send: UploadAdapter['upload'] = async (file, ctx) => {
  for (let i = Number(ctx.checkpoint ?? 0) + 1; i <= 10; i++) {
    await new Promise((resolve) => setTimeout(resolve, 200))
    ctx.signal.throwIfAborted()
    ctx.report((file.size * i) / 10, file.size)
    ctx.saveCheckpoint(String(i))
  }
  return {
    id: ctx.requestId,
    name: file.name,
    mime: file.type,
    bytes: file.size,
    url: '/local/' + ctx.requestId,
  }
}
const adapter: UploadAdapter = { upload: send, resume: send }
export const Queue = {
  render: function Example() {
    const q = useFileQueue(adapter)
    return <UploadQueue queue={q} />
  },
}
export const Capture = {
  render: function Example() {
    const q = useFileQueue()
    return (
      <div className="grid gap-4">
        <MediaCapture showFilePicker={false} onFile={(file) => q.add([file])} />
        <UploadQueue queue={q} />
      </div>
    )
  },
}

export const Playback = {
  render: function Example() {
    const transport = useMemo<UploadAdapter>(
      () => ({
        ...adapter,
        async upload(file, context) {
          const asset = await send(file, context)
          context.signal.throwIfAborted()
          return { ...asset, url: URL.createObjectURL(file) }
        },
        resume: undefined,
      }),
      [],
    )
    const q = useFileQueue(transport)
    const items = useUploadItems(q)
    const [urls] = useState(() => new Set<string>())
    useEffect(() => {
      const current = new Set(items.flatMap((r) => (r.asset ? [r.asset.url] : [])))
      for (const url of urls)
        if (!current.has(url)) {
          URL.revokeObjectURL(url)
          urls.delete(url)
        }
      current.forEach((url) => urls.add(url))
    }, [items, urls])
    useEffect(
      () => () => {
        urls.forEach((url) => URL.revokeObjectURL(url))
        urls.clear()
      },
      [urls],
    )
    const tracks = (kind: string) =>
      items.flatMap((r) =>
        r.asset?.mime.startsWith(kind) ? [{ id: r.asset.id, src: r.asset.url, title: r.asset.name }] : [],
      )
    return (
      <div className="grid gap-5">
        <MediaCapture showFilePicker={false} onFile={(file) => q.add([file])} />
        <UploadQueue queue={q} />
        {!!tracks('audio/').length && <AudioPlayer tracks={tracks('audio/')} />}
        {!!tracks('video/').length && <VideoPlayer tracks={tracks('video/')} />}
      </div>
    )
  },
}
