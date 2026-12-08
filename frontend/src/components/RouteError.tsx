
import { t } from "@/lib/text"
import { isRouteErrorResponse, NavLink, useRouteError } from "react-router"
import { usePageMeta } from "@/lib/pageMeta"
import { ArrowLeft } from "lucide-react"

export function RouteError() {
  const error = useRouteError()
  const notFound = isRouteErrorResponse(error) && error.status === 404

  usePageMeta({
    title: notFound ? "Страница не найдена" : "Что-то пошло не так",
    description: notFound
      ? "Такой страницы нет. Вернитесь на главную страницу салона Allure."
      : "Произошла непредвиденная ошибка. Попробуйте обновить страницу.",
    noindex: true,
  })

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#171619] px-6 py-16 text-center">
      <div className="flex w-full max-w-xl flex-col items-center">
        {/* Название салона */}
        <p className="mb-16 text-[10px] font-medium uppercase tracking-[0.38em] text-[#c6a66b]">
          Allure Beauty Salon
        </p>

        {/* Основной блок */}
        <div>
          <p className="mb-5 text-[10px] font-medium uppercase tracking-[0.35em] text-[#8f8886]">
            {notFound ? "Page not found" : "Something went wrong"}
          </p>

          <h1 className="font-serif text-4xl leading-tight text-[#f3f0eb] sm:text-5xl md:text-6xl">
            {notFound ? (
              <>
                Страница
                <br />
                <span className="italic text-[#d99aae]">не найдена</span>
              </>
            ) : (
              <>
                Что-то пошло
                <br />
                <span className="italic text-[#d99aae]">не так</span>
              </>
            )}
          </h1>

          {/* Золотой разделитель */}
          <div className="mx-auto my-8 h-px w-20 bg-[#c6a66b]/50" />

          <p className="mx-auto max-w-md text-sm leading-7 text-[#aaa3a0] sm:text-base">
            {notFound
              ? t("Такой страницы нет. Возможно, ссылка устарела.")
              : t(
                  "Произошла непредвиденная ошибка. Попробуйте обновить страницу.",
                )}
          </p>
        </div>

        {/* Кнопка */}
        <NavLink
          to="/"
          className="group mt-10 inline-flex items-center gap-3 rounded-full border border-[#c6a66b]/45 bg-[#c6a66b] px-7 py-3.5 text-xs font-medium text-[#171619] transition-colors duration-300 hover:border-[#d4af75] hover:bg-[#d4af75]"
        >
          <ArrowLeft className="size-4 transition-transform duration-300 group-hover:-translate-x-1" />
          {t("На главную")}
        </NavLink>

        {/* Нижняя подпись */}
        <div className="mt-16">
          <p className="text-[9px] uppercase tracking-[0.28em] text-[#777174]">
            Beauty <span className="px-1.5 text-[#c6a66b]">•</span> Care
            <span className="px-1.5 text-[#c6a66b]">•</span> Love
          </p>
        </div>
      </div>
    </main>
  )
}
