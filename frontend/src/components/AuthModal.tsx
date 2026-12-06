import { t } from "@/lib/i18n"
import { useState, type FormEvent } from "react"
import { X } from "lucide-react"
import { useAuth } from "@/auth/AuthContext"
import { fieldMessages, toApiError } from "@/api/client"
import { collectErrors, validators, type FieldErrors } from "@/lib/validators"

interface Props {
  onClose: () => void
  onSuccess: () => void
}

const EMPTY = { username: "", email: "", password: "", password2: "" }

export function AuthModal({ onClose, onSuccess }: Props) {
  const { login, register } = useAuth()
  const [mode, setMode] = useState<"login" | "register">("login")
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const set = (field: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setValues({ ...values, [field]: e.target.value })
    if (errors[field]) setErrors({ ...errors, [field]: "" })
  }

  const switchMode = () => {
    setMode(mode === "login" ? "register" : "login")
    setErrors({})
    setFormError(null)
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setFormError(null)

    const clientErrors =
      mode === "login"
        ? collectErrors({
            username: values.username.trim() ? null : t("Введите имя пользователя"),
            password: values.password ? null : t("Введите пароль"),
          })
        : collectErrors({
            username: validators.username(values.username),
            email: validators.email(values.email),
            password: validators.password(values.password),
            password2: validators.passwordRepeat(values.password2, values.password),
          })

    setErrors(clientErrors)
    if (Object.keys(clientErrors).length) return

    setSubmitting(true)
    try {
      if (mode === "login") {
        await login(values.username.trim(), values.password)
      } else {
        await register({
          username: values.username.trim(),
          email: values.email.trim(),
          password: values.password,
          password2: values.password2,
        })
      }
      onSuccess()
    } catch (err) {
      const apiError = toApiError(err)
      const fields = fieldMessages(apiError)
      setErrors(fields)
      if (!Object.keys(fields).some((f) => f in values)) setFormError(apiError.message)
    } finally {
      setSubmitting(false)
    }
  }

  const field = (
    name: keyof typeof EMPTY,
    label: string,
    type = "text",
    autoComplete?: string,
  ) => (
    <div className="space-y-2">
      <label
        htmlFor={`auth-${name}`}
        className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[#bdb4b8]"
      >
        {label}
      </label>

      <input
        id={`auth-${name}`}
        type={type}
        value={values[name]}
        onChange={set(name)}
        autoComplete={autoComplete}
        aria-invalid={Boolean(errors[name])}
        className={`allure-modal-input w-full rounded-xl border bg-[#171619] px-4 py-3.5 text-sm text-[#f3f0eb] placeholder:text-[#777170] outline-none transition-colors duration-200 ${
          errors[name]
            ? "border-rose-400 focus:border-rose-400"
            : "border-white/10 focus:border-[#c6a66b]"
        }`}
      />

      {errors[name] && (
        <p className="text-xs text-rose-400">{errors[name]}</p>
      )}
    </div>
  )

  return (
    <div className="allure-modal-theme fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/75 px-4 py-8 backdrop-blur-sm">
      <div className="allure-modal-panel relative my-auto w-full max-w-[460px] overflow-hidden rounded-2xl border border-[#c6a66b]/20 bg-[#211f22] text-[#f3f0eb] shadow-2xl">

        <div className="h-px w-full bg-gradient-to-r from-transparent via-[#c6a66b]/70 to-transparent" />

        <div className="relative px-6 pb-7 pt-8 sm:px-9 sm:pb-9 sm:pt-10">

          <button
            onClick={onClose}
            aria-label={t("Закрыть")}
            className="absolute right-5 top-5 flex size-9 items-center justify-center rounded-full text-[#aaa3a0] transition-colors hover:bg-white/[0.05] hover:text-[#d99aae]"
          >
            <X className="size-5" />
          </button>

          <div className="mb-8 text-center">
            <p className="mb-5 text-[10px] font-medium uppercase tracking-[0.35em] text-[#c6a66b]">
              ALLURE BEAUTY SALON
            </p>

            <h2 className="font-serif text-3xl font-normal tracking-tight text-[#f3f0eb] sm:text-4xl">
              {mode === "login" ? t("Вход") : t("Регистрация")}
            </h2>

            <div className="mx-auto mt-5 h-px w-12 bg-[#c6a66b]/60" />

            <p className="mt-5 text-sm leading-6 text-[#aaa3a0]">
              {mode === "login"
                ? "Рады видеть вас снова"
                : "Создайте аккаунт Allure"}
            </p>
          </div>

          <form onSubmit={submit} noValidate className="space-y-5">
            {formError && (
              <div
                role="alert"
                className="rounded-xl border border-rose-400/30 bg-rose-400/[0.06] p-3 text-sm text-rose-300"
              >
                {formError}
              </div>
            )}

            {field("username", t("Имя пользователя"), "text", "username")}

            {mode === "register" &&
              field("email", "Email", "email", "email")}

            {field(
              "password",
              t("Пароль"),
              "password",
              mode === "login" ? "current-password" : "new-password",
            )}

            {mode === "register" &&
              field("password2", t("Повторите пароль"), "password", "new-password")}

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 w-full rounded-full border border-[#c6a66b] bg-[#c6a66b] py-3.5 text-sm font-medium tracking-wide text-[#171619] transition-colors duration-300 hover:border-[#d4af75] hover:bg-[#d4af75] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting
                ? t("Подождите…")
                : mode === "login"
                  ? t("Войти")
                  : t("Зарегистрироваться")}
            </button>

            <div className="flex items-center justify-center gap-2 pt-2 text-center text-sm">
              <span className="text-[#aaa3a0]">
                {mode === "login"
                  ? t("Нет аккаунта?")
                  : t("Уже есть аккаунт?")}
              </span>

              <button
                type="button"
                onClick={switchMode}
                className="font-medium text-[#d99aae] transition-colors hover:text-[#e8b3c3]"
              >
                {mode === "login"
                  ? t("Зарегистрироваться")
                  : t("Войти")}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}