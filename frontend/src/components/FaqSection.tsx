
import { t } from "@/lib/i18n"
import { useState } from "react"
import { ChevronDown } from "lucide-react"

const MAX_DAYS_AHEAD = 90

const FAQ = [
  {
    q: "Как записаться на услугу?",
    a: "Нажмите «Записаться» на любой странице, выберите услугу, мастера, дату и удобное время. Записаться можно и без регистрации: достаточно указать имя и телефон. Если вы войдёте в аккаунт, записями можно управлять в личном кабинете.",
  },
  {
    q: "На сколько дней вперёд можно записаться?",
    a: "Запись открыта на {days} дней вперёд. Свободное время мастера показывается на этапе выбора даты.",
  },
  {
    q: "Как отменить или перенести запись?",
    a: "Если вы записывались из аккаунта, откройте личный кабинет (иконка профиля в шапке): там в истории есть кнопки отмены и переноса. Если записывались без регистрации, позвоните в салон.",
  },
  {
    q: "Как выбрать мастера?",
    a: "На странице «Мастера» можно посмотреть специалистов и их специализацию. При записи сайт показывает только тех мастеров, которые выполняют выбранную услугу, и их свободное время.",
  },
  {
    q: "Сколько стоит услуга и можно ли посмотреть все цены сразу?",
    a: "Актуальные цены и длительность процедур указаны на странице «Услуги». Там же можно скачать прайс-лист в формате PDF.",
  },
  {
    q: "Как оплатить услугу?",
    a: "Оплата проходит в салоне после процедуры. Мы принимаем наличные и банковские карты.",
  },
  {
    q: "Что делать, если я опаздываю?",
    a: "Позвоните или напишите в салон заранее. Мастер подождёт до 15 минут, при большем опоздании процедуру могут сократить или перенести.",
  },
]

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  const toggle = (i: number) => {
    setOpenIndex(openIndex === i ? null : i)
  }

  return (
    <section
      className="relative isolate overflow-hidden bg-[#171619] text-[#f3f0eb]"
      style={{
        backgroundImage:
          "linear-gradient(to bottom, #171619 0%, #171619 65%, #1b191d 80%, #211f22 100%)",
      }}
    >
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_10%_50%,rgba(198,166,107,0.07),transparent_55%)]" />

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-6 py-20 md:grid-cols-[0.8fr_1.2fr] md:gap-16 md:px-10 md:py-28 xl:px-12">
        <div className="md:sticky md:top-28 md:self-start">
          <span className="mb-5 flex items-center gap-3 text-[10px] font-medium uppercase tracking-[0.28em] text-[#c6a66b]">
            <span className="h-px w-9 bg-[#c6a66b]" />
            {t("Allure Beauty Salon")}
          </span>

          <h2 className="max-w-md font-serif text-4xl leading-[1.08] tracking-tight text-[#f3f0eb] md:text-5xl lg:text-6xl">
            {t("Частые")}
            <br />
            <span className="italic text-[#d99aae]">
              {t("вопросы.")}
            </span>
          </h2>

          <p className="mt-7 max-w-sm text-sm leading-7 text-[#aaa0a5] md:text-base">
            {t(
              "Мы собрали ответы на вопросы, которые помогут подготовиться к визиту и чувствовать себя комфортно на каждом этапе.",
            )}
          </p>

          <div className="mt-9 flex items-center gap-3 text-xs tracking-wide text-[#c6a66b]">
            <span className="h-px w-10 bg-[#c6a66b]/60" />
            {t("Забота начинается с деталей")}
          </div>
        </div>

        <div className="border-t border-[#c6a66b]/25">
          {FAQ.map((item, i) => {
            const isOpen = openIndex === i

            return (
              <div
                key={item.q}
                className="border-b border-[#c6a66b]/20"
              >
                <button
                  onClick={() => toggle(i)}
                  aria-expanded={isOpen}
                  className="group flex w-full items-center justify-between gap-5 py-6 text-left md:py-7"
                >
                  <span
                    className={`font-serif text-lg leading-snug transition-colors duration-300 md:text-xl ${
                      isOpen
                        ? "text-[#e4c98f]"
                        : "text-[#f3f0eb] group-hover:text-[#e4c98f]"
                    }`}
                  >
                    {t(item.q)}
                  </span>

                  <span
                    className={`grid size-9 shrink-0 place-items-center rounded-full border transition-all duration-300 ${
                      isOpen
                        ? "rotate-180 border-[#c6a66b] bg-[#c6a66b] text-[#171619]"
                        : "border-[#c6a66b]/35 text-[#c6a66b] group-hover:border-[#c6a66b] group-hover:bg-[#c6a66b]/10"
                    }`}
                  >
                    <ChevronDown className="size-4" />
                  </span>
                </button>

                <div
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-in-out ${
                    isOpen
                      ? "grid-rows-[1fr] opacity-100"
                      : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="max-w-2xl pb-7 pr-10 text-sm leading-7 text-[#aaa0a5] md:text-[15px]">
                      {t(item.a, { days: MAX_DAYS_AHEAD })}
                    </p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
