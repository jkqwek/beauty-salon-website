import { useEffect, useState, type ChangeEvent, type ReactNode } from "react"
import { createPortal } from "react-dom"
import { ImagePlus, X } from "lucide-react"
import { bookingApi, type Booking } from "@/api/api"
import { toApiError, type ApiError } from "@/api/client"
import { useApi } from "@/api/useApi"
import { formatDate, formatTime } from "@/lib/format"
import { BookingCalendar, SlotPicker } from "./BookingCalendar"
import { ErrorMessage } from "./ErrorMessage"
import { PriceTag } from "./PriceTag"
import { StarRating } from "./StarRating"
import { inputCls } from "./CrudTable"

export function ModalShell({
  title,
  onClose,
  children,
  compact = false,
}: {
  title: string
  onClose: () => void
  children: ReactNode
  compact?: boolean
}) {
  return createPortal(
    <div className="allure-modal-theme fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/75 p-3 backdrop-blur-sm sm:items-center sm:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`allure-modal-panel relative my-auto flex w-full min-h-0 flex-col overflow-hidden rounded-2xl border border-[#c6a66b]/20 bg-[#211f22] text-[#f3f0eb] shadow-2xl ${
          compact
            ? "h-[680px] max-h-[calc(100dvh-2rem)] max-w-md"
            : "max-h-[calc(100dvh-1.5rem)] max-w-lg"
        }`}
      >
        {/* Тонкая золотая линия сверху */}
        <div className="h-px w-full shrink-0 bg-gradient-to-r from-transparent via-[#c6a66b]/70 to-transparent" />

        <div
          className={`flex shrink-0 items-center justify-between border-b border-white/10 ${
            compact ? "px-4 py-3.5" : "px-5 py-4 sm:px-6 sm:py-5"
          }`}
        >
          <div>
            <p className="mb-1 text-[9px] font-medium uppercase tracking-[0.3em] text-[#c6a66b]">
              ALLURE BEAUTY SALON
            </p>

            <h2
              className={`font-serif font-normal text-[#f3f0eb] ${
                compact ? "text-xl" : "text-xl sm:text-2xl"
              }`}
            >
              {title}
            </h2>
          </div>

          <button
            onClick={onClose}
            aria-label="Закрыть"
            className="shrink-0 rounded-full p-2 text-[#aaa3a0] transition-colors hover:bg-white/5 hover:text-[#f3f0eb]"
          >
            <X className="size-5" />
          </button>
        </div>

        <div
          className={`min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain ${
            compact
              ? "space-y-4 p-4"
              : "space-y-5 px-5 py-5 sm:space-y-6 sm:p-6"
          }`}
        >
          {children}
        </div>
      </div>
    </div>,
    document.body,
  )
}

const primaryBtn =
  "w-full rounded-full bg-[#c6a66b] py-3 text-sm font-medium text-[#171619] transition-colors duration-300 hover:bg-[#d4af75] disabled:cursor-not-allowed disabled:opacity-40"

// Перенос своей записи.
export function RescheduleModal({
  booking,
  onClose,
  onDone,
}: {
  booking: Booking
  onClose: () => void
  onDone: (updated: Booking) => void
}) {
  const [date, setDate] = useState<string | null>(null)
  const [time, setTime] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<ApiError | null>(null)

  const slots = useApi(
    () =>
      date
        ? bookingApi.slots({ bookingId: booking.id, date })
        : Promise.resolve(null),
    [date],
  )

  const quote = useApi(
    () =>
      date
        ? bookingApi.price(booking.service, date)
        : Promise.resolve(null),
    [date],
  )

  const submit = async () => {
    if (!date || !time) return

    setSaving(true)
    setError(null)

    try {
      onDone(await bookingApi.reschedule(booking.id, date, time))
    } catch (e) {
      setError(toApiError(e))
      setSaving(false)
    }
  }

  return (
    <ModalShell title="Перенос записи" onClose={onClose} compact>
      {/* Карточка текущей записи */}
      <div className="rounded-xl border border-white/10 bg-[#171619] p-3">
        <p className="text-sm font-medium text-[#f3f0eb]">
          {booking.service_name}
        </p>

        <p className="mt-1 text-xs text-[#aaa3a0]">
          {booking.employee_name}
        </p>

        <div className="mt-2 border-t border-white/10 pt-2 text-xs text-[#aaa3a0]">
          Сейчас: {formatDate(booking.date)}, {formatTime(booking.start_time)}
        </div>
      </div>

      {/* Выбор даты */}
      <div>
        <h3 className="mb-2 text-sm font-medium text-[#f3f0eb]">
          Выберите новую дату
        </h3>

        <BookingCalendar
          bookingId={booking.id}
          value={date}
          onChange={(iso) => {
            setDate(iso)
            setTime(null)
            setError(null)
          }}
        />
      </div>

      {/* Выбор времени */}
      {date && (
        <div>
          <h3 className="mb-2 text-sm font-medium text-[#f3f0eb]">
            Свободное время
          </h3>

          {slots.loading && (
            <p className="text-sm text-[#aaa3a0]">Загрузка…</p>
          )}

          {slots.error && (
            <ErrorMessage error={slots.error} onRetry={slots.reload} />
          )}

          {slots.data && slots.data.slots.length === 0 && (
            <p className="text-sm leading-6 text-[#aaa3a0]">
              На эту дату свободного времени нет — выберите другой день.
            </p>
          )}

          {slots.data && (
            <SlotPicker
              slots={slots.data.slots}
              value={time}
              onChange={setTime}
            />
          )}
        </div>
      )}

      {/* Подтверждение переноса */}
      {date && time && (
        <div className="space-y-2 rounded-xl border border-[#c6a66b]/20 bg-[#171619] p-3 text-sm">
          <p className="flex justify-between gap-3">
            <span className="text-[#aaa3a0]">Новое время</span>

            <span className="text-right font-medium text-[#f3f0eb]">
              {formatDate(date)}, {time}
            </span>
          </p>

          {quote.data && (
            <p className="flex justify-between gap-3">
              <span className="text-[#aaa3a0]">Цена</span>

              <PriceTag
                base={quote.data.base_price}
                price={quote.data.price}
                discount={quote.data.discount_percent}
                className="font-medium"
              />
            </p>
          )}

          <p className="border-t border-white/10 pt-2 text-xs leading-5 text-[#c6a66b]">
            После переноса запись снова будет ждать подтверждения салона.
          </p>
        </div>
      )}

      {error && <ErrorMessage error={error} />}

      <button
        onClick={submit}
        disabled={!date || !time || saving}
        className={primaryBtn}
      >
        {saving ? "Переносим…" : "Перенести"}
      </button>
    </ModalShell>
  )
}

const MAX_PHOTOS = 3
const MAX_PHOTO_SIZE = 10 * 1024 * 1024

// Отзыв о выполненном визите.
export function ReviewModal({
  booking,
  onClose,
  onDone,
}: {
  booking: Booking
  onClose: () => void
  onDone: () => void
}) {
  const [rating, setRating] = useState(booking.rating ?? 0)
  const [text, setText] = useState("")
  const [photos, setPhotos] = useState<File[]>([])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<ApiError | string | null>(null)
  const length = text.trim().length

  const [tried, setTried] = useState(false)
  const ratingError = !rating ? "Поставьте оценку от 1 до 5." : null
  const textError =
    length < 10 ? "Напишите хотя бы пару слов — от 10 символов." : null

  const [previews, setPreviews] = useState<string[]>([])

  useEffect(() => {
    const urls = photos.map((f) => URL.createObjectURL(f))
    setPreviews(urls)

    return () => urls.forEach((url) => URL.revokeObjectURL(url))
  }, [photos])

  const addPhotos = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? [])
    e.target.value = ""

    const wrong = files.find(
      (f) =>
        !["image/jpeg", "image/png"].includes(f.type) ||
        f.size > MAX_PHOTO_SIZE,
    )

    if (wrong)
      return setError(
        `«${wrong.name}»: подходят только JPG и PNG до 10 МБ.`,
      )

    if (photos.length + files.length > MAX_PHOTOS)
      setError(`Можно приложить не больше ${MAX_PHOTOS} фото.`)
    else setError(null)

    setPhotos([...photos, ...files].slice(0, MAX_PHOTOS))
  }

  const submit = async () => {
    setTried(true)

    if (ratingError || textError) return

    setSaving(true)
    setError(null)

    try {
      await bookingApi.review(booking.id, {
        rating,
        text: text.trim(),
        photos,
      })

      onDone()
    } catch (e) {
      setError(toApiError(e))
      setSaving(false)
    }
  }

  return (
    <ModalShell title="Отзыв о визите" onClose={onClose}>
      {/* Информация о посещении */}
      <div className="rounded-xl border border-white/10 bg-[#171619] p-4">
        <p className="text-sm font-medium text-[#f3f0eb]">
          {booking.service_name}
        </p>

        <p className="mt-1 text-sm text-[#aaa3a0]">
          {booking.employee_name} · {formatDate(booking.date)}
        </p>
      </div>

      {/* Оценка */}
      <div className="space-y-3">
        <p className="text-sm font-medium text-[#f3f0eb]">Оценка</p>

        <div
          className={`inline-block rounded-xl px-2 py-1 -mx-2 ${
            tried && ratingError ? "ring-1 ring-red-400/60 bg-red-400/5" : ""
          }`}
        >
          <StarRating
            value={rating}
            onChange={setRating}
            size="size-7"
          />
        </div>

        {tried && ratingError && (
          <p className="text-sm text-red-400">{ratingError}</p>
        )}
      </div>

      {/* Текст отзыва */}
      <div className="space-y-2">
        <label
          htmlFor="review-text"
          className="text-sm font-medium text-[#f3f0eb]"
        >
          Ваш отзыв
        </label>

        <textarea
          id="review-text"
          rows={5}
          maxLength={1000}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Что понравилось, что можно улучшить"
          aria-invalid={Boolean(tried && textError)}
          className={`${inputCls(Boolean(tried && textError))} !border-white/10 !bg-[#171619] !text-[#f3f0eb] placeholder:!text-[#777174] focus:!border-[#c6a66b] focus:!ring-[#c6a66b]/20`}
        />

        <div className="flex justify-between gap-4">
          <p className="text-sm text-red-400">
            {tried && textError}
          </p>

          <p className="shrink-0 text-xs text-[#777174]">
            {length} / 1000
          </p>
        </div>
      </div>

      {/* Фотографии */}
      <div className="space-y-3">
        <p className="text-sm font-medium text-[#f3f0eb]">
          Фото{" "}
          <span className="font-normal text-[#777174]">
            (необязательно)
          </span>
        </p>

        <div className="flex flex-wrap gap-3">
          {previews.map((url, i) => (
            <div key={url} className="relative size-20">
              <img
                src={url}
                alt={`Фото ${i + 1}`}
                className="size-full rounded-xl border border-white/10 object-cover"
              />

              <button
                type="button"
                onClick={() =>
                  setPhotos(photos.filter((_, j) => j !== i))
                }
                aria-label={`Убрать фото ${i + 1}`}
                className="absolute -right-2 -top-2 rounded-full border border-white/10 bg-[#211f22] p-1.5 text-[#aaa3a0] transition-colors hover:text-red-400"
              >
                <X className="size-3.5" />
              </button>
            </div>
          ))}

          {photos.length < MAX_PHOTOS && (
            <label className="flex size-20 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-white/20 text-xs text-[#aaa3a0] transition-colors hover:border-[#c6a66b] hover:text-[#c6a66b] focus-within:ring-2 focus-within:ring-[#c6a66b]/40">
              <ImagePlus className="size-5" />
              Добавить

              <input
                type="file"
                accept="image/jpeg,image/png"
                multiple
                onChange={addPhotos}
                className="sr-only"
              />
            </label>
          )}
        </div>

        <p className="text-xs text-[#777174]">
          До {MAX_PHOTOS} фото, JPG или PNG до 10 МБ.
        </p>
      </div>

      <p className="text-xs leading-5 text-[#777174]">
        Отзыв и фото появятся на сайте после проверки. Изменить их потом нельзя.
      </p>

      {error && <ErrorMessage error={error} />}

      <button
        onClick={submit}
        disabled={saving}
        className={primaryBtn}
      >
        {saving ? "Отправляем…" : "Отправить отзыв"}
      </button>
    </ModalShell>
  )
}