import { useEffect, useMemo, useState } from "react"
import { NavLink } from "react-router"
import { ArrowUpRight, Download, Sparkles } from "lucide-react"

import { catalogApi, type Service } from "@/api/api"
import { useApi } from "@/api/useApi"
import { t } from "@/lib/text"

import hairImage from "@/imports/Rostova.png"
import nailsImage from "@/imports/kravchova.png"
import skinImage from "@/imports/lin.png"
import massageImage from "@/imports/tarasov.png"
import interiorImage from "@/imports/image.png"

import { Breadcrumbs } from "@/components/Breadcrumbs"
import { ErrorMessage } from "@/components/ErrorMessage"
import { ImageWithFallback } from "@/components/ImageWithFallback"
import { SuggestServiceForm } from "@/components/SuggestServiceForm"

type CategoryInfo = {
  name: string
  slug: string
  description: string
  image: string
}

type CategoryVisual = {
  id: number
  category: string
  image: string | null
}

type SiteVisualSettings = {
  id: number
  banner_image: string | null
}

const CATEGORY_PRESETS: Array<CategoryInfo & { keys: string[] }> = [
  {
    name: "Волосы",
    slug: "hair",
    description:
      "Стрижки, укладки и окрашивания для образа, в котором вы чувствуете себя собой.",
    image: hairImage,
    keys: ["волос", "парикмах", "стриж", "окраш", "уклад"],
  },
  {
    name: "Ногти",
    slug: "nails",
    description:
      "Маникюр и педикюр, аккуратный уход и эстетика до кончиков пальцев.",
    image: nailsImage,
    keys: ["ногт", "маник", "педик"],
  },
  {
    name: "Кожа и уход",
    slug: "skin-care",
    description:
      "Уходовые процедуры для свежести, комфорта и естественного сияния кожи.",
    image: skinImage,
    keys: ["кож", "лиц", "космет", "чистк", "пилинг", "бров", "ресниц"],
  },
  {
    name: "Массаж",
    slug: "massage",
    description:
      "Расслабляющие и уходовые процедуры, чтобы переключиться и восстановить силы.",
    image: massageImage,
    keys: ["массаж", "спа", "spa", "тело"],
  },
]

function normalizeCategory(value: string) {
  return value.trim().toLowerCase().replace(/ё/g, "е")
}

function getCategoryInfo(category: string): CategoryInfo {
  const normalized = normalizeCategory(category)

  const preset = CATEGORY_PRESETS.find(
    (item) =>
      item.keys.some((key) => normalized.includes(key)) ||
      normalizeCategory(item.name) === normalized,
  )

  if (preset) return preset

  const slug = normalized
    .replace(/[^a-zа-я0-9]+/gi, "-")
    .replace(/^-|-$/g, "")

  return {
    name: category.trim(),
    slug: slug || "other",
    description: `Профессиональные процедуры категории «${category}» в Allure Beauty Salon.`,
    image: interiorImage,
  }
}

