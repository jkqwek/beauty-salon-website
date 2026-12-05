import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react"
import { ImagePlus, Trash, X, Check, ZoomIn } from "lucide-react"
import { errorText, toApiError } from "@/api/client"
import { ErrorMessage } from "./ErrorMessage"

const VIEW = 288
const OUT = 600
const MAX_BYTES = 10 * 1024 * 1024
const MAX_ZOOM = 4

interface Props {
  title: string
  hasPhoto: boolean
  onSave: (photo: Blob) => Promise<unknown>
  onDelete: () => Promise<unknown>
  onClose: () => void
}

export function AvatarCropper({
  title,
  hasPhoto,
  onSave,
  onDelete,
  onClose,
}: Props) {
  const [img, setImg] = useState<HTMLImageElement | null>(null)
  const [zoom, setZoom] = useState(1)
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const drag = useRef<{ x: number; y: number } | null>(null)

  useEffect(() => {
    return () => {
      if (img) URL.revokeObjectURL(img.src)
    }
  }, [img])

  const cover = img
    ? Math.max(VIEW / img.naturalWidth, VIEW / img.naturalHeight)
    : 1

  const scale = cover * zoom

  const clamp = (p: { x: number; y: number }, s = scale) => ({
    x: Math.min(0, Math.max(VIEW - img!.naturalWidth * s, p.x)),
    y: Math.min(0, Math.max(VIEW - img!.naturalHeight * s, p.y)),
  })

  const pick = (file?: File) => {
    setError(null)
    if (!file) return

    if (!["image/jpeg", "image/png"].includes(file.type)) {
      return setError("Подходят только JPG и PNG.")
    }

    if (file.size > MAX_BYTES) {
      return setError("Файл больше 10 МБ.")
    }

    const image = new Image()

    image.onload = () => {
      const c = Math.max(
        VIEW / image.naturalWidth,
        VIEW / image.naturalHeight,
      )

      setImg(image)
      setZoom(1)
      setPos({
        x: (VIEW - image.naturalWidth * c) / 2,
        y: (VIEW - image.naturalHeight * c) / 2,
      })
    }

    image.onerror = () => setError("Не получилось открыть файл.")
    image.src = URL.createObjectURL(file)
  }

  const changeZoom = (next: number) => {
    const k = next / zoom
    const c = VIEW / 2

    setPos(
      clamp(
        {
          x: c - (c - pos.x) * k,
          y: c - (c - pos.y) * k,
        },
        cover * next,
      ),
    )

    setZoom(next)
  }

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    drag.current = {
      x: e.clientX - pos.x,
      y: e.clientY - pos.y,
    }

    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (drag.current) {
      setPos(
        clamp({
          x: e.clientX - drag.current.x,
          y: e.clientY - drag.current.y,
        }),
      )
    }
  }

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [10, 0],
      ArrowRight: [-10, 0],
      ArrowUp: [0, 10],
      ArrowDown: [0, -10],
    }

    const step = moves[e.key]
    if (!step) return

    e.preventDefault()

    setPos(
      clamp({
        x: pos.x + step[0],
        y: pos.y + step[1],
      }),
    )
  }

  const run = async (action: () => Promise<unknown>) => {
    setBusy(true)
    setError(null)

    try {
      await action()
      onClose()
    } catch (e) {
      setError(errorText(toApiError(e)))
      setBusy(false)
    }
  }

  const save = () =>
    run(async () => {
      const canvas = document.createElement("canvas")
      canvas.width = canvas.height = OUT

      canvas
        .getContext("2d")!
        .drawImage(
          img!,
          -pos.x / scale,
          -pos.y / scale,
          VIEW / scale,
          VIEW / scale,
          0,
          0,
          OUT,
          OUT,
        )

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", 0.9),
      )

      if (!blob) throw new Error("canvas")

      await onSave(blob)
    })

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-[#080708]/75 p-4 backdrop-blur-md">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="w-full max-w-md overflow-hidden rounded-[24px] border border-[#c6a66b]/25 bg-[#211f22] shadow-[0_20px_70px_rgba(0,0,0,0.3)]"
      >
        {/* Заголовок */}
        <div className="flex items-center justify-between border-b border-[#c6a66b]/20 px-6 py-5 sm:px-7">
          <div>
            <p className="mb-1 text-[9px] font-medium uppercase tracking-[0.3em] text-[#c6a66b]">
              Allure Beauty Salon
            </p>

            <h2 className="font-serif text-2xl text-[#f3f0eb]">
              {title}
            </h2>
          </div>

          <button
            onClick={onClose}
            aria-label="Закрыть"
            className="flex size-9 items-center justify-center rounded-full border border-[#c6a66b]/20 text-[#aaa3a0] transition-colors hover:border-[#d99aae]/40 hover:text-[#d99aae]"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="flex flex-col items-center gap-6 p-6 sm:p-7">
          {/* Область кадрирования */}
          {img ? (
            <>
              <div className="flex w-full flex-col items-center gap-4">
                <div
                  tabIndex={0}
                  aria-label="Область кадрирования: перетащите фото или двигайте стрелками"
                  onPointerDown={onPointerDown}
                  onPointerMove={onPointerMove}
                  onPointerUp={() => (drag.current = null)}
                  onPointerCancel={() => (drag.current = null)}
                  onKeyDown={onKeyDown}
                  className="relative cursor-grab touch-none overflow-hidden rounded-full border border-[#c6a66b]/45 bg-[#171619] shadow-[0_0_0_8px_rgba(198,166,107,0.035)] active:cursor-grabbing focus:outline-none focus:ring-2 focus:ring-[#c6a66b]/50"
                  style={{ width: VIEW, height: VIEW }}
                >
                  <img
                    src={img.src}
                    alt=""
                    draggable={false}
                    className="pointer-events-none absolute max-w-none select-none"
                    style={{
                      left: pos.x,
                      top: pos.y,
                      width: img.naturalWidth * scale,
                      height: img.naturalHeight * scale,
                    }}
                  />

                  <div
                    className="pointer-events-none absolute inset-0 rounded-full"
                    style={{
                      boxShadow: "0 0 0 999px rgb(0 0 0 / 0.52)",
                    }}
                  />

                  <div className="pointer-events-none absolute inset-3 rounded-full border border-white/20" />
                </div>

                <p className="text-center text-[10px] uppercase tracking-[0.2em] text-[#8f8886]">
                  Перемещайте фото внутри рамки
                </p>
              </div>

              {/* Масштаб */}
              <div className="w-full rounded-xl border border-[#c6a66b]/15 bg-[#171619]/70 px-4 py-4">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-[#f3f0eb]">
                    <ZoomIn className="size-4 text-[#c6a66b]" />
                    Масштаб
                  </div>

                  <span className="font-mono text-xs text-[#d4af75]">
                    {Math.round(zoom * 100)}%
                  </span>
                </div>

                <input
                  type="range"
                  min={1}
                  max={MAX_ZOOM}
                  step={0.01}
                  value={zoom}
                  onChange={(e) => changeZoom(Number(e.target.value))}
                  className="allure-crop-range w-full cursor-pointer"
                  style={{
                    accentColor: "#c6a66b",
                  }}
                />

                <div className="mt-2 flex justify-between text-[9px] uppercase tracking-[0.15em] text-[#777174]">
                  <span>Минимум</span>
                  <span>Максимум</span>
                </div>
              </div>
            </>
          ) : (
            <div className="flex w-full flex-col items-center rounded-xl border border-dashed border-[#c6a66b]/25 bg-[#171619]/60 px-5 py-10 text-center">
              <div className="mb-4 flex size-14 items-center justify-center rounded-full border border-[#c6a66b]/25 bg-[#c6a66b]/[0.06]">
                <ImagePlus className="size-6 text-[#d4af75]" />
              </div>

              <p className="font-serif text-xl text-[#f3f0eb]">
                Добавьте фотографию
              </p>

              <p className="mt-2 max-w-[250px] text-xs leading-relaxed text-[#8f8886]">
                JPG или PNG, до 10 МБ. После выбора фото можно будет
                переместить и приблизить.
              </p>
            </div>
          )}

          {error && (
            <div className="w-full">
              <ErrorMessage error={error} />
            </div>
          )}

          {/* Кнопки */}
          <div className="flex w-full flex-wrap justify-center gap-3">
            <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-[#c6a66b]/45 px-5 py-3 text-xs font-medium text-[#d4af75] transition-colors hover:border-[#d99aae]/50 hover:bg-[#d99aae]/[0.05] hover:text-[#d99aae] focus-within:ring-2 focus-within:ring-[#c6a66b]/40">
              <ImagePlus className="size-4" />
              {img ? "Другое фото" : "Выбрать фото"}

              <input
                type="file"
                accept="image/jpeg,image/png"
                className="sr-only"
                onChange={(e) => {
                  pick(e.target.files?.[0])
                  e.currentTarget.value = ""
                }}
              />
            </label>

            {hasPhoto && !img && (
              <button
                onClick={() => confirm("Удалить фото?") && run(onDelete)}
                disabled={busy}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-rose-400/25 px-5 py-3 text-xs font-medium text-rose-300 transition-colors hover:border-rose-400/50 hover:bg-rose-400/[0.06] disabled:opacity-50"
              >
                <Trash className="size-4" />
                Удалить фото
              </button>
            )}
          </div>

          {/* Сохранение */}
          {img && (
            <button
              onClick={save}
              disabled={busy}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#c6a66b] py-3.5 text-sm font-medium text-[#171619] transition-colors hover:bg-[#d4af75] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {busy ? (
                "Сохранение…"
              ) : (
                <>
                  <Check className="size-4" />
                  Сохранить фотографию
                </>
              )}
            </button>
          )}

          <p className="text-center text-[9px] uppercase tracking-[0.18em] text-[#777174]">
            Beauty • Care • Love
          </p>
        </div>
      </div>
    </div>
  )
}