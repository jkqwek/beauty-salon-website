import { t } from "@/lib/text"
import { NavLink } from "react-router"
import { Info, ArrowRight } from "lucide-react"
import {
  bookingApi,
  promotionsApi,
  reviewsApi,
  type Closure,
  type Promotion,
} from "@/api/api"
import { useApi } from "@/api/useApi"
import { formatDayMonth, formatTime } from "@/lib/format"
import { ReviewCard } from "./ReviewCard"

const period = (from: string, to: string) =>
  from === to
    ? formatDayMonth(from)
    : `${formatDayMonth(from)} – ${formatDayMonth(to)}`

const closureText = (c: Closure) =>
  c.open_time && c.close_time
    ? t("{period} — {name}: работаем с {from} до {to}", {
        period: period(c.date_from, c.date_to),
        name: c.name,
        from: formatTime(c.open_time),
        to: formatTime(c.close_time),
      })
    : t("{period} салон не работает — {name}", {
        period: period(c.date_from, c.date_to),
        name: c.name,
      })

/** Баннер о закрытии или сокращённом дне в ближайшие 7 дней */
export function ClosureBanner() {
  const { data } = useApi(bookingApi.upcomingClosures)

  if (!data?.length) return null

  return (
    <div
      role="status"
      className="relative z-20 border-b border-[#c6a66b]/20 bg-[#211f22] px-6 py-3 text-[#e9e1d8]"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-2">
        {data.map((c) => (
          <p
            key={`${c.name}-${c.date_from}`}
            className="flex items-start gap-3 text-xs leading-6 md:text-sm"
          >
            <Info className="mt-1 size-4 shrink-0 text-[#c6a66b]" />
            <span>{closureText(c)}</span>
          </p>
        ))}
      </div>
    </div>
  )
}

