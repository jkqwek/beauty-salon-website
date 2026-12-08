import { useState, type FormEvent } from "react"
import { useOutletContext } from "react-router"
import { Check, Copy, CreditCard, Gift, Send, Sparkles } from "lucide-react"
import { useAuth } from "@/auth/AuthContext"
import { giftApi, type GiftCertificate } from "@/api/api"
import { useApi } from "@/api/useApi"
import { fieldMessages, toApiError, type ApiError } from "@/api/client"
import { formatDate, formatPrice } from "@/lib/format"
import { t } from "@/lib/text"
import { ErrorMessage } from "../components/ErrorMessage"

const MIN_AMOUNT = 500
const MAX_AMOUNT = 50000
const PRESETS = [1000, 2000, 3000, 5000]

const STATUS: Record<GiftCertificate["status"], { label: string; tone: string }> = {
  pending: { label: "Ждёт оплаты в салоне", tone: "border-amber-400/20 bg-amber-400/10 text-amber-300" },
  active: { label: "Действует", tone: "border-emerald-400/20 bg-emerald-400/10 text-emerald-300" },
  used: { label: "Использован", tone: "border-white/10 bg-white/5 text-[#aaa3a0]" },
  expired: { label: "Срок истёк", tone: "border-rose-400/20 bg-rose-400/10 text-rose-300" },
}

const STEPS = [
  {
    icon: Gift,
    title: "Выберите сумму",
    text: "Определите номинал сертификата и добавьте небольшое поздравление.",
  },
  {
    icon: CreditCard,
    title: "Оплатите в салоне",
    text: "Назовите код сертификата администратору и оплатите заказ.",
  },
  {
    icon: Send,
    title: "Подарите близким",
    text: "Передайте получателю код — его можно использовать при записи.",
  },
]

const inputClass =
  "w-full rounded-xl border border-[#c6a66b]/20 bg-[#100d0d] px-4 py-3 text-sm text-[#f3f0eb] placeholder:text-[#756d69] outline-none transition-colors focus:border-[#c6a66b]/70 focus:ring-1 focus:ring-[#c6a66b]/30"

function CopyCode({ code }: { code: string }) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      /* буфер обмена недоступен — код можно выделить вручную */
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex items-center gap-2 text-sm text-[#c6a66b] transition-colors hover:text-[#d99aae]"
    >
      {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
      {copied ? t("Скопировано") : t("Скопировать код")}
    </button>
  )
}

