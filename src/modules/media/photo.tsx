import { ImageOff } from 'lucide-react'
import { useState, useEffect, type CSSProperties } from 'react'
import { Button } from '../../ui/primitives/actions/button'
import type { PhotoProps, PictureSource, PhotoSource } from '../shared/contracts'
export type ImageVariants = (options: {
  assetId: string
  version: string
  widths: number[]
  formats: PictureSource['type'][]
  crop?: [number, number, number, number]
  signal: AbortSignal
}) => Promise<PhotoSource>
const formats = ['image/avif', 'image/webp', 'image/jpeg', 'image/png']
export function pictureSources(sources: readonly PictureSource[]) {
  const groups = new Map<string, Map<string, Map<number, string>>>()
  for (const { media = '', type, candidates } of sources) {
    const types = groups.get(media) ?? new Map<string, Map<number, string>>()
    const entries = types.get(type) ?? new Map<number, string>()
    for (const { src, width } of candidates) {
      if (!src || !Number.isInteger(width) || width < 1 || entries.has(width))
        throw Error('Invalid image candidate: ' + width)
      entries.set(width, src)
    }
    if (entries.size) {
      types.set(type, entries)
      groups.set(media, types)
    }
  }
  return [...groups]
    .sort(([a], [b]) => Number(!a) - Number(!b))
    .flatMap(([media, types]) =>
      formats.flatMap((type) => {
        const entries = types.get(type)
        return entries
          ? [
              {
                media: media || undefined,
                type,
                srcSet: [...entries]
                  .sort(([a], [b]) => a - b)
                  .map(([w, url]) => url.replaceAll(' ', '%20') + ' ' + w + 'w')
                  .join(', '),
              },
            ]
          : []
      }),
    )
}
type Props = PhotoProps & { className?: string; style?: CSSProperties; retryLabel?: string }
export function Photo(props: Props) {
  if (!props.decorative && !props.alt?.trim()) throw Error('Photo requires alt')
  if (!(props.width > 0 && props.height > 0)) throw Error('Invalid photo dimensions')
  return (
    <Picture key={JSON.stringify([props.src, props.sources, props.sizes, props.fallbackSrc])} {...props} />
  )
}
function Picture({
  width,
  height,
  src,
  decorative,
  alt,
  fit = 'contain',
  position = 'center',
  loading = 'lazy',
  sizes = '100vw',
  fallbackSrc,
  sources = [],
  onReady,
  onError,
  style,
  className,
  retryLabel = 'Повторить',
}: Props) {
  const [state, set] = useState<'original' | 'fallback' | 'error'>('original')
  if (state === 'error')
    return (
      <span
        role="status"
        data-slot="photo-error"
        className={className}
        style={{ display: 'grid', aspectRatio: width + '/' + height, ...style }}
      >
        <ImageOff aria-hidden="true" />
        {alt}
        <Button variant="neutral" onClick={() => set('original')}>
          {retryLabel}
        </Button>
      </span>
    )
  return (
    <picture data-slot="photo" className={className} style={{ display: 'block', maxWidth: '100%', ...style }}>
      {state === 'original' &&
        pictureSources(sources).map((source) => (
          <source key={source.type + source.media} {...source} sizes={sizes} />
        ))}
      <img
        key={state}
        src={state === 'fallback' ? fallbackSrc || src : src}
        alt={decorative ? '' : alt}
        width={width}
        height={height}
        loading={loading}
        decoding="async"
        style={{
          width: '100%',
          height: style?.height ? '100%' : 'auto',
          aspectRatio: width + '/' + height,
          objectFit: fit,
          objectPosition: position,
        }}
        onLoad={(e) => onReady?.(e.currentTarget.currentSrc || e.currentTarget.src)}
        onError={(e) => {
          const img = e.currentTarget
          if (
            state === 'original' &&
            new URL(fallbackSrc || src, document.baseURI).href !== (img.currentSrc || img.src)
          )
            set('fallback')
          else {
            set('error')
            onError?.(Error('Image unavailable'))
          }
        }}
      />
    </picture>
  )
}

type SourceRequest = Omit<Parameters<ImageVariants>[0], 'signal'>
export function VariantPhoto({
  asset,
  load,
  photo,
}: {
  asset: SourceRequest
  load: ImageVariants
  photo: Props
}) {
  const [result, set] = useState<{ key: string; source: PhotoSource }>()
  const key = JSON.stringify(asset)
  useEffect(() => {
    const controller = new AbortController()
    void load({ ...JSON.parse(key), signal: controller.signal })
      .then((source) => {
        if (!controller.signal.aborted) set({ key, source })
      })
      .catch(() => {
        /* The supplied base image remains usable offline. */
      })
    return () => controller.abort()
  }, [key, load])
  return <Photo {...photo} {...(result?.key === key ? result.source : {})} />
}