/** Акции: действующие и те, что начнутся в ближайшие 14 дней */
export function PromotionsSection({
  onBook,
}: {
  onBook: () => void
}) {
  type PromotionsResponse =
    | Promotion[]
    | {
        results: Promotion[]
      }

  const { data, loading, error } =
    useApi<PromotionsResponse>(promotionsApi.current)

  const promotions: Promotion[] = Array.isArray(data)
    ? data
    : data?.results ?? []

  if (loading) {
    return (
      <section
        className="relative overflow-hidden bg-[#211f22] text-[#f3f0eb]"
        style={{
          backgroundImage:
            "linear-gradient(to bottom, #100d0d 0%, #171619 18%, #211f22 38%, #211f22 65%, #1d1b1f 82%, #171619 100%)",
        }}
      >
        <div className="mx-auto max-w-7xl px-6 py-16 md:px-10 md:py-20 xl:px-12">
          <div className="mb-10 flex flex-col gap-5 md:mb-12 md:flex-row md:items-end md:justify-between">
            <div>
              <div className="mb-5 h-3 w-48 animate-pulse rounded bg-[#302c30]" />
              <div className="h-12 w-64 animate-pulse rounded bg-[#302c30] md:h-16" />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-[340px] animate-pulse rounded-2xl bg-[#302c30]"
              />
            ))}
          </div>
        </div>
      </section>
    )
  }

  if (error) {
    console.error("Не удалось загрузить акции:", error)
    return null
  }

  if (!promotions.length) return null

  return (
    <section
      className="relative isolate overflow-hidden bg-[#211f22] text-[#f3f0eb]"
      style={{
        backgroundImage:
          "linear-gradient(to bottom, #100d0d 0%, #171619 18%, #211f22 38%, #211f22 65%, #1d1b1f 82%, #171619 100%)",
      }}
    >
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_0%,rgba(198,166,107,0.07),transparent_60%)]" />

      <div className="mx-auto max-w-7xl px-6 py-20 md:px-10 md:py-28 xl:px-12">
        <div className="mb-9 flex flex-col justify-between gap-5 md:mb-11 md:flex-row md:items-end">
          <div>
            <span className="mb-5 flex items-center gap-3 text-[10px] font-medium uppercase tracking-[0.28em] text-[#c6a66b]">
              <span className="h-px w-9 bg-[#c6a66b]" />
              {t("Специальные предложения")}
            </span>

            <h2 className="font-serif text-4xl leading-tight text-[#f3f0eb] md:text-5xl lg:text-6xl">
              {t("Особенные")}
              <br />
              <span className="italic text-[#d99aae]">
                {t("предложения.")}
              </span>
            </h2>
          </div>

          <p className="max-w-md text-sm leading-7 text-[#aaa0a5] md:text-base">
            {t(
              "Позвольте себе немного больше заботы. Выберите предложение и найдите время для себя.",
            )}
          </p>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {promotions.map((p) => (
            <article
              key={p.id}
              style={{
                boxShadow: "none",
              }}
              className="group relative flex min-w-0 flex-col overflow-hidden rounded-xl border border-[#c6a66b]/25 bg-[#191719] p-5 !shadow-none transition-all duration-300 hover:-translate-y-1 hover:border-[#c6a66b]/55 hover:!shadow-none md:p-6"
            >
              <div className="pointer-events-none absolute right-0 top-0 h-28 w-28 rounded-full bg-[#c6a66b]/[0.06] blur-3xl" />

              <div className="relative mb-5 flex items-start justify-between gap-2">
                <span className="rounded-full border border-[#c6a66b]/30 bg-[#c6a66b]/[0.07] px-2.5 py-1.5 text-[9px] font-medium uppercase tracking-[0.15em] text-[#c6a66b]">
                  {p.is_current
                    ? t("Действует сейчас")
                    : t("Скоро")}
                </span>

                <div className="flex shrink-0 flex-col items-center">
                  <span className="font-serif text-3xl leading-none text-[#e4c98f] md:text-4xl">
                    −{p.discount_percent}%
                  </span>
                  <span className="mt-1.5 text-[8px] uppercase tracking-[0.18em] text-[#8f8588]">
                    {t("Скидка")}
                  </span>
                </div>
              </div>

              <div className="relative mb-4">
                <div className="mb-3 h-px w-8 bg-[#c6a66b]/70" />

                <h3 className="break-words font-serif text-xl leading-snug text-[#f3f0eb] transition-colors duration-300 group-hover:text-[#e4c98f] md:text-2xl">
                  {p.name}
                </h3>
              </div>

              {p.description && (
                <p className="relative mb-5 break-words text-[13px] leading-6 text-[#aaa0a5]">
                  {p.description}
                </p>
              )}

              <div className="relative mt-auto border-t border-[#c6a66b]/20 pt-4">
                <span className="mb-2 block text-[9px] font-medium uppercase tracking-[0.18em] text-[#8f8588]">
                  {t("Распространяется")}
                </span>

                <p className="break-words text-[13px] leading-5 text-[#e5dfe0]">
                  {Array.isArray(p.services) && p.services.length > 0
                    ? p.services.map((n) => t(n)).join(", ")
                    : t("На все услуги")}
                </p>

                <p className="mt-3 text-xs tracking-wide text-[#c6a66b]">
                  {p.is_current
                    ? t("До {date}", {
                        date: formatDayMonth(p.date_to),
                      })
                    : t("Скоро: {period}", {
                        period: period(p.date_from, p.date_to),
                      })}
                </p>

                <button
                  type="button"
                  onClick={onBook}
                  className="allure-booking-cta mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#c6a66b]/45 bg-[#c6a66b]/[0.06] px-4 py-3 text-xs font-medium text-[#e4c98f] transition-all duration-300 hover:border-[#c6a66b] hover:bg-[#c6a66b] hover:text-[#171619]"
                >
                  {t("Записаться")}
                  <ArrowRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

/** Три свежих отзыва с оценкой от 4 */
export function ReviewsPreview() {
  const { data } = useApi(() =>
    reviewsApi.list({ minRating: 4, limit: 3 }),
  )

  if (!data?.results.length) return null

  return (
    <section
      className="relative isolate overflow-hidden bg-[#171619] text-[#f3f0eb]"
      style={{
        backgroundImage:
          "linear-gradient(to bottom, #171619 0%, #171619 100%)",
      }}
    >
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_15%_50%,rgba(198,166,107,0.06),transparent_55%)]" />

      <div className="mx-auto max-w-7xl px-6 py-20 md:px-10 md:py-28 xl:px-12">
        <div className="mb-12 flex flex-col justify-between gap-6 md:mb-14 md:flex-row md:items-end">
          <div>
            <span className="mb-5 flex items-center gap-3 text-[10px] font-medium uppercase tracking-[0.28em] text-[#c6a66b]">
              <span className="h-px w-9 bg-[#c6a66b]" />
              {t("Нам доверяют")}
            </span>

            <h2 className="font-serif text-4xl leading-tight text-[#f3f0eb] md:text-5xl lg:text-6xl">
              {t("Ваши")}
              <br />
              <span className="italic text-[#d99aae]">
                {t("впечатления.")}
              </span>
            </h2>
          </div>

          <NavLink
            to="/reviews"
            className="inline-flex items-center gap-3 self-start text-sm font-medium text-[#e4c98f] transition-all duration-300 hover:gap-5 md:self-auto"
          >
            {t("Все отзывы")}
            <ArrowRight className="size-4" />
          </NavLink>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {data.results.map((r) => (
            <ReviewCard key={r.id} review={r} compact />
          ))}
        </div>
      </div>
    </section>
  )
}