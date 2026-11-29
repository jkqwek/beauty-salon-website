
import hairImage from "@/imports/Rostova.png"
import nailsImage from "@/imports/kravchova.png"
import skinImage from "@/imports/lin.png"
import massageImage from "@/imports/tarasov.png"
import interiorImage from "@/imports/image.png"

export type ServiceCategoryInfo = {
  name: string
  slug: string
  description: string
  longDescription: string
  image: string
  eyebrow: string
}

const CATEGORY_PRESETS: Array<ServiceCategoryInfo & { keys: string[] }> = [
  {
    name: "Волосы",
    slug: "hair",
    eyebrow: "Искусство формы и цвета",
    description:
      "Стрижки, укладки и окрашивания для образа, в котором вы чувствуете себя собой.",
    longDescription:
      "От лёгкого обновления длины до выразительного изменения цвета — подбираем решения с учётом структуры волос, ваших пожеланий и привычного образа жизни. Каждая процедура начинается с внимания к деталям и заканчивается рекомендациями по домашнему уходу.",
    image: hairImage,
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
    image: nailsImage,
    keys: ["ногт", "маник", "педик"],
  },
  {
    name: "Кожа и уход",
    slug: "skin-care",
    eyebrow: "Время для себя",
    description:
      "Уходовые процедуры для свежести, комфорта и естественного сияния кожи.",
    longDescription:
      "Уход за кожей начинается с понимания её потребностей. Мы собрали процедуры, которые помогают поддерживать ощущение свежести и комфорта, а подход и интенсивность ухода можно подобрать вместе со специалистом.",
    image: skinImage,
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
    image: massageImage,
    keys: ["массаж", "спа", "spa", "тело"],
  },
]

export function slugifyCategory(value: string): string {
  const preset = CATEGORY_PRESETS.find(
    (item) => item.name.toLowerCase() === value.trim().toLowerCase(),
  )

  if (preset) return preset.slug

  return value
    .trim()
    .toLowerCase()
    .replace(/ё/g, "е")
    .replace(/[^a-zа-я0-9]+/gi, "-")
    .replace(/^-|-$/g, "")
}

export function getCategoryInfo(category: string): ServiceCategoryInfo {
  const normalized = category.toLowerCase()

  const preset = CATEGORY_PRESETS.find(
    (item) =>
      item.keys.some((key) => normalized.includes(key)) ||
      item.name.toLowerCase() === normalized,
  )

  if (preset) return preset

  return {
    name: category,
    slug: slugifyCategory(category),
    eyebrow: "Уход и внимание к деталям",
    description: `Профессиональные процедуры категории «${category}» в Allure Beauty Salon.`,
    longDescription: `В этой категории собраны услуги «${category}». Ознакомьтесь с описаниями, стоимостью и продолжительностью процедур, чтобы выбрать подходящий вариант.`,
    image: interiorImage,
  }
}

export function getCategoryImage(
  category: string,
  serviceImage?: string | null,
): string {
  return serviceImage || getCategoryInfo(category).image
}

export function getCategorySlug(category: string): string {
  return getCategoryInfo(category).slug
}
