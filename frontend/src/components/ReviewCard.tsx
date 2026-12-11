import { t } from "@/lib/text"
import { useEffect, useState } from "react"
import { X } from "lucide-react"
import type { PublicReview } from "@/api/api"
import { formatDate } from "@/lib/format"
import { Avatar } from "./Avatar"
import { StarRating } from "./StarRating"

/** Фото на весь экран: закрывается кликом или Esc */
export function PhotoLightbox({
  src,
  onClose,
}: {
  src: string
  onClose: () => void
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onClose])

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t("Фото к отзыву")}
      onClick={onClose}
      className="fixed inset-0 z-[110] flex cursor-zoom-out items-center justify-center bg-[#100d0d]/95 p-4 backdrop-blur-sm"
    >
      <img
        src={src}
        alt={t("Фото к отзыву")}
        className="max-h-[90vh] max-w-full rounded-2xl border border-[#c6a66b]/25 shadow-2xl"
      />

      <button
        onClick={onClose}
        autoFocus
        aria-label={t("Закрыть")}
        className="absolute right-4 top-4 rounded-full border border-white/15 bg-[#211f22] p-2 text-[#f3f0eb] transition-colors hover:border-[#c6a66b] hover:text-[#e4c98f]"
      >
        <X className="size-6" />
      </button>
    </div>
  )
}

/** Опубликованный отзыв */
export function ReviewCard({
  review: r,
  compact = false,
}: {
  review: PublicReview
  compact?: boolean
}) {
  const [opened, setOpened] = useState<string | null>(null)

  return (
    <article
      style={{ boxShadow: "none" }}
      className="flex flex-col rounded-2xl border border-[#c6a66b]/20 bg-[#211f22] p-5 !shadow-none transition-all duration-300 hover:border-[#c6a66b]/40 hover:!shadow-none md:p-7"
    >
      <header className="mb-5 flex flex-wrap items-start gap-3">
        <div className="rounded-full border border-[#c6a66b]/35 p-0.5">
          <Avatar
            src={r.author_avatar}
            name={r.author}
            className="size-11 text-sm"
          />
        </div>

        <div className="min-w-0 flex-1">
          <p className="font-medium text-[#f3f0eb]">{r.author}</p>
          <p className="mt-1 text-xs leading-5 text-[#aaa0a5]">
            {formatDate(r.created_at.slice(0, 10))}
            {" · "}
            {t(r.service_name)}
            {" · "}
            {t("мастер")} {t(r.employee_name)}
          </p>
        </div>

        <div className="rounded-full border border-[#c6a66b]/25 bg-[#171619] px-3 py-1.5">
          <StarRating value={r.rating} />
        </div>
      </header>

      <p
        className={`whitespace-pre-line text-sm leading-7 text-[#ded7d9] ${
          compact ? "line-clamp-4" : ""
        }`}
      >
        {r.text}
      </p>

      {r.photos.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-3">
          {r.photos.map((p) => (
            <button
              key={p.id}
              onClick={() => setOpened(p.url)}
              aria-label={t("Открыть фото")}
              className={`${
                compact ? "size-16" : "size-20"
              } cursor-zoom-in overflow-hidden rounded-xl border border-[#c6a66b]/20 transition-all duration-300 hover:border-[#c6a66b]`}
            >
              <img
                src={p.url}
                alt=""
                loading="lazy"
                className="size-full object-cover transition-transform duration-500 hover:scale-110"
              />
            </button>
          ))}
        </div>
      )}

      {r.reply && !compact && (
        <div className="mt-6 border-l-2 border-[#c6a66b]/60 bg-[#171619]/60 py-3 pl-4 pr-3">
          <p className="mb-2 text-xs font-medium uppercase tracking-[0.16em] text-[#c6a66b]">
            {t("Ответ салона")}
          </p>

          <p className="whitespace-pre-line text-sm leading-6 text-[#aaa0a5]">
            {r.reply}
          </p>
        </div>
      )}

      {opened && (
        <PhotoLightbox
          src={opened}
          onClose={() => setOpened(null)}
        />
      )}
    </article>
  )
}