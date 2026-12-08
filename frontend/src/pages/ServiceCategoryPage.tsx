
import { useMemo, useState } from "react"
import { NavLink, useOutletContext, useParams } from "react-router"
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  Scale,
  Sparkles,
} from "lucide-react"

import {
  catalogApi,
  SERVICE_TAGS,
  type ServiceTag,
} from "@/api/api"

import { useApi } from "@/api/useApi"
import { useCompare } from "@/lib/compare"
import { formatDuration } from "@/lib/format"
import { t } from "@/lib/text"

import interiorImage from "@/imports/image.png"

import { PriceTag } from "@/components/PriceTag"
import { ErrorMessage } from "@/components/ErrorMessage"
import { ImageWithFallback } from "@/components/ImageWithFallback"
import { Breadcrumbs, type Crumb } from "@/components/Breadcrumbs"
import { TagChips } from "@/components/TagChips"
import { ShareButtons } from "@/components/ShareButtons"
import { ColoringCalculator } from "@/components/ColoringCalculator"
import { toast } from "@/components/Toast"

type CategoryInfo = {
  name: string
  slug: string
  eyebrow: string
  description: string
  longDescription: string
  keys: string[]
}

const CATEGORY_PRESETS: CategoryInfo[] = [
  {
    name: "Волосы",
    slug: "hair",
    eyebrow: "Искусство формы и цвета",
    description:
      "Стрижки, укладки и окрашивания для образа, в котором вы чувствуете себя собой.",
    longDescription:
      "От лёгкого обновления длины до выразительного изменения цвета — подбираем решения с учётом структуры волос, ваших пожеланий и привычного образа жизни. Каждая процедура начинается с внимания к деталям и заканчивается рекомендациями по домашнему уходу.",
    keys: ["волос", "парикмах", "стриж", "окраш", "уклад"],
  },
  {
    name: "Ногти",
    slug: "nails",
    eyebrow: "Точность в каждой детали",
    description:
      "Маникюр и педикюр, аккуратный уход и эстетика до кончиков пальцев.",
    longDescription:
      "Продуманный ногтевой сервис — это сочетание бережного ухода, чистой техники и дизайна, который подходит именно вам. Выберите лаконичное покрытие или добавьте индивидуальный акцент.",
    keys: ["ногт", "маник", "педик"],
  },
  {
    name: "Кожа и уход",
    slug: "skin-care",
    eyebrow: "Время для себя",
    description:
      "Уходовые процедуры для свежести, комфорта и естественного сияния кожи.",
    longDescription:
      "Уход за кожей начинается с понимания её потребностей. Мы собрали процедуры, которые помогают поддерживать ощущение свежести и комфорта. Подход и интенсивность ухода можно подобрать вместе со специалистом.",
    keys: ["кож", "лиц", "космет", "чистк", "пилинг", "бров", "ресниц"],
  },
  {
    name: "Массаж",
    slug: "massage",
    eyebrow: "Пауза в ритме дня",
    description:
      "Расслабляющие и уходовые процедуры, чтобы переключиться и восстановить силы.",
    longDescription:
      "Выделите время, чтобы замедлиться и уделить внимание своему самочувствию. В категории собраны массажные и spa-процедуры с разной продолжительностью и направленностью.",
    keys: ["массаж", "спа", "spa", "тело"],
  },
]

function normalizeCategory(value: string) {
  return value.trim().toLowerCase().replace(/ё/g, "е")
}

function getCategorySlug(category: string) {
  const normalized = normalizeCategory(category)

  const preset = CATEGORY_PRESETS.find(
    (item) =>
      item.keys.some((key) => normalized.includes(key)) ||
      normalizeCategory(item.name) === normalized,
  )

  if (preset) return preset.slug

  return normalized
    .replace(/[^a-zа-я0-9]+/gi, "-")
    .replace(/^-|-$/g, "")
}

function getCategoryInfo(category: string): CategoryInfo {
  const normalized = normalizeCategory(category)

  const preset = CATEGORY_PRESETS.find(
    (item) =>
      item.keys.some((key) => normalized.includes(key)) ||
      normalizeCategory(item.name) === normalized,
  )

  if (preset) return preset

  return {
    name: category,
    slug: getCategorySlug(category),
    eyebrow: "Уход и внимание к деталям",
    description: `Профессиональные процедуры категории «${category}» в Allure Beauty Salon.`,
    longDescription: `В этой категории собраны услуги «${category}». Ознакомьтесь с описаниями, стоимостью и продолжительностью процедур, чтобы выбрать подходящий вариант.`,
    keys: [],
  }
}

