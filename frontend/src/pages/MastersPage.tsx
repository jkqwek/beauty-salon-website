import { useState } from "react"
import { t } from "@/lib/text"
import { NavLink, useOutletContext } from "react-router"
import { catalogApi } from "@/api/api"
import { useApi } from "@/api/useApi"
import { useHighlight } from "@/lib/highlight"
import { masterPhoto } from "@/lib/photos"
import { ErrorMessage } from "../components/ErrorMessage"
import { ImageWithFallback } from "../components/ImageWithFallback"
import { ShareButtons } from "../components/ShareButtons"
import { Star, UserCircle2, ArrowRight } from "lucide-react"

function MasterCardSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="aspect-[3/4] rounded-[1.15rem] bg-[#302c30]" />

      <div className="pt-5">
        <div className="mb-3 h-px w-8 bg-[#302c30]" />
        <div className="h-6 w-3/4 rounded bg-[#302c30]" />
        <div className="mt-3 h-3 w-1/2 rounded bg-[#302c30]" />
      </div>
    </div>
  )
}

export function MastersPage() {
  const { openBooking } = useOutletContext<{
    openBooking: () => void
  }>()

  const { data, loading, error, reload } = useApi(() =>
    catalogApi.employees(),
  )

  const MASTERS = (data ?? []).map((e) => ({
    id: e.id,
    name: t(e.full_name),
    role: t(e.specialization),
    image: masterPhoto(e) ?? undefined,
    rating: e.rating ? Number(e.rating) : undefined,
    reviews: e.reviews_count ?? 0,
    quote: undefined as string | undefined,
  }))

  const { active } = useHighlight("master", (id) =>
    MASTERS.some((m) => m.id === id),
  )

  const [specialty, setSpecialty] = useState<string | null>(null)

  const getSpecialties = (role: string) =>
    role
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)

  const specialtyOptions = new Map<string, string>()

  for (const master of MASTERS) {
    for (const item of getSpecialties(master.role)) {
      if (!specialtyOptions.has(item.toLowerCase())) {
        specialtyOptions.set(item.toLowerCase(), item)
      }
    }
  }

  const filteredMasters = specialty
    ? MASTERS.filter((master) =>
        getSpecialties(master.role).some(
          (item) => item.toLowerCase() === specialty,
        ),
      )
    : MASTERS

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
            {t("Команда Allure")}
            <span className="h-px w-9 bg-[#c6a66b]" />
          </span>

          <h1 className="font-serif text-4xl leading-tight text-[#f3f0eb] md:text-5xl lg:text-6xl">
            {t("Люди,")}
            <br />
            <span className="italic text-[#d99aae]">
              {t("создающие красоту.")}
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-sm leading-7 text-[#aaa0a5] md:text-base">
            {t(
              "Команда профессионалов, для которых внимание к деталям и индивидуальный подход — основа каждой работы.",
            )}
          </p>
        </div>
      </section>

      {/* Карточки мастеров */}
      <section className="mx-auto max-w-7xl px-6 pt-14 md:px-10 md:pt-20 xl:px-12">
        {/* Фильтры */}
        {!loading && specialtyOptions.size > 0 && (
          <div
            className="mb-10 flex flex-wrap justify-center gap-2"
            role="group"
            aria-label={t("Специализация мастера")}
          >
            <button
              onClick={() => setSpecialty(null)}
              aria-pressed={specialty === null}
              className={`rounded-full px-5 py-2 text-xs font-medium transition-all duration-300 ${
                specialty === null
                  ? "bg-[#c6a66b] text-[#171619]"
                  : "border border-[#c6a66b]/25 text-[#c9c0c4] hover:border-[#c6a66b]/70 hover:text-[#e4c98f]"
              }`}
            >
              {t("Все")}
            </button>

            {[...specialtyOptions].map(([key, label]) => (
              <button
                key={key}
                onClick={() => setSpecialty(key)}
                aria-pressed={specialty === key}
                className={`rounded-full px-5 py-2 text-xs font-medium transition-all duration-300 ${
                  specialty === key
                    ? "bg-[#c6a66b] text-[#171619]"
                    : "border border-[#c6a66b]/25 text-[#c9c0c4] hover:border-[#c6a66b]/70 hover:text-[#e4c98f]"
                }`}
              >
                {t(label)}
              </button>
            ))}
          </div>
        )}

        {error && <ErrorMessage error={error} onRetry={reload} />}

        {loading ? (
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:gap-7 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <MasterCardSkeleton key={i} />
            ))}
          </div>
        ) : MASTERS.length === 0 ? (
          <p className="py-12 text-center text-[#aaa0a5]">
            {t("Информация о мастерах скоро появится.")}
          </p>
        ) : filteredMasters.length === 0 ? (
          <p className="py-12 text-center text-[#aaa0a5]">
            {t("Мастеров этой специализации пока нет.")}
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:gap-7 lg:grid-cols-4">
            {filteredMasters.map((master) => (
              <div
                key={master.id}
                id={`master-${master.id}`}
                className={`group min-w-0 ${
                  active === master.id
                    ? "rounded-[1.15rem] ring-2 ring-[#c6a66b] ring-offset-4 ring-offset-[#171619]"
                    : ""
                }`}
              >
                {/* Фотография */}
                <div className="relative aspect-[3/4] overflow-hidden rounded-[1.15rem] bg-[#302c30]">
                  {master.image ? (
                    <ImageWithFallback
                      src={master.image}
                      alt={master.name}
                      className="size-full object-cover grayscale-[35%] transition-all duration-700 group-hover:scale-[1.04] group-hover:grayscale-0 pointer-coarse:grayscale-0"
                    />
                  ) : (
                    <div className="flex size-full items-center justify-center text-[#c6a66b]/50">
                      <UserCircle2 className="size-24 stroke-[0.8]" />
                    </div>
                  )}

                  {/* Градиент */}
                  <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#100d0d]/65 to-transparent opacity-80" />

                  {/* Рейтинг */}
                  {master.rating && (
                    <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full border border-[#c6a66b]/40 bg-[#171619]/85 px-3 py-1.5 text-sm font-medium text-[#e4c98f] backdrop-blur-sm">
                      <Star className="size-3.5 fill-[#c6a66b] text-[#c6a66b]" />
                      {master.rating}
                    </div>
                  )}
                </div>

                {/* Информация */}
                <div className="pt-5">
                  <span className="mb-3 block h-px w-8 bg-[#c6a66b] transition-all duration-500 group-hover:w-14" />

                  <h3 className="font-serif text-xl leading-tight text-[#f3f0eb] transition-colors duration-300 group-hover:text-[#e4c98f]">
                    {master.name}
                  </h3>

                  {master.role && (
                    <p className="mt-2 text-xs tracking-wide text-[#aaa0a5]">
                      {master.role}
                    </p>
                  )}

                  {master.reviews > 0 && (
                    <NavLink
                      to={`/reviews?master=${master.id}`}
                      className="mt-3 inline-flex text-xs text-[#c6a66b] transition-colors hover:text-[#e4c98f] hover:underline"
                    >
                      {t("Отзывы")} ({master.reviews})
                    </NavLink>
                  )}

                  {/* Поделиться */}
                  <div className="mt-4">
                    <ShareButtons
                      url={`${window.location.origin}/masters`}
                      title={master.name}
                    />
                  </div>

                  {/* Запись */}
                  <button
                    type="button"
                    onClick={openBooking}
                    className="allure-booking-cta mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#c6a66b]/60 px-4 py-3 text-xs font-medium text-[#e4c98f] transition-all duration-300 hover:border-[#c6a66b] hover:bg-[#c6a66b] hover:text-[#171619]"
                  >
                    {t("Записаться")}
                    <ArrowRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