export function ServicesPage() {
  const { data, loading, error, reload } = useApi(catalogApi.services)

  const services = data ?? []

  const [categoryVisuals, setCategoryVisuals] = useState<CategoryVisual[]>([])
  const [siteVisuals, setSiteVisuals] = useState<SiteVisualSettings | null>(null)

  useEffect(() => {
    let alive = true

    fetch("/api/category-visuals/")
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((payload) => {
        const items = Array.isArray(payload)
          ? payload
          : payload?.results ?? []

        if (alive) {
          setCategoryVisuals(items)
        }
      })
      .catch((err) =>
        console.error(
          "Не удалось загрузить фотографии категорий:",
          err,
        ),
      )

    fetch("/api/site-visuals/")
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((payload) => {
        const item = Array.isArray(payload)
          ? payload[0]
          : payload?.results?.[0] ?? payload

        if (alive) {
          setSiteVisuals(item || null)
        }
      })
      .catch((err) =>
        console.error(
          "Не удалось загрузить настройки изображений:",
          err,
        ),
      )

    return () => {
      alive = false
    }
  }, [])

  const categories = useMemo(() => {
    const categoryMap = new Map<
      string,
      {
        info: CategoryInfo
        services: Service[]
      }
    >()

    services.forEach((service) => {
      const rawCategory = service.category?.trim()

      if (!rawCategory) return

      const info = getCategoryInfo(rawCategory)
      const existing = categoryMap.get(info.slug)

      if (existing) {
        existing.services.push(service)
      } else {
        categoryMap.set(info.slug, {
          info,
          services: [service],
        })
      }
    })

    return Array.from(categoryMap.values()).map(
      ({ info, services: categoryServices }) => {
        const originalCategory =
          categoryServices[0]?.category || info.name

        const uploadedCategoryImage = categoryVisuals.find(
          (visual) =>
            normalizeCategory(visual.category) ===
            normalizeCategory(originalCategory),
        )?.image

        return {
          ...info,
          count: categoryServices.length,
          image:
            uploadedCategoryImage ||
            categoryServices.find((service) => service.image)?.image ||
            info.image,
        }
      },
    )
  }, [services, categoryVisuals])

  return (
    <main className="allure-services-page flex-1 min-h-screen bg-[#171619] pb-24 text-[#f3f0eb]">
      {/* Intro */}
      <section className="relative isolate overflow-hidden border-b border-white/[0.06]">
        {siteVisuals?.banner_image && (
          <>
            <div className="absolute inset-0 -z-10">
              <ImageWithFallback
                src={siteVisuals.banner_image}
                alt={t("Баннер Allure Beauty Salon")}
                className="size-full object-cover"
              />
            </div>

            <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-[#100d0d]/85 via-[#100d0d]/75 to-[#171619]" />
          </>
        )}

        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -top-48 left-1/2 h-[440px] w-[700px] -translate-x-1/2 rounded-full bg-[#c6a66b]/[0.07] blur-[130px]" />
          <div className="absolute -right-32 top-20 h-72 w-72 rounded-full bg-[#d99aae]/[0.035] blur-[110px]" />
        </div>

        <div className="relative mx-auto max-w-7xl px-6 pb-16 pt-9 md:pb-24 md:pt-12">
          <Breadcrumbs
            items={[
              { label: t("Главная"), to: "/" },
              { label: t("Услуги") },
            ]}
          />

          <div className="mx-auto mt-12 max-w-3xl text-center md:mt-16">
            <div className="mb-6 flex items-center justify-center gap-3">
              <span className="h-px w-9 bg-[#c6a66b]/60" />
              <span className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#c6a66b] md:text-xs">
                {t("Allure Beauty Salon")}
              </span>
              <span className="h-px w-9 bg-[#c6a66b]/60" />
            </div>

            <h1 className="font-serif text-4xl leading-[1.12] tracking-tight text-[#f3f0eb] md:text-6xl">
              {t("Пространство вашей красоты")}
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-sm leading-7 text-[#bdb4b8] md:text-base">
              {t(
                "Откройте для себя процедуры, созданные с вниманием к деталям. Выберите направление, чтобы познакомиться с услугами, стоимостью и продолжительностью каждой процедуры.",
              )}
            </p>

            <a
              href="/price-list.pdf"
              download="Allure-price-list.pdf"
              className="group mt-9 inline-flex items-center gap-2.5 rounded-full border border-[#dfc58f] bg-[#c6a66b] px-7 py-3.5 text-sm font-semibold text-[#17130e] shadow-[0_5px_24px_rgba(198,166,107,0.12)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#d8bd8c] hover:shadow-[0_8px_30px_rgba(198,166,107,0.2)]"
            >
              <Download className="size-4 transition-transform duration-300 group-hover:translate-y-0.5" />
              {t("Скачать прайс-лист")}
            </a>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section id="categories" className="scroll-mt-24 mx-auto max-w-7xl px-6 pt-14 md:pt-20">
        <div className="mb-8 flex flex-col gap-4 md:mb-10 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="mb-3 flex items-center gap-3">
              <span className="h-px w-7 bg-[#c6a66b]" />
              <span className="text-[10px] font-medium uppercase tracking-[0.25em] text-[#c6a66b]">
                {t("Выберите направление")}
              </span>
            </div>

            <h2 className="font-serif text-3xl leading-tight text-[#f3f0eb] md:text-4xl">
              {t("Категории услуг")}
            </h2>
          </div>

          <p className="max-w-md text-sm leading-6 text-[#a9a0a5] md:text-right">
            {t(
              "Откройте интересующую категорию, чтобы посмотреть полный список процедур, их стоимость и продолжительность.",
            )}
          </p>
        </div>

        {/* Loading */}
        {loading && (
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-[340px] animate-pulse rounded-2xl border border-white/[0.07] bg-[#211f22] md:h-[390px]"
              />
            ))}
          </div>
        )}

        {/* Error */}
        {error && <ErrorMessage error={error} onRetry={reload} />}

        {/* Empty state */}
        {!loading && !error && categories.length === 0 && (
          <div className="rounded-2xl border border-white/[0.08] bg-[#211f22] px-6 py-14 text-center">

            <p className="font-serif text-xl text-[#f3f0eb]">
              {t("Категории услуг скоро появятся.")}
            </p>
          </div>
        )}

        {/* Category cards */}
        {!loading && !error && categories.length > 0 && (
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-2">
            {categories.map((category, index) => (
              <NavLink
                key={category.slug}
                to={`/services/${category.slug}`}
                className="group relative isolate block h-[340px] overflow-hidden rounded-2xl border border-[#c6a66b]/25 bg-[#211f22] transition-all duration-500 hover:-translate-y-1 hover:border-[#c6a66b]/60 hover:shadow-[0_14px_38px_rgba(0,0,0,0.25)] md:h-[390px]"
                style={{ animationDelay: `${index * 70}ms` }}
              >
                <ImageWithFallback
                  src={category.image}
                  alt={category.name}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-[#100d0d] via-[#100d0d]/45 to-[#100d0d]/5 transition-opacity duration-500 group-hover:opacity-95" />

                <div className="absolute inset-x-0 bottom-0 p-5 md:p-7">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <span className="text-[9px] font-medium uppercase tracking-[0.23em] text-[#d9bb82]">
                      {t("Allure collection")}
                    </span>

                    <span className="grid size-9 shrink-0 place-items-center rounded-full border border-[#c6a66b]/55 text-[#e2c58f] transition-all duration-300 group-hover:border-[#c6a66b] group-hover:bg-[#c6a66b] group-hover:text-[#17130e]">
                      <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>

                  <h3 className="font-serif text-2xl leading-tight text-[#f3f0eb] md:text-3xl">
                    {t(category.name)}
                  </h3>

                  <p className="mt-2 line-clamp-3 max-w-xl text-xs leading-5 text-[#d0c8c8] md:text-sm">
                    {t(category.description)}
                  </p>

                  <div className="mt-4 flex items-center justify-between border-t border-white/15 pt-3">
                    <span className="text-[11px] text-[#c9c0c4]">
                      {category.count} {t("услуг")}
                    </span>

                    <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#dfc58f] transition-colors group-hover:text-[#f3d9a6]">
                      {t("Подробнее")}
                    </span>
                  </div>
                </div>
              </NavLink>
            ))}
          </div>
        )}

        {/* Suggest service */}
        <div
          className="mt-20 border-t border-white/[0.08] pt-14 md:mt-24 md:pt-16"
          style={{ boxShadow: "none" }}
        >
          <div className="mx-auto mb-9 max-w-2xl text-center">
            <div className="mb-4 flex items-center justify-center gap-3">
              <span className="h-px w-7 bg-[#c6a66b]/60" />
              <span className="text-[10px] font-medium uppercase tracking-[0.25em] text-[#c6a66b]">
                {t("Индивидуальный подход")}
              </span>
              <span className="h-px w-7 bg-[#c6a66b]/60" />
            </div>

            <h2 className="font-serif text-3xl leading-tight text-[#f3f0eb] md:text-4xl">
              {t("Не нашли нужную процедуру?")}
            </h2>

            <p className="mt-4 text-sm leading-6 text-[#aaa0a5]">
              {t(
                "Расскажите нам, какую услугу вы хотели бы видеть в Allure. Мы рассмотрим ваше предложение.",
              )}
            </p>
          </div>

          <div
            className="mx-auto max-w-3xl [&_*]:!shadow-none"
            style={{ boxShadow: "none" }}
          >
            <SuggestServiceForm />
          </div>
        </div>
      </section>
    </main>
  )
}