function getCategoryInfoBySlug(slug: string, categoryName?: string) {
  const preset = CATEGORY_PRESETS.find((item) => item.slug === slug)

  if (preset) return preset

  if (categoryName) return getCategoryInfo(categoryName)

  return null
}

export function ServiceCategoryPage() {
  const { categorySlug = "" } = useParams()

  const { openBooking } = useOutletContext<{
    openBooking: () => void
  }>()

  const { data, loading, error, reload } = useApi(catalogApi.services)

  // Баннеры категорий, загруженные через админ-панель
  const { data: categoryVisuals } = useApi(catalogApi.categoryVisuals)

  const [activeTag, setActiveTag] = useState<ServiceTag | null>(null)

  const compare = useCompare()
  const allServices = data ?? []

  const categoryServices = useMemo(
    () =>
      allServices.filter(
        (service) => getCategorySlug(service.category) === categorySlug,
      ),
    [allServices, categorySlug],
  )

  const categoryName = categoryServices[0]?.category ?? ""
  const info = getCategoryInfoBySlug(categorySlug, categoryName)

  const usedTags = (
    Object.keys(SERVICE_TAGS) as ServiceTag[]
  ).filter((tag) =>
    categoryServices.some((service) => (service.tags ?? []).includes(tag)),
  )

  const filteredServices = categoryServices.filter(
    (service) =>
      !activeTag || (service.tags ?? []).includes(activeTag),
  )

  // Ищем баннер по названию категории из базы данных
  const categoryVisual = categoryVisuals?.find(
    (visual) =>
      normalizeCategory(visual.category) ===
      normalizeCategory(categoryName || info?.name || ""),
  )

  // Если баннер не загружен, используем запасную фотографию
  const heroImage = categoryVisual?.image || interiorImage

  const toggleCompare = (id: number) => {
    if (!compare.toggle(id)) {
      toast(
        t("Сравнить можно не больше 4 услуг. Уберите одну из сравнения."),
      )
    }
  }

  const crumbs: Crumb[] = [
    { label: t("Главная"), to: "/" },
    { label: t("Услуги"), to: "/services" },
    ...(info ? [{ label: t(info.name) }] : []),
  ]

  if (!loading && !error && !info) {
    return (
      <main className="allure-services-page flex-1 px-6 py-24">
        <div className="mx-auto max-w-2xl text-center">
          <Sparkles className="mx-auto mb-5 size-8 text-[#d9bb82]" />

          <h1 className="font-serif text-4xl text-[#f3f0eb]">
            {t("Категория не найдена")}
          </h1>

          <p className="mt-4 text-[#aaa0a5]">
            {t(
              "Возможно, категория была изменена или пока не содержит услуг.",
            )}
          </p>

          <NavLink
            to="/services"
            className="allure-category-back mt-8 inline-flex items-center gap-2"
          >
            <ArrowLeft className="size-4" />
            {t("Ко всем категориям")}
          </NavLink>
        </div>
      </main>
    )
  }

  return (
    <main className="allure-category-page flex-1 pb-24">
      {/* Верхний экран категории */}
      <section className="allure-category-hero relative isolate min-h-[440px] overflow-hidden md:min-h-[560px]">
        {info && (
          <ImageWithFallback
            src={heroImage}
            alt={info.name}
            className="absolute inset-0 -z-20 h-full w-full object-cover"
          />
        )}

        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#100d0d]/95 via-[#100d0d]/75 to-[#100d0d]/20" />

        <div className="mx-auto flex min-h-[440px] max-w-7xl flex-col justify-end px-6 pb-12 pt-10 md:min-h-[560px] md:pb-16">
          <Breadcrumbs items={crumbs} />

          {info && (
            <div className="mt-16 max-w-2xl md:mt-24">
              <span className="allure-eyebrow mb-5 block">
                {t(info.eyebrow)}
              </span>

              <h1 className="font-serif text-5xl leading-[1.05] text-[#f3f0eb] md:text-7xl">
                {t(info.name)}
              </h1>

              <p className="mt-6 max-w-xl text-base leading-7 text-[#e2dadd] md:text-lg">
                {t(info.description)}
              </p>

              <a
                href="#category-services"
                className="allure-category-cta mt-8 inline-flex items-center gap-3 rounded-full px-7 py-3.5 text-sm font-semibold transition-all"
              >
                {t("Смотреть услуги")}
                <ArrowRight className="size-4" />
              </a>
            </div>
          )}
        </div>
      </section>

      {/* Описание категории */}
      {info && (
        <section className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-6 py-16 md:grid-cols-[0.85fr_1.15fr] md:gap-20 md:py-24">
          <div className="relative">
            <span className="allure-eyebrow mb-5 block">
              {t("Философия Allure")}
            </span>

            <h2 className="max-w-lg font-serif text-3xl leading-[1.2] text-[#f3f0eb] md:text-5xl">
              {t("Красота начинается с внимания к себе")}
            </h2>

            <div className="mt-7 h-px w-20 bg-[#c6a66b]/70" />
          </div>

          <div className="flex flex-col justify-center">
            <p className="text-base leading-8 text-[#c9c0c4] md:text-lg">
              {t(info.longDescription)}
            </p>

            <div className="mt-8 flex items-center gap-3 text-xs uppercase tracking-[0.16em] text-[#d9bb82]">
              {t("Профессиональный уход · Индивидуальный подход")}
            </div>
          </div>
        </section>
      )}

      {/* Список услуг */}
      <section
        id="category-services"
        className="mx-auto max-w-6xl scroll-mt-28 px-6 pt-8"
      >
        <div className="mb-10 flex flex-col gap-5 border-b border-[#c6a66b]/20 pb-8 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="allure-eyebrow mb-4 block">
              {t("Меню процедур")}
            </span>

            <h2 className="font-serif text-4xl text-[#f3f0eb] md:text-5xl">
              {t("Услуги и стоимость")}
            </h2>
          </div>

          <p className="max-w-sm text-sm leading-7 text-[#aaa0a5]">
            {t(
              "Выберите процедуру, чтобы ознакомиться с её стоимостью и продолжительностью.",
            )}
          </p>
        </div>

        {/* Фильтр по тегам */}
        {usedTags.length > 0 && (
          <div className="mb-10">
            <div className="mb-4 text-xs uppercase tracking-[0.18em] text-[#9f9298]">
              {t("Подобрать процедуру")}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setActiveTag(null)}
                aria-pressed={activeTag === null}
                className={`rounded-full border px-5 py-2.5 text-sm transition-all duration-300 ${
                  !activeTag
                    ? "border-[#c6a66b] bg-[#c6a66b] text-[#171719]"
                    : "border-[#66564b]/70 bg-[#211f22] text-[#c9c0c4] hover:border-[#c6a66b] hover:text-[#e4c98f]"
                }`}
              >
                {t("Все")}
              </button>

              {usedTags.map((tag) => (
                <button
                  key={tag}
                  onClick={() =>
                    setActiveTag(activeTag === tag ? null : tag)
                  }
                  aria-pressed={activeTag === tag}
                  className={`rounded-full border px-5 py-2.5 text-sm transition-all duration-300 ${
                    activeTag === tag
                      ? "border-[#c6a66b] bg-[#c6a66b] text-[#171719]"
                      : "border-[#66564b]/70 bg-[#211f22] text-[#c9c0c4] hover:border-[#c6a66b] hover:text-[#e4c98f]"
                  }`}
                >
                  {t(SERVICE_TAGS[tag])}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Состояния загрузки и ошибок */}
        {loading && (
          <p className="py-16 text-center text-[#aaa0a5]">
            {t("Загрузка…")}
          </p>
        )}

        {error && <ErrorMessage error={error} onRetry={reload} />}

        {!loading && !error && filteredServices.length === 0 && (
          <div className="rounded-2xl border border-[#c6a66b]/15 bg-[#211f22]/60 px-6 py-14 text-center">
            <Sparkles className="mx-auto mb-4 size-7 text-[#c6a66b]" />
            <p className="text-[#aaa0a5]">
              {t("В этой категории пока нет услуг.")}
            </p>
          </div>
        )}

        {/* Карточки услуг */}
        <div className="flex flex-col gap-4">
          {filteredServices.map((service) => (
            <article
              key={service.id}
              id={`service-${service.id}`}
              className="group relative grid overflow-hidden rounded-xl border border-[#c6a66b]/20 bg-[#211f22] transition-all duration-300 hover:border-[#c6a66b]/45 md:grid-cols-[180px_1fr]"
            >
              <div className="relative h-40 overflow-hidden md:h-full md:min-h-[190px]">
                <ImageWithFallback
                  src={service.image || heroImage}
                  alt={service.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-[#100d0d]/30 to-transparent" />
              </div>

              <div className="flex min-w-0 flex-col p-5 md:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <span className="mb-2 block text-[9px] uppercase tracking-[0.18em] text-[#b99a69]">
                      {t("Процедура Allure")}
                    </span>

                    <h3 className="font-serif text-xl leading-tight text-[#f3f0eb] md:text-2xl">
                      {t(service.name)}
                    </h3>
                  </div>

                  <div className="shrink-0 pt-1">
                    <PriceTag
                      base={service.price}
                      price={service.price_today}
                      discount={service.discount_percent}
                      className="text-lg font-medium text-[#e4c98f]"
                    />
                  </div>
                </div>

                {(service.tags ?? []).length > 0 && (
                  <div className="mt-3">
                    <TagChips
                      tags={service.tags ?? []}
                      active={activeTag}
                      onPick={setActiveTag}
                    />
                  </div>
                )}

                {service.description && (
                  <p className="mt-3 max-w-2xl text-xs leading-6 text-[#aaa0a5]">
                    {t(service.description)}
                  </p>
                )}

                <div className="mt-auto flex flex-col gap-4 border-t border-[#c6a66b]/15 pt-4 sm:mt-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-2.5 text-xs text-[#c9c0c4]">
                    <Clock className="size-3.5 text-[#c6a66b]" />
                    <span>{formatDuration(service.duration_minutes)}</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => toggleCompare(service.id)}
                      aria-pressed={compare.has(service.id)}
                      className={`inline-flex items-center justify-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition-all duration-300 ${
                        compare.has(service.id)
                          ? "border-[#c6a66b] bg-[#c6a66b]/10 text-[#e4c98f]"
                          : "border-[#66564b]/70 text-[#c9c0c4] hover:border-[#c6a66b] hover:text-[#e4c98f]"
                      }`}
                    >
                      {compare.has(service.id) ? (
                        <Check className="size-3.5" />
                      ) : (
                        <Scale className="size-3.5" />
                      )}

                      {compare.has(service.id)
                        ? t("В сравнении")
                        : t("Сравнить")}
                    </button>

                    <button
                      onClick={openBooking}
                      className="allure-booking-cta inline-flex items-center justify-center gap-2 rounded-full bg-[#c6a66b] px-5 py-2 text-xs font-semibold text-[#171719] transition-all duration-300 hover:bg-[#d8bd8c] hover:shadow-[0_5px_20px_rgba(198,166,107,0.18)]"
                    >
                      {t("Записаться")}
                      <ArrowRight className="size-3.5" />
                    </button>
                  </div>
                </div>

                <div className="mt-3">
                  <ShareButtons
                    url={`${window.location.origin}/services/${categorySlug}#service-${service.id}`}
                    title={service.name}
                  />
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Калькулятор окрашивания только в категории волос */}
        {categorySlug === "hair" && (
          <div className="mt-16">
            <ColoringCalculator onBook={openBooking} />
          </div>
        )}

        {/* Возврат к категориям */}
        <div className="mt-16 border-t border-[#c6a66b]/15 pt-10 text-center">
          <NavLink
            to="/services"
            className="allure-category-back inline-flex items-center gap-2 rounded-full border border-[#c6a66b]/30 px-6 py-3 text-sm text-[#d9bb82] transition-all duration-300 hover:border-[#c6a66b] hover:bg-[#c6a66b]/5"
          >
            <ArrowLeft className="size-4" />
            {t("Все категории услуг")}
          </NavLink>
        </div>
      </section>
    </main>
  )
}
