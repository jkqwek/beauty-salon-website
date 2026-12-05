import { useEffect, useState, type KeyboardEvent } from "react"
import { useNavigate } from "react-router"
import {
  Scissors,
  Search,
  X,
  Sparkles,
  ArrowUpRight,
  UserRound,
  CornerDownLeft,
} from "lucide-react"
import { catalogApi, SERVICE_TAGS } from "@/api/api"
import { useApi } from "@/api/useApi"
import { formatPrice } from "@/lib/format"
import { t } from "@/lib/i18n"
import { masterPhoto } from "@/lib/photos"
import { Avatar } from "./Avatar"
import { ErrorMessage } from "./ErrorMessage"

const norm = (s: string | null | undefined) =>
  (s ?? "").toLowerCase().replace(/ё/g, "е")

const POPULAR_SEARCHES = [
  "Маникюр",
  "Стрижка",
  "Окрашивание",
  "Массаж",
]

interface Result {
  key: string
  to: string
  title: string
  subtitle: string
  image: string | null
  isMaster: boolean
}

export function SiteSearch({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate()
  const services = useApi(catalogApi.services)
  const masters = useApi(() => catalogApi.employees())

  const [query, setQuery] = useState("")
  const q = norm(query.trim())

  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }

    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onClose])

  const has = (...fields: (string | null | undefined)[]) =>
    fields.some(
      (f) =>
        norm(f).includes(q) ||
        norm(t(f ?? "")).includes(q),
    )

  const foundServices: Result[] = q
    ? (services.data ?? [])
        .filter((s) =>
          has(
            s.name,
            s.description,
            s.category,
            ...s.tags.map((tag) => SERVICE_TAGS[tag]),
          ),
        )
        .map((s) => ({
          key: `s${s.id}`,
          to: `/services?service=${s.id}`,
          title: t(s.name),
          subtitle: [
            s.category && t(s.category),
            formatPrice(s.price_today),
          ]
            .filter(Boolean)
            .join(" · "),
          image: s.image,
          isMaster: false,
        }))
    : []

  const foundMasters: Result[] = q
    ? (masters.data ?? [])
        .filter((m) => has(m.full_name, m.specialization))
        .map((m) => ({
          key: `m${m.id}`,
          to: `/masters?master=${m.id}`,
          title: t(m.full_name),
          subtitle: t(m.specialization),
          image: masterPhoto(m),
          isMaster: true,
        }))
    : []

  const first = foundServices[0] ?? foundMasters[0]
  const loading = services.loading || masters.loading
  const error = services.error ?? masters.error
  const totalResults = foundServices.length + foundMasters.length

  const go = (to: string) => {
    onClose()
    navigate(to)
  }

  const onEnter = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && first) {
      go(first.to)
    }
  }

  const group = (title: string, items: Result[], isMaster: boolean) =>
    items.length > 0 && (
      <section className="mb-5 last:mb-0">
        <div className="mb-2 flex items-center justify-between px-3">
          <h3 className="text-[10px] font-medium uppercase tracking-[0.25em] text-[#c6a66b]">
            {title}
          </h3>
          <span className="text-[10px] text-[#756d69]">
            {items.length}
          </span>
        </div>

        <div className="space-y-1">
          {items.map((r) => (
            <button
              key={r.key}
              type="button"
              onClick={() => go(r.to)}
              className={`group flex w-full items-center gap-4 rounded-xl border p-3 text-left transition-all duration-300 ${
                r === first
                  ? "border-[#c6a66b]/25 bg-[#c6a66b]/[0.07]"
                  : "border-transparent hover:border-[#c6a66b]/15 hover:bg-[#c6a66b]/[0.04]"
              }`}
            >
              {r.isMaster ? (
                <Avatar
                  src={r.image}
                  name={r.title}
                  className="size-12 shrink-0 text-sm"
                />
              ) : r.image ? (
                <img
                  src={r.image}
                  alt=""
                  className="size-12 shrink-0 rounded-lg border border-[#c6a66b]/15 object-cover"
                />
              ) : (
                <span className="flex size-12 shrink-0 items-center justify-center rounded-lg border border-[#c6a66b]/15 bg-[#211f22] text-[#c6a66b]">
                  {isMaster ? (
                    <UserRound className="size-5" />
                  ) : (
                    <Scissors className="size-5" />
                  )}
                </span>
              )}

              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-[#f3f0eb] transition-colors group-hover:text-[#d9bd83]">
                  {r.title}
                </span>
                <span className="mt-1 block truncate text-xs text-[#938b88]">
                  {r.subtitle}
                </span>
              </span>

              <ArrowUpRight className="size-4 shrink-0 text-[#756d69] transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#c6a66b]" />
            </button>
          ))}
        </div>
      </section>
    )

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/75 px-3 py-6 backdrop-blur-md sm:px-6 sm:py-16"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t("Поиск по сайту")}
        onClick={(e) => e.stopPropagation()}
        className="relative my-auto w-full max-w-2xl overflow-hidden rounded-2xl border border-[#c6a66b]/25 bg-[#171619] !shadow-none"
      >
        {/* Декоративный фон */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(198,166,107,0.10),transparent_55%)]" />

        <div className="relative">
          {/* Верхняя часть */}
          <div className="flex items-center justify-between border-b border-[#c6a66b]/15 px-5 py-4 sm:px-7">
            <div className="flex items-center gap-3">
              <img
                src="/logo.png"
                alt="Allure"
                className="size-9 object-contain"
              />
              <div>
                <p className="font-serif text-lg text-[#f3f0eb]">
                  Allure
                </p>
                <p className="text-[8px] uppercase tracking-[0.25em] text-[#c6a66b]">
                  Beauty Salon
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={t("Закрыть поиск")}
              className="flex size-9 items-center justify-center rounded-full border border-[#c6a66b]/15 text-[#aaa3a0] transition-all duration-300 hover:border-[#d99aae]/40 hover:bg-[#d99aae]/10 hover:text-[#d99aae]"
            >
              <X className="size-4" />
            </button>
          </div>

          {/* Заголовок и поле */}
          <div className="px-5 pb-6 pt-7 sm:px-8 sm:pb-8 sm:pt-9">
            <p className="mb-3 text-center text-[10px] font-medium uppercase tracking-[0.3em] text-[#c6a66b]">
              Найдите то, что ищете
            </p>

            <h2 className="mb-7 text-center font-serif text-3xl font-normal text-[#f3f0eb] sm:text-4xl">
              Что будем искать?
            </h2>

            <div className="group flex items-center gap-3 rounded-xl border border-[#c6a66b]/30 bg-[#100d0d] px-4 transition-all duration-300 focus-within:border-[#c6a66b]/75 focus-within:ring-1 focus-within:ring-[#c6a66b]/20 sm:px-5">
              <Search className="size-5 shrink-0 text-[#c6a66b]" />

              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onEnter}
                placeholder={t("Услуга, тег или мастер")}
                aria-label={t("Услуга, тег или мастер")}
                className="min-w-0 flex-1 bg-transparent py-4 text-sm text-[#f3f0eb] outline-none placeholder:text-[#756d69] sm:text-base"
              />

              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label={t("Очистить поиск")}
                  className="flex size-7 shrink-0 items-center justify-center rounded-full text-[#817976] transition-colors hover:bg-white/5 hover:text-[#f3f0eb]"
                >
                  <X className="size-4" />
                </button>
              )}
            </div>
          </div>

          {/* Результаты */}
          <div className="relative max-h-[55vh] min-h-24 overflow-y-auto border-t border-[#c6a66b]/10 px-4 py-5 sm:px-6">
            {error && (
              <ErrorMessage
                error={error}
                onRetry={() => {
                  services.reload()
                  masters.reload()
                }}
              />
            )}

            {!q && (
              <div>
                <div className="mb-4 flex items-center gap-2 px-2">
                  <p className="text-[10px] font-medium uppercase tracking-[0.25em] text-[#c6a66b]">
                    Популярные запросы
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 px-1">
                  {POPULAR_SEARCHES.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setQuery(item)}
                      className="rounded-full border border-[#c6a66b]/20 bg-[#211f22] px-4 py-2 text-xs text-[#c5bfbb] transition-all duration-300 hover:border-[#c6a66b]/60 hover:bg-[#c6a66b]/[0.08] hover:text-[#e4c98f]"
                    >
                      {t(item)}
                    </button>
                  ))}
                </div>

                <p className="mt-7 px-2 text-center text-xs leading-6 text-[#817976]">
                  {t("Начните вводить название услуги, категорию или имя мастера.")}
                </p>
              </div>
            )}

            {q && loading && (
              <div className="flex flex-col items-center justify-center py-9">
                <div className="mb-4 size-7 animate-spin rounded-full border-2 border-[#c6a66b]/20 border-t-[#c6a66b]" />
                <p className="text-sm text-[#938b88]">
                  {t("Загрузка…")}
                </p>
              </div>
            )}

            {q && !loading && !error && totalResults === 0 && (
              <div className="flex flex-col items-center py-9 text-center">
                <div className="mb-4 flex size-14 items-center justify-center rounded-full border border-[#c6a66b]/20 bg-[#211f22]">
                  <Search className="size-5 text-[#c6a66b]" />
                </div>

                <h3 className="mb-2 font-serif text-xl text-[#f3f0eb]">
                  {t("Ничего не найдено")}
                </h3>

                <p className="max-w-sm text-sm leading-6 text-[#938b88]">
                  {t("Попробуйте изменить запрос или ввести другое название.")}
                </p>
              </div>
            )}

            {q && !loading && totalResults > 0 && (
              <>
                <p className="mb-4 px-3 text-xs text-[#817976]">
                  {t("Найдено")}: {totalResults}
                </p>

                {group(t("Услуги"), foundServices, false)}
                {group(t("Мастера"), foundMasters, true)}
              </>
            )}
          </div>

          {/* Нижняя подсказка */}
          <div className="relative flex flex-wrap items-center justify-between gap-3 border-t border-[#c6a66b]/15 bg-[#100d0d]/50 px-5 py-3.5 sm:px-7">
            <p className="text-[10px] text-[#817976]">
              Allure Beauty Salon
            </p>

            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5 text-[10px] text-[#817976]">
                <span className="flex size-5 items-center justify-center rounded border border-[#c6a66b]/20 text-[#c6a66b]">
                  <CornerDownLeft className="size-3" />
                </span>
                {t("Перейти")}
              </span>

              <span className="flex items-center gap-1.5 text-[10px] text-[#817976]">
                <span className="rounded border border-[#c6a66b]/20 px-1.5 py-1 text-[9px] text-[#c6a66b]">
                  ESC
                </span>
                {t("Закрыть")}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}