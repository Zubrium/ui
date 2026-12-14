import { ImageOff } from 'lucide-react'
import { useState, useEffect, type CSSProperties } from 'react'
import { Button } from '../../primitives/actions/button'
import type { PhotoProps, PictureSource, PhotoSource } from '../shared/contracts'
export type ImageVariants = (options: {
  assetId: string
  version: string
  widths: number[]
  formats: PictureSource['type'][]
  crop?: [number, number, number, number]
  allowUpscale?: boolean
  signal: AbortSignal
}) => Promise<PhotoSource>
const formats = ['image/avif', 'image/webp', 'image/jpeg', 'image/png']
export function pictureSources(sources: readonly PictureSource[]) {
  const groups = new Map<string, Map<string, Map<number, string>>>()
  const dimensions = new Map<string, { width: number; height: number }>()
  for (const { media = '', type, candidates, width, height } of sources) {
    if (width !== undefined || height !== undefined) {
      if (
        !width ||
        !height ||
        !Number.isSafeInteger(width) ||
        !Number.isSafeInteger(height) ||
        width < 1 ||
        height < 1
      )
        throw Error('Invalid source dimensions')
      const previous = dimensions.get(media)
      if (previous && previous.width * height !== previous.height * width) throw Error('Inconsistent crop')
      dimensions.set(media, { width, height })
    }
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
                ...dimensions.get(media),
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

export type PhotoVariantRequest = Omit<Parameters<ImageVariants>[0], 'signal'>
export function VariantPhoto({
  asset,
  load,
  photo,
}: {
  asset: PhotoVariantRequest
  load: ImageVariants
  photo: Props
}) {
  const [result, set] = useState<{ key: string; source: PhotoSource }>()
  const key = JSON.stringify({ ...asset, originalWidth: photo.width })
  useEffect(() => {
    const controller = new AbortController()
    const request: PhotoVariantRequest = JSON.parse(key)
    const widths = [...new Set(request.widths)]
      .filter((w) => Number.isSafeInteger(w) && w > 0 && (request.allowUpscale || w <= photo.width))
      .sort((a, b) => a - b)
    void Promise.resolve()
      .then(() => {
        controller.signal.throwIfAborted()
        return load({ ...request, widths, signal: controller.signal })
      })
      .then((source) => {
        if (!controller.signal.aborted) set({ key, source })
      })
      .catch(() => {
        /* The supplied base image remains usable offline. */
      })
    return () => controller.abort()
  }, [key, load, photo.width])
  return <Photo {...photo} {...(result?.key === key ? result.source : {})} />
}

export type PhotoManifestEntry = Pick<PhotoVariantRequest, 'assetId' | 'version' | 'crop'> & { source: PhotoSource }
export function manifestVariants(entries: readonly PhotoManifestEntry[]): ImageVariants {
  return async ({ assetId, version, crop, widths, formats, signal, allowUpscale }) => {
    signal.throwIfAborted()
    const entry = entries.find(
      (item) =>
        item.assetId === assetId &&
        item.version === version &&
        JSON.stringify(item.crop) === JSON.stringify(crop),
    )
    if (!entry) throw Error('Нет вариантов для этой версии изображения')
    const { source } = entry
    const sources = source.sources
      ?.filter((group) => formats.includes(group.type))
      .map((group) => ({
        ...group,
        candidates: group.candidates.filter(
          (c) => widths.includes(c.width) && (allowUpscale || c.width <= source.width),
        ),
      }))
      .filter((group) => group.candidates.length)
    pictureSources(sources ?? [])
    return { ...source, sources }
  }
}
