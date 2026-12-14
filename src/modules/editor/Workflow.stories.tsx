import { useEffect, useRef, useState } from 'react'
import { ImageEditor, imageRecipe, type ImageRecipe } from '../image'
import { Canvas, type Scene } from '../canvas'
import { Editor, type EditorDocument } from './index'
import { FilePicker } from '../files'
import { Photo } from '../media'
import { Button } from '../../ui/primitives/actions/button'
import still from '../demo/still.svg'
export default { title: 'Components/Editor/Workflows' }
function usePreview(blob?: Blob) {
  const [url, set] = useState('')
  useEffect(() => {
    if (!blob) return
    const src = URL.createObjectURL(blob)
    queueMicrotask(() => set(src))
    return () => URL.revokeObjectURL(src)
  }, [blob])
  return blob ? url : still
}
export const Illustration = {
  render: function Example() {
    const [step, go] = useState(0)
    const [input, choose] = useState<File>()
    const [photo, renderPhoto] = useState<Blob>()
    const [image, renderImage] = useState<Blob>()
    const [recipe, save] = useState<ImageRecipe>(imageRecipe(800, 450, 'Горы на закате'))
    const [scene, update] = useState<Scene>()
    const doc = useRef<EditorDocument | undefined>(undefined)
    const [saved, persist] = useState<EditorDocument>()
    const src = usePreview(input),
      edited = usePreview(photo),
      final = usePreview(image)
    return (
      <main className="mx-auto max-w-3xl grid gap-4">
        <h1 className="text-xl font-semibold">
          {['1 · Выбор изображения', '2 · Обработка', '3 · Аннотации', '4 · Документ', '5 · Просмотр'][step]}
        </h1>
        {step === 0 && (
          <>
            <FilePicker
              label="Своё изображение"
              multiple={false}
              accept="image/*"
              onFiles={(files) => {
                const file = files[0]
                if (!file) return
                void createImageBitmap(file).then((bitmap) => {
                  save(imageRecipe(bitmap.width, bitmap.height, file.name))
                  bitmap.close()
                  choose(file)
                })
              }}
            />
            <Photo src={src || still} width={recipe.width} height={recipe.height} alt={recipe.alt} />
            <Button onClick={() => go(1)}>Обработать</Button>
          </>
        )}
        {step === 1 && (
          <ImageEditor
            src={src}
            initial={recipe}
            onSave={(r, blob) => {
              save(r)
              renderPhoto(blob)
              go(2)
            }}
          />
        )}
        {step === 2 && edited && (
          <>
            <p>Добавьте пометку и нажмите PNG для вставки.</p>
            <Canvas
              mode="annotation"
              label="Пометки"
              background={edited}
              initial={scene}
              onChange={update}
              onExport={(blob) => {
                renderImage(blob)
                go(3)
              }}
            />
          </>
        )}
        {step === 3 && final && (
          <>
            <Editor
              label="Описание проекта"
              resolveAsset={() => final}
              initial={{
                format: 'json',
                value: {
                  version: 1,
                  content: {
                    type: 'doc',
                    content: [
                      {
                        type: 'image',
                        attrs: {
                          assetId: 'illustration',
                          alt: recipe.alt,
                          width: recipe.width,
                          align: recipe.align,
                        },
                      },
                      { type: 'paragraph' },
                    ],
                  },
                },
              }}
              onChange={(v) => {
                doc.current = v
              }}
            />
            <Button
              onClick={() => {
                persist(
                  doc.current ?? {
                    version: 1,
                    content: {
                      type: 'doc',
                      content: [
                        {
                          type: 'image',
                          attrs: {
                            assetId: 'illustration',
                            alt: recipe.alt,
                            width: recipe.width,
                            align: recipe.align,
                          },
                        },
                      ],
                    },
                  },
                )
                go(4)
              }}
            >
              Сохранить
            </Button>
          </>
        )}
        {step === 4 && saved && (
          <Editor
            label="Сохранённый документ"
            readOnly
            resolveAsset={() => final}
            initial={{ format: 'json', value: saved }}
          />
        )}
        {step > 0 && (
          <Button
            variant="neutral"
            onClick={() => {
              doc.current = undefined
              go(0)
              choose(undefined)
              save(imageRecipe(800, 450, 'Горы на закате'))
              update(undefined)
              renderPhoto(undefined)
              renderImage(undefined)
            }}
          >
            Начать заново
          </Button>
        )}
      </main>
    )
  },
}
