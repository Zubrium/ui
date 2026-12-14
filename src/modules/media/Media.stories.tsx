import { MediaPlayer, LottiePlayer, Photo, Embed } from './index'
import still from '../demo/still.svg'
import tone from '../demo/tone.mp3'
import sample from '../demo/sample.mp4'
export default { title: 'Media/Players', parameters: { layout: 'padded' } }
const photo = { src: still, alt: 'Горный пейзаж на закате', width: 800, height: 450 }
export const Picture = {
  args: { ...photo, fit: 'contain' as const },
  render: (args: typeof photo) => (
    <div className="max-w-2xl">
      <Photo {...args} />
    </div>
  ),
}
export const Fallback = {
  render: () => <Photo {...photo} src="data:image/png;base64,AAAA" fallbackSrc={still} />,
}
export const Audio = {
  render: () => (
    <MediaPlayer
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
      <MediaPlayer
        kind="video"
        tracks={[{ src: sample, title: 'Проверка цвета · без звука', id: 'video', poster: still }]}
      />
    </div>
  ),
}
export const Blocked = {
  render: () => <Embed src="https://example.org/" title="Внешняя страница" origins={[]} />,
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
export const Animation = { render: () => <LottiePlayer data={dot} label="Перемещение точки" loop /> }
