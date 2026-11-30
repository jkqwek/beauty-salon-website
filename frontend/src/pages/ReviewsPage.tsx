import { t } from "@/lib/i18n"
import { useSearchParams } from "react-router"
import { catalogApi, reviewsApi } from "@/api/api"
import { useApi } from "@/api/useApi"
import { plural } from "@/lib/format"
import { ErrorMessage } from "../components/ErrorMessage"
import { ReviewCard } from "../components/ReviewCard"
import { StarRating } from "../components/StarRating"

const chipCls = (active: boolean) =>
  `rounded-full px-5 py-2 text-xs font-medium transition-all duration-300 ${
    active
      ? "bg-[#c6a66b] text-[#171619]"
      : "border border-[#c6a66b]/25 text-[#c9c0c4] hover:border-[#c6a66b]/70 hover:text-[#e4c98f]"
  }`

const pageCls = (active: boolean) =>
  `flex size-10 items-center justify-center rounded-full text-sm transition-all duration-300 ${
    active
      ? "border border-[#c6a66b] bg-[#c6a66b] font-semibold text-[#171619]"
      : "border border-[#c6a66b]/20 bg-[#211f22] text-[#c9c0c4] hover:border-[#c6a66b]/70 hover:text-[#e4c98f]"
  }`

export function ReviewsPage() {
  const [params, setParams] = useSearchParams()

  const master = params.get("master")
    ? Number(params.get("master"))
    : null

  const page = Math.max(1, Number(params.get("page")) || 1)

  const reviews = useApi(
    () => reviewsApi.list({ employee: master, page }),
    [master, page],
  )

  const masters = useApi(() => catalogApi.employees())

  const withReviews = (masters.data ?? []).filter(
    (m) => m.reviews_count,
  )

  const totalPages = reviews.data?.total_pages ?? 0

  const changePage = (nextPage: number) => {
    setParams((current) => {
      const next = new URLSearchParams(current)

      if (nextPage <= 1) {
        next.delete("page")
      } else {
        next.set("page", String(nextPage))
      }

      return next
    })
  }

  const changeMaster = (masterId: number | null) => {
    setParams((current) => {
      const next = new URLSearchParams(current)

      next.delete("page")

      if (masterId === null) {
        next.delete("master")
      } else {
        next.set("master", String(masterId))
      }

      return next
    })
  }

  return (
    <main className="relative isolate flex-1 min-h-screen overflow-hidden bg-[#171619] pb-24 text-[#f3f0eb]">
      {/* Декоративный фон */}
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_80%_15%,rgba(198,166,107,0.07),transparent_45%)]" />

      {/* Заголовок */}
      <section
        className="relative overflow-hidden border-b border-[#c6a66b]/15 px-6 py-20 text-center md:py-28"
        style={{
          backgroundImage:
            "linear-gradient(to bottom, #211f22 0%, #211f22 65%, #1d1b1f 80%, #171619 100%)",
        }}
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(217,154,174,0.07),transparent_55%)]" />

        <div className="relative mx-auto max-w-3xl">
          <span className="mb-6 inline-flex items-center gap-3 text-[10px] font-medium uppercase tracking-[0.28em] text-[#c6a66b]">
            <span className="h-px w-9 bg-[#c6a66b]" />
            {t("Впечатления гостей")}
            <span className="h-px w-9 bg-[#c6a66b]" />
          </span>

          <h1 className="font-serif text-4xl leading-tight text-[#f3f0eb] md:text-5xl lg:text-6xl">
            {t("Ваши слова,")}
            <br />
            <span className="italic text-[#d99aae]">
              {t("наша гордость.")}
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-sm leading-7 text-[#aaa0a5] md:text-base">
            {t(
              "Каждый отзыв помогает нам становиться лучше и вдохновляет создавать ещё больше красоты.",
            )}
          </p>

          {reviews.data && reviews.data.count > 0 && (
            <div className="mt-10 inline-flex flex-col items-center gap-3 rounded-2xl border border-[#c6a66b]/25 bg-[#171619]/50 px-8 py-5 backdrop-blur-sm sm:flex-row sm:gap-5">
              <span className="font-serif text-4xl text-[#e4c98f]">
                {reviews.data.average?.toFixed(1).replace(".", ",")}
              </span>

              <div className="flex flex-col items-center gap-1 sm:items-start">
                <StarRating
                  value={Math.round(reviews.data.average ?? 0)}
                  size="size-5"
                />

                <span className="text-xs text-[#aaa0a5]">
                  {plural(reviews.data.count, [
                    "отзыв",
                    "отзыва",
                    "отзывов",
                  ])}
                </span>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Список отзывов */}
      <section className="mx-auto max-w-4xl px-6 pt-12 md:pt-16">
        {/* Фильтры мастеров */}
        {withReviews.length > 0 && (
          <div
            className="mb-10 flex flex-wrap justify-center gap-2"
            role="group"
            aria-label={t("Фильтр по мастеру")}
          >
            <button
              onClick={() => changeMaster(null)}
              aria-pressed={master === null}
              className={chipCls(master === null)}
            >
              {t("Все мастера")}
            </button>

            {withReviews.map((m) => (
              <button
                key={m.id}
                onClick={() => changeMaster(m.id)}
                aria-pressed={master === m.id}
                className={chipCls(master === m.id)}
              >
                {m.full_name}
                <span className="ml-1.5 opacity-70">
                  {m.reviews_count}
                </span>
              </button>
            ))}
          </div>
        )}

        {/* Загрузка */}
        {reviews.loading && !reviews.data && (
          <div className="space-y-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="animate-pulse rounded-2xl border border-[#c6a66b]/15 bg-[#211f22] p-7"
              >
                <div className="mb-5 flex items-center gap-3">
                  <div className="size-11 rounded-full bg-[#302c30]" />
                  <div>
                    <div className="h-4 w-28 rounded bg-[#302c30]" />
                    <div className="mt-2 h-3 w-40 rounded bg-[#302c30]" />
                  </div>
                </div>

                <div className="h-3 w-full rounded bg-[#302c30]" />
                <div className="mt-3 h-3 w-4/5 rounded bg-[#302c30]" />
              </div>
            ))}
          </div>
        )}

        {/* Ошибка */}
        {reviews.error && (
          <ErrorMessage
            error={reviews.error}
            onRetry={reviews.reload}
          />
        )}

        {/* Пустой список */}
        {reviews.data?.count === 0 && (
          <div className="rounded-2xl border border-[#c6a66b]/20 bg-[#211f22] px-6 py-12 text-center">
            <span className="mb-4 block font-serif text-3xl italic text-[#d99aae]">
              {t("Ваше мнение важно")}
            </span>

            <p className="mx-auto max-w-lg text-sm leading-7 text-[#aaa0a5]">
              {t(
                "Отзывов пока нет. Поделиться впечатлениями можно в личном кабинете после визита.",
              )}
            </p>
          </div>
        )}

        {/* Карточки */}
        <div className="space-y-5">
          {reviews.data?.results.map((r) => (
            <ReviewCard key={r.id} review={r} />
          ))}
        </div>

        {/* Пагинация */}
        {totalPages > 1 && (
          <nav
            className="mt-12 flex flex-wrap items-center justify-center gap-2"
            aria-label={t("Страницы отзывов")}
          >
            <button
              onClick={() => changePage(page - 1)}
              disabled={page <= 1}
              className="mr-2 rounded-full border border-[#c6a66b]/25 bg-[#211f22] px-5 py-2.5 text-xs text-[#c9c0c4] transition-all hover:border-[#c6a66b]/70 hover:text-[#e4c98f] disabled:cursor-not-allowed disabled:opacity-30"
            >
              ← {t("Назад")}
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map(
              (pageNumber) => (
                <button
                  key={pageNumber}
                  onClick={() => changePage(pageNumber)}
                  aria-current={pageNumber === page ? "page" : undefined}
                  aria-label={`${t("Страница")} ${pageNumber}`}
                  className={pageCls(pageNumber === page)}
                >
                  {pageNumber}
                </button>
              ),
            )}

            <button
              onClick={() => changePage(page + 1)}
              disabled={page >= totalPages}
              className="ml-2 rounded-full border border-[#c6a66b]/25 bg-[#211f22] px-5 py-2.5 text-xs text-[#c9c0c4] transition-all hover:border-[#c6a66b]/70 hover:text-[#e4c98f] disabled:cursor-not-allowed disabled:opacity-30"
            >
              {t("Вперёд")} →
            </button>
          </nav>
        )}

        {/* Номер текущей страницы */}
        {totalPages > 1 && (
          <p className="mt-4 text-center text-[11px] tracking-wider text-[#80767d]">
            {t("Страница")} {page} {t("из")} {totalPages}
          </p>
        )}
      </section>
    </main>
  )
}