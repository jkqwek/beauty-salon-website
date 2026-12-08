
import { t } from "@/lib/text"
import { MapPin, Clock } from "lucide-react"

export function LocationSection() {
  return (
    <section
      className="relative isolate overflow-hidden bg-[#211f22] text-[#f3f0eb]"
      style={{
        backgroundImage:
          "linear-gradient(to bottom, #211f22 0%, #211f22 100%)",
      }}
    >
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_15%_50%,rgba(198,166,107,0.06),transparent_55%)]" />

      <div className="mx-auto max-w-7xl px-6 py-20 md:px-10 md:py-28 xl:px-12">
        <div className="mb-12">
          <span className="mb-5 flex items-center gap-3 text-[10px] font-medium uppercase tracking-[0.28em] text-[#c6a66b]">
            <span className="h-px w-9 bg-[#c6a66b]" />
            {t("Ждём вас в Allure")}
          </span>

          <h2 className="font-serif text-4xl leading-[1.08] tracking-tight text-[#f3f0eb] md:text-5xl lg:text-6xl">
            {t("Как нас")}
            <br />
            <span className="italic text-[#d99aae]">
              {t("найти.")}
            </span>
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[0.7fr_1.3fr] lg:items-stretch lg:gap-14">
          <div className="flex flex-col justify-center">
            <p className="mb-10 max-w-md text-sm leading-7 text-[#aaa0a5] md:text-base">
              {t(
                "Будем рады видеть вас в пространстве Allure. Выберите удобное время и приезжайте — обо всём остальном мы позаботимся.",
              )}
            </p>

            <div className="space-y-8">
              <div className="flex gap-5">
                <div className="grid size-11 shrink-0 place-items-center rounded-full border border-[#c6a66b]/35 text-[#c6a66b]">
                  <MapPin className="size-5" />
                </div>

                <div>
                  <span className="mb-2 block text-[10px] uppercase tracking-[0.2em] text-[#c6a66b]">
                    {t("Адрес")}
                  </span>

                  <p className="max-w-xs font-serif text-xl leading-relaxed text-[#f3f0eb]">
                    {t(
                      "б-р Строителей, 28/1, Кемерово, Кемеровская обл., 650003",
                    )}
                  </p>
                </div>
              </div>

              <div className="h-px w-full bg-gradient-to-r from-[#c6a66b]/35 to-transparent" />

              <div className="flex gap-5">
                <div className="grid size-11 shrink-0 place-items-center rounded-full border border-[#c6a66b]/35 text-[#c6a66b]">
                  <Clock className="size-5" />
                </div>

                <div>
                  <span className="mb-2 block text-[10px] uppercase tracking-[0.2em] text-[#c6a66b]">
                    {t("Время работы")}
                  </span>

                  <p className="font-serif text-xl text-[#f3f0eb]">
                    {t("Ежедневно с 9:00 до 20:30")}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-12">
              <span className="mb-3 block h-px w-12 bg-[#c6a66b]" />

              <p className="font-serif text-2xl italic text-[#d9c9b9]">
                {t("До встречи в Allure")}
              </p>
            </div>
          </div>

          <div className="relative min-h-[350px] overflow-hidden rounded-2xl border border-[#c6a66b]/15 bg-[#171619] md:min-h-[450px]">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d72598.9211688277!2d86.01549029726563!3d55.3454996!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x42d808b3676e79d7%3A0xea0c4f53ac1bf873!2sSecret!5e0!3m2!1sru!2sru!4v1791720110758!5m2!1sru!2sru"
              className="absolute inset-0 block size-full border-0"
              loading="lazy"
              allowFullScreen
              referrerPolicy="no-referrer-when-downgrade"
              title={t("Карта проезда к салону Allure")}
            />
          </div>
        </div>
      </div>
    </section>
  )
}