function MyCertificates({ version }: { version: number }) {
  const { user } = useAuth()
  const gifts = useApi(giftApi.my, [user?.id, version])

  if (gifts.error) return <ErrorMessage error={gifts.error} onRetry={gifts.reload} />
  if (!gifts.data?.length) return null

  return (
    <section className="mt-20">
      <div className="mb-8 text-center">
        <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.3em] text-[#c6a66b]">
          Ваши подарки
        </p>
        <h2 className="font-serif text-3xl text-[#f3f0eb] md:text-4xl">
          Мои сертификаты
        </h2>
      </div>

      <div className="flex flex-wrap justify-center gap-4">
        {gifts.data.map((g) => (
          <div
            key={g.id}
            className="w-full max-w-[520px] rounded-2xl border border-[#c6a66b]/15 bg-[#171619] p-6 !shadow-none transition-colors duration-300 hover:border-[#c6a66b]/35 hover:!shadow-none"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="mb-2 text-[10px] uppercase tracking-[0.2em] text-[#938b88]">
                  Код сертификата
                </p>
                <p className="font-mono text-lg tracking-wider text-[#c6a66b]">
                  {g.code}
                </p>
                <p className="mt-2 text-sm text-[#aaa3a0]">
                  {g.recipient_name ? `${t("Для")} ${g.recipient_name} · ` : ""}
                  {t("до {date}", { date: formatDate(g.valid_until) })}
                </p>
              </div>

              <span className={`rounded-full border px-3 py-1.5 text-[10px] ${STATUS[g.status].tone}`}>
                {t(STATUS[g.status].label)}
              </span>
            </div>

            <div className="mt-5 border-t border-[#c6a66b]/10 pt-5">
              <p className="text-xl font-medium text-[#f3f0eb]">
                {formatPrice(g.balance)}
                <span className="ml-2 text-sm font-normal text-[#938b88]">
                  {t("из")} {formatPrice(g.amount)}
                </span>
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

export function GiftPage() {
  const { user } = useAuth()
  const { openAuth } = useOutletContext<{ openAuth: () => void }>()

  const [amount, setAmount] = useState<number | "">(3000)
  const [recipient, setRecipient] = useState("")
  const [message, setMessage] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<ApiError | null>(null)
  const [ordered, setOrdered] = useState<GiftCertificate | null>(null)
  const [version, setVersion] = useState(0)

  const amountError =
    amount === "" || amount < MIN_AMOUNT || amount > MAX_AMOUNT
      ? t("Сумма — от {min} до {max} ₽", { min: MIN_AMOUNT, max: MAX_AMOUNT })
      : null

  const fields = error ? fieldMessages(error) : {}
  const previewAmount = amount === "" ? "—" : formatPrice(String(amount))

  const submit = async (e: FormEvent) => {
    e.preventDefault()

    if (!user) return openAuth()
    if (amountError) return

    setBusy(true)
    setError(null)

    try {
      setOrdered(
        await giftApi.order({
          amount: Number(amount),
          recipient_name: recipient.trim(),
          message: message.trim(),
        }),
      )
      setVersion((v) => v + 1)
    } catch (err) {
      setError(toApiError(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="allure-site flex-1 bg-[#100d0d] pb-24 text-[#f3f0eb]">
      {/* HERO */}
      <header className="relative overflow-hidden border-b border-[#c6a66b]/20 bg-[#171619] px-6 py-20 text-center md:py-24">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(198,166,107,0.12),transparent_65%)]" />

        <div className="relative mx-auto max-w-3xl">
          <p className="mb-5 text-[10px] font-medium uppercase tracking-[0.35em] text-[#c6a66b]">
            Allure Beauty Salon
          </p>

          <h1 className="mb-5 font-serif text-4xl font-normal leading-tight text-[#f3f0eb] md:text-5xl">
            Подарочные{" "}
            <span className="italic text-[#d99aae]">сертификаты.</span>
          </h1>

          <p className="mx-auto max-w-2xl text-sm leading-7 text-[#b8b0a8] md:text-base">
            Подарите близким немного красоты, заботы и времени для себя.
            Сертификат Allure — это возможность выбрать то, что действительно по душе.
          </p>

          <div className="mx-auto mt-8 flex items-center justify-center gap-3">
            <span className="h-px w-8 bg-[#c6a66b]/60" />
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#c6a66b]">
              Подарок с особым вниманием
            </p>
            <span className="h-px w-8 bg-[#c6a66b]/60" />
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-6 pt-16 md:pt-20">
        {/* HOW IT WORKS */}
        <section className="mb-20">
          <div className="mb-10 text-center">
            <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.3em] text-[#c6a66b]">
              Всего три шага
            </p>
            <h2 className="font-serif text-3xl text-[#f3f0eb] md:text-4xl">
              Как это работает
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {STEPS.map((step, i) => (
              <article
                key={step.title}
                className="group relative overflow-hidden rounded-2xl border border-[#c6a66b]/15 bg-[#171619] p-7 !shadow-none transition-all duration-500 hover:-translate-y-1 hover:border-[#c6a66b]/40 hover:!shadow-none"
              >
                <div className="mb-6 flex items-center justify-between">
                  <div className="flex size-12 items-center justify-center rounded-full border border-[#c6a66b]/25 bg-[#c6a66b]/[0.07] text-[#c6a66b] transition-colors duration-300 group-hover:border-[#d99aae]/40 group-hover:text-[#d99aae]">
                    <step.icon className="size-5 stroke-[1.5]" />
                  </div>
                  <span className="font-serif text-3xl text-[#c6a66b]/30">
                    0{i + 1}
                  </span>
                </div>

                <h3 className="mb-3 font-serif text-xl text-[#f3f0eb]">
                  {t(step.title)}
                </h3>
                <p className="text-sm leading-6 text-[#aaa3a0]">
                  {t(step.text)}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* ORDER / PREVIEW */}
        {ordered ? (
          <section className="mx-auto max-w-2xl rounded-2xl border border-[#c6a66b]/30 bg-[#171619] p-8 !shadow-none text-center md:p-12">
            <div className="mx-auto mb-6 flex size-14 items-center justify-center rounded-full border border-[#c6a66b]/30 bg-[#c6a66b]/[0.08] text-[#c6a66b]">
              <Check className="size-6" />
            </div>

            <p className="mb-3 text-[10px] uppercase tracking-[0.3em] text-[#c6a66b]">
              Allure Beauty Salon
            </p>

            <h2 className="mb-6 font-serif text-3xl text-[#f3f0eb]">
              Сертификат заказан
            </h2>

            <div className="mb-5 rounded-xl border border-[#c6a66b]/20 bg-[#100d0d] p-6 !shadow-none">
              <p className="mb-3 text-[10px] uppercase tracking-[0.2em] text-[#938b88]">
                Ваш код
              </p>
              <p className="font-mono text-2xl tracking-widest text-[#c6a66b] md:text-3xl">
                {ordered.code}
              </p>
              <div className="mt-4">
                <CopyCode code={ordered.code} />
              </div>
            </div>

            <p className="text-xl font-medium text-[#f3f0eb]">
              {formatPrice(ordered.amount)}
            </p>

            <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-[#aaa3a0]">
              Сертификат начнёт действовать, когда вы оплатите его в салоне —
              назовите администратору этот код.
            </p>

            <button
              type="button"
              onClick={() => setOrdered(null)}
              className="mt-8 border-b border-[#c6a66b]/50 pb-1 text-sm text-[#c6a66b] transition-colors hover:border-[#d99aae] hover:text-[#d99aae]"
            >
              Заказать ещё один
            </button>
          </section>
        ) : (
          <section>
            <div className="mb-10 text-center">
              <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.3em] text-[#c6a66b]">
                Создайте свой подарок
              </p>
              <h2 className="font-serif text-3xl text-[#f3f0eb] md:text-4xl">
                Оформление сертификата
              </h2>
            </div>

            <div className="grid items-start gap-8 lg:grid-cols-[1.1fr_0.9fr]">
              {/* FORM */}
              <form
                onSubmit={submit}
                className="rounded-2xl border border-[#c6a66b]/15 bg-[#171619] p-6 !shadow-none md:p-8"
              >
                <div className="mb-8">
                  <label className="mb-4 block text-sm text-[#c5bfbb]">
                    Выберите сумму
                  </label>

                  <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {PRESETS.map((value) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setAmount(value)}
                        className={`rounded-xl border px-3 py-3 text-sm transition-all duration-300 ${
                          amount === value
                            ? "border-[#c6a66b] bg-[#c6a66b]/10 text-[#c6a66b]"
                            : "border-[#c6a66b]/15 bg-[#100d0d] text-[#c5bfbb] hover:border-[#c6a66b]/50 hover:text-[#f3f0eb]"
                        }`}
                      >
                        {formatPrice(String(value))}
                      </button>
                    ))}
                  </div>

                  <input
                    type="number"
                    inputMode="numeric"
                    min={MIN_AMOUNT}
                    max={MAX_AMOUNT}
                    step={100}
                    value={amount}
                    onChange={(e) =>
                      setAmount(e.target.value === "" ? "" : Number(e.target.value))
                    }
                    aria-label={t("Сумма")}
                    aria-invalid={Boolean(amountError)}
                    className={inputClass}
                  />

                  {(amountError || fields.amount) && (
                    <p className="mt-2 text-xs text-[#e6a0ad]">
                      {amountError ?? fields.amount}
                    </p>
                  )}

                  <p className="mt-2 text-xs text-[#817976]">
                    Допустимая сумма: от 500 до 50 000 ₽
                  </p>
                </div>

                <div className="mb-6 space-y-2">
                  <label htmlFor="gift-recipient" className="block text-sm text-[#c5bfbb]">
                    Для кого <span className="text-[#817976]">(необязательно)</span>
                  </label>
                  <input
                    id="gift-recipient"
                    value={recipient}
                    onChange={(e) => setRecipient(e.target.value)}
                    maxLength={100}
                    placeholder="Имя получателя"
                    className={inputClass}
                  />
                </div>

                <div className="mb-8 space-y-2">
                  <label htmlFor="gift-message" className="block text-sm text-[#c5bfbb]">
                    Поздравление <span className="text-[#817976]">(необязательно)</span>
                  </label>
                  <textarea
                    id="gift-message"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    maxLength={300}
                    rows={4}
                    placeholder="Добавьте несколько тёплых слов..."
                    className={`${inputClass} resize-none`}
                  />
                  <p className="text-right text-[11px] text-[#817976]">
                    {message.length}/300
                  </p>
                </div>

                {error && <div className="mb-5"><ErrorMessage error={error} /></div>}

                <button
                  type="submit"
                  disabled={busy || (Boolean(user) && Boolean(amountError))}
                  className="group flex w-full items-center justify-center gap-3 rounded-full border border-[#c6a66b] bg-[#c6a66b] px-8 py-4 text-xs font-medium uppercase tracking-[0.12em] text-[#171619] transition-all duration-300 hover:border-[#d99aae] hover:bg-[#d99aae] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Gift className="size-4" />
                  {!user
                    ? t("Войти и заказать")
                    : busy
                      ? t("Оформляем…")
                      : t("Заказать сертификат")}
                </button>

                <p className="mt-4 text-center text-xs leading-5 text-[#817976]">
                  Оплата производится в салоне после оформления заказа.
                </p>
              </form>

              {/* CERTIFICATE PREVIEW */}
              <div className="lg:sticky lg:top-8">
                <div className="mb-4 flex items-center gap-2 text-[10px] uppercase tracking-[0.25em] text-[#938b88]">
                  <Sparkles className="size-3.5 text-[#c6a66b]" />
                  Предварительный вид сертификата
                </div>

                <div className="relative overflow-hidden rounded-2xl border border-[#c6a66b]/40 bg-[#211f22] p-7 !shadow-none md:p-9">
                  <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(198,166,107,0.13),transparent_65%)]" />
                  <div className="pointer-events-none absolute -bottom-20 -left-20 size-64 rounded-full border border-[#c6a66b]/10" />
                  <div className="pointer-events-none absolute -bottom-14 -left-14 size-48 rounded-full border border-[#c6a66b]/10" />

                  <div className="relative">
                    <div className="mb-12 flex items-center justify-between">
                      <div>
                        <p className="font-serif text-2xl tracking-wide text-[#f3f0eb]">
                          Allure
                        </p>
                        <p className="mt-1 text-[8px] uppercase tracking-[0.3em] text-[#c6a66b]">
                          Beauty Salon
                        </p>
                      </div>
                      <Gift className="size-7 text-[#c6a66b]" strokeWidth={1} />
                    </div>

                    <p className="mb-3 text-[9px] uppercase tracking-[0.3em] text-[#d99aae]">
                      Подарочный сертификат
                    </p>

                    <p className="font-serif text-4xl text-[#f3f0eb] md:text-5xl">
                      {previewAmount}
                    </p>

                    <div className="my-7 h-px bg-[#c6a66b]/30" />

                    <p className="mb-2 text-[9px] uppercase tracking-[0.2em] text-[#938b88]">
                      Для
                    </p>
                    <p className="min-h-6 font-serif text-lg italic text-[#f3f0eb]">
                      {recipient.trim() || "Особенного человека"}
                    </p>

                    <div className="mt-6 min-h-16">
                      <p className="mb-2 text-[9px] uppercase tracking-[0.2em] text-[#938b88]">
                        С пожеланиями
                      </p>
                      <p className="whitespace-pre-wrap break-words text-sm leading-6 text-[#c5bfbb]">
                        {message.trim() || "Пусть каждый день будет наполнен красотой и заботой о себе."}
                      </p>
                    </div>

                    <div className="mt-8 flex items-end justify-between border-t border-[#c6a66b]/20 pt-5">
                      <p className="text-[8px] uppercase tracking-[0.2em] text-[#938b88]">
                        Allure Beauty Salon
                      </p>
                      <span className="font-serif text-xl italic text-[#c6a66b]">
                        With love
                      </span>
                    </div>
                  </div>
                </div>

                <p className="mt-4 text-center text-xs leading-5 text-[#817976]">
                  Это предварительный макет. Код сертификата появится после оформления заказа.
                </p>
              </div>
            </div>
          </section>
        )}

        {user && <MyCertificates version={version} />}
      </div>
    </main>
  )
}