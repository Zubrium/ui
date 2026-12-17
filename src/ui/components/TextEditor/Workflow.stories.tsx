import { useEffect, useRef, useState } from 'react'
import { ImageEditor, imageRecipe, type ImageRecipe } from '../ImageEditor'
import { Canvas, type Scene } from '../Canvas'
import { Editor, type EditorDocument } from './index'
import { type Asset } from '../Files'
import { Media } from '../Media'
import { Button } from '../../primitives/actions/button'
import still from '../../../stories/fixtures/still.svg'
export default { title: 'Components/Editor' }
function usePreview(blob?: Blob) {
  const [preview, set] = useState<{ blob: Blob; url: string }>()
  useEffect(() => {
    if (!blob) {
      queueMicrotask(() => set(undefined))
      return
    }
    const url = URL.createObjectURL(blob)
    let active = true
    queueMicrotask(() => {
      if (active) set({ blob, url })
    })
    return () => {
      active = false
      URL.revokeObjectURL(url)
    }
  }, [blob])
  return !blob ? still : preview?.blob === blob ? preview.url : ''
}

type Revision = {
  source?: File
  recipe: ImageRecipe
  scene?: Scene
  binary: Blob
  document: EditorDocument
  asset: Asset
}

function saveRevision(draft: Omit<Revision, 'asset'>, id: string, offline: boolean): Revision {
  if (offline) throw Error('Нет соединения. Черновик сохранён в памяти.')
  const { binary } = draft
  return {
    ...draft,
    asset: { id, name: 'illustration.png', mime: binary.type, bytes: binary.size, url: 'local://' + id },
  }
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
    const [saved, persist] = useState<Revision>()
    const [offline, simulate] = useState(false)
    const [error, report] = useState('')
    const [id, identify] = useState<string>(() => crypto.randomUUID())
    const generation = useRef(0)
    const [pending, loading] = useState(false)
    const initialDocument: EditorDocument = {
      version: 1,
      content: {
        type: 'doc',
        content: [
          {
            type: 'image',
            attrs: { assetId: id, alt: recipe.alt, width: recipe.width, align: recipe.align },
          },
          { type: 'paragraph' },
        ],
      },
    }
    function reopen() {
      if (!saved) return
      generation.current++
      loading(false)
      choose(saved.source)
      identify(saved.asset.id)
      save(saved.recipe)
      update(saved.scene)
      renderImage(saved.binary)
      setDraft(saved.document)
      doc.current = saved.document
      report('')
      go(4)
    }
    const [draft, setDraft] = useState<EditorDocument>()
    const src = usePreview(input),
      edited = usePreview(photo),
      final = usePreview(image)
    return (
      <main className="mx-auto max-w-3xl grid gap-4">
        <h1 className="text-xl font-semibold">
          {['1 · Выбор изображения', '2 · Обработка', '3 · Аннотации', '4 · Документ', '5 · Просмотр'][step]}
        </h1>
        {error && <p role="alert">{error}</p>}
        {step === 0 && (
          <>
            <label className="ui-raised inline-flex rounded-full bg-control px-4 py-2 cursor-pointer">
              Своё изображение
              <input type="file" className="sr-only" accept="image/*" onChange={(event) => {
                const files = Array.from(event.currentTarget.files ?? [])
                event.currentTarget.value = ''
                const file = files[0]
                if (!file) return
                const request = ++generation.current
                loading(true)
                report('')
                void createImageBitmap(file)
                  .then((bitmap) => {
                    if (request !== generation.current) {
                      bitmap.close()
                      return
                    }
                    save(imageRecipe(bitmap.width, bitmap.height, file.name))
                    bitmap.close()
                    choose(file)
                  })
                  .catch(() => {
                    if (request === generation.current) report('Не удалось прочитать изображение')
                  })
                  .finally(() => {
                    if (request === generation.current) loading(false)
                  })
              }} />
            </label>
            <Media kind="image" src={src || still} width={recipe.width} height={recipe.height} alt={recipe.alt} />
            <Button disabled={pending || !src} onClick={() => go(1)}>
              Обработать
            </Button>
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
              artboard={{ width: recipe.width, height: recipe.height }}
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
              initial={{ format: 'json', value: draft ?? initialDocument }}
              onChange={(v) => {
                doc.current = v
              }}
            />
            <label>
              <input type="checkbox" checked={offline} onChange={(e) => simulate(e.target.checked)} />{' '}
              Имитировать отказ хранилища
            </label>
            <Button
              onClick={() => {
                if (!image) return
                try {
                  persist(
                    saveRevision(
                      {
                        source: input,
                        recipe,
                        scene,
                        binary: image,
                        document: doc.current ?? initialDocument,
                      },
                      id,
                      offline,
                    ),
                  )
                  report('')
                  go(4)
                } catch (e) {
                  report((e as Error).message)
                }
              }}
            >
              Сохранить
            </Button>
          </>
        )}
        {step === 4 && saved && final && (
          <>
            <Editor
              label="Сохранённый документ"
              readOnly
              resolveAsset={() => final}
              initial={{ format: 'json', value: saved.document }}
            />
            <Media kind="image"
              src={final}
              width={saved.recipe.width}
              height={saved.recipe.height}
              alt={saved.recipe.alt}
            />
            <Button
              onClick={() => {
                setDraft(saved.document)
                go(1)
              }}
            >
              Изменить обработку
            </Button>
          </>
        )}
        {saved && step !== 4 && (
          <Button variant="neutral" onClick={reopen}>
            Открыть сохранённую версию
          </Button>
        )}
        {step > 0 && (
          <Button
            variant="neutral"
            onClick={() => {
              identify(crypto.randomUUID())
              report('')
              simulate(false)
              setDraft(undefined)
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
