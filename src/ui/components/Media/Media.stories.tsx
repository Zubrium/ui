import { manifestVariants, Media } from './index'
import still from '../../../stories/fixtures/still.svg'
import tone from '../../../stories/fixtures/tone.mp3'
import sample from '../../../stories/fixtures/sample.mp4'
export default { title: 'Components/Media', parameters: { layout: 'padded' } }
const photo = { src: still, alt: 'Горный пейзаж на закате', width: 800, height: 450 }
export const Picture = {
  args: { ...photo, fit: 'contain' as const },
  render: (args: typeof photo) => (
    <div className="max-w-2xl">
      <Media kind="image" {...args} />
    </div>
  ),
}
export const Fallback = {
  render: () => <Media kind="image" {...photo} src="data:image/png;base64,AAAA" fallbackSrc={still} />,
}
export const Audio = {
  render: () => (
    <Media
      kind="audio"
      tracks={[
        { src: tone, title: 'Камертон · 440 Гц', id: 'a', transcript: 'Затихающий тон, без речи' },
        { src: tone, title: 'Повтор', id: 'b' },
      ]}
    />
  ),
}
export const Video = {
  render: () => (
    <div className="max-w-2xl">
      <Media
        kind="video"
        tracks={[{ src: sample, title: 'Проверка цвета · без звука', id: 'video', poster: still }]}
      />
    </div>
  ),
}
export const Blocked = {
  render: () => <Media kind="embed" src="https://example.org/" title="Внешняя страница" origins={[]} />,
}
const dot = {
  v: '5.12.0',
  fr: 30,
  ip: 0,
  op: 60,
  w: 400,
  h: 100,
  assets: [],
  layers: [
    {
      ty: 4,
      ind: 1,
      ip: 0,
      op: 60,
      st: 0,
      sr: 1,
      ks: {
        o: { a: 0, k: 100 },
        r: { a: 0, k: 0 },
        p: {
          a: 1,
          k: [
            { t: 0, s: [50, 50, 0], i: { x: 0.5, y: 1 }, o: { x: 0.5, y: 0 } },
            { t: 59, s: [350, 50, 0] },
          ],
        },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      shapes: [
        { ty: 'el', p: { a: 0, k: [0, 0] }, s: { a: 0, k: [62, 62] } },
        { ty: 'fl', c: { a: 0, k: [0.18, 0.4, 0.78, 1] }, o: { a: 0, k: 100 } },
      ],
    },
  ],
}
export const Animation = { render: () => <Media kind="animation" data={dot} label="Перемещение точки" loop /> }

const files = import.meta.glob<string>('../../../stories/fixtures/*.{jpeg,webp}', { eager: true, import: 'default' })
const landscape = {
  assetId: 'landscape',
  version: '1',
  widths: [320, 640, 1280, 1920],
  formats: ['image/webp' as const, 'image/jpeg' as const],
}
const base = { src: files['../../../stories/fixtures/landscape-1920.jpeg'], width: 1920, height: 1080 }
const variants = manifestVariants([
  {
    ...landscape,
    source: {
      ...base,
      sources: ['portrait', 'landscape'].flatMap((frame) => {
        const mobile = frame === 'portrait'
        return landscape.formats.map((type) => ({
          type,
          media: mobile ? '(max-width: 480px)' : undefined,
          width: mobile ? 320 : 1920,
          height: mobile ? 400 : 1080,
          candidates: landscape.widths
            .filter((w) => !mobile || w <= 640)
            .map((width) => ({ width, src: files[`../../../stories/fixtures/${frame}-${width}.${type.slice(6)}`] })),
        }))
      }),
    },
  },
])
export const ArtDirection = {
  render: () => (
    <div style={{ maxWidth: 960 }}>
      <Media kind="image" variants={{ asset: landscape, load: variants }}
        {...{ ...base, alt: photo.alt, sizes: '(max-width: 992px) calc(100vw - 32px), 960px' }} />
    </div>
  ),
}
