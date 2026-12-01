import { useEffect } from "react"
import { useLocation } from "react-router"
import { t, useLang } from "./i18n"

const SITE_NAME = "Allure"
const HOME_TITLE = "Allure — салон красоты"

interface PageMeta {
  title: string
  description: string
  noindex?: boolean
}

const DEFAULT_META: PageMeta = {
  title: HOME_TITLE,
  description: "Салон красоты Allure: стрижки и окрашивание, маникюр, уход за лицом и массаж. Онлайн-запись.",
}

const PAGES: Record<string, PageMeta> = {
  "/": DEFAULT_META,
  "/services": {
    title: "Услуги и цены",
    description: "Стрижки, окрашивание, маникюр, уход за кожей и массаж. Цены, длительность процедур, калькулятор окрашивания и онлайн-запись.",
  },
  "/masters": {
    title: "Наши мастера",
    description: "Команда мастеров салона Allure: специализации и рейтинги. Выберите мастера и запишитесь онлайн.",
  },
  "/reviews": {
    title: "Отзывы клиентов",
    description: "Отзывы о салоне Allure и его мастерах: оценки, фото и ответы салона.",
  },
  "/about": {
    title: "О нас",
    description: "Салон красоты Allure: кто мы, как нас найти и как добраться.",
  },
  "/vacancies": {
    title: "Вакансии",
    description: "Открытые вакансии салона Allure: стилист-колорист, мастер маникюра, администратор, массажист.",
  },
  "/partners": {
    title: "Партнёрам",
    description: "Сотрудничество с салоном Allure: косметические бренды, поставщики, блогеры и социальные проекты.",
  },
  "/privacy": {
    title: "Политика конфиденциальности",
    description: "Как салон Allure собирает, использует и защищает персональные данные клиентов и посетителей сайта.",
  },
  "/compare": {
    title: "Сравнение услуг",
    description: "Сравнение выбранных услуг салона Allure по цене и длительности.",
    noindex: true,
  },
  "/profile": {
    title: "Личный кабинет",
    description: "Ваши записи, история визитов, бонусы и настройки профиля.",
    noindex: true,
  },
  "/panel": {
    title: "Панель управления",
    description: "Служебная панель салона Allure.",
    noindex: true,
  },
}

function metaFor(pathname: string): PageMeta {
  const path = pathname.replace(/\/+$/, "") || "/"
  if (PAGES[path]) return PAGES[path]
  const parent = Object.keys(PAGES).find((key) => key !== "/" && path.startsWith(`${key}/`))
  return parent ? PAGES[parent] : DEFAULT_META
}

function setMeta(attr: "name" | "property", key: string, content: string): () => void {
  const existing = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  const el = existing ?? document.createElement("meta")
  if (!existing) {
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  const previous = el.getAttribute("content")
  el.setAttribute("content", content)
  return () => {
    if (!existing) el.remove()
    else if (previous === null) el.removeAttribute("content")
    else el.setAttribute("content", previous)
  }
}

export function usePageMeta({ title, description, noindex }: PageMeta) {
  useEffect(() => {
    const fullTitle = title === HOME_TITLE ? title : `${title} — ${SITE_NAME}`
    const previousTitle = document.title
    document.title = fullTitle

    const restore = [
      setMeta("name", "description", description),
      setMeta("property", "og:title", fullTitle),
      setMeta("property", "og:description", description),
      noindex ? setMeta("name", "robots", "noindex, nofollow") : null,
    ]
    return () => {
      document.title = previousTitle
      restore.forEach((undo) => undo?.())
    }
  }, [title, description, noindex])
}

export function useRouteMeta() {
  const { pathname } = useLocation()
  const { lang } = useLang()
  const meta = metaFor(pathname)

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  usePageMeta({ title: t(meta.title), description: t(meta.description), noindex: meta.noindex })
}