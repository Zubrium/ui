export type Change<T> =
  | { value: T; defaultValue?: never; onValueChange: (v: T) => void }
  | { value?: never; defaultValue?: T; onValueChange?: (v: T) => void }
export type Asset = { id: string; mime: string; name: string; bytes: number; url: string }
export type Candidate = { src: string; width: number }
export type PictureSource = {
  width?: number
  height?: number
  type: 'image/avif' | 'image/webp' | 'image/jpeg' | 'image/png'
  media?: string
  candidates: readonly Candidate[]
}
export type PhotoSource = { src: string; width: number; height: number; sources?: readonly PictureSource[] }
export type PhotoProps = PhotoSource &
  ({ decorative: true; alt?: '' } | { decorative?: false; alt: string }) & {
    sizes?: string
    fit?: 'contain' | 'cover'
    position?: string
    loading?: 'lazy' | 'eager'
    fallbackSrc?: string
    onReady?: (currentSrc: string) => void
    onError?: (error: Error) => void
  }
export type RequestContext = { signal: AbortSignal; requestId: string }
export type UploadContext = RequestContext & {
  report: (sent: number, total?: number) => void
  checkpoint?: string
  saveCheckpoint: (token: string) => void
}
export type UploadAdapter = {
  upload: (file: File, ctx: UploadContext) => Promise<Asset>
  resume?: (file: File, ctx: UploadContext & { checkpoint: string }) => Promise<Asset>
  discard?: (checkpoint: string) => Promise<void>
}
export type PageRequest = RequestContext & { queryKey: string } & (
    | { mode: 'cursor'; cursor?: string; direction: 'next' | 'previous' }
    | { mode: 'page'; page: number; pageSize: number }
  )
export type Page<T> = { items: readonly T[] } & (
  | { mode: 'cursor'; nextCursor: string | null; previousCursor: string | null }
  | { mode: 'page'; total?: number; hasNext: boolean }
)
export type LoadPage<T> = (request: PageRequest) => Promise<Page<T>>
