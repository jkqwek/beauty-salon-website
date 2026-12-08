import { useState } from "react"
import { supportApi } from "@/api/api"
import { toApiError } from "@/api/client"
import { ErrorMessage } from "./ErrorMessage"
import { X } from "lucide-react"

export function BugReportModal({ onClose }: { onClose: () => void }) {
  const [text, setText] = useState("")
  const [contact, setContact] = useState("")
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [tried, setTried] = useState(false)
  const textError = text.trim().length < 10 ? "Опишите проблему подробнее — минимум 10 символов." : null

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setTried(true)
    if (textError) return
    setSaving(true)
    setError(null)
    try {
      await supportApi.sendBugReport({ text: text.trim(), contact: contact.trim() })
      setSuccess(true)
    } catch (err) {
      setError(toApiError(err).message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="allure-modal-theme fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto bg-black/75 px-4 py-8 backdrop-blur-sm">
      <div role="dialog" aria-modal="true" aria-labelledby="bug-report-title" className="allure-modal-panel relative my-auto w-full max-w-[460px] overflow-hidden rounded-2xl border border-[#c6a66b]/20 bg-[#211f22] text-[#f3f0eb] shadow-2xl">
        <div className="h-px w-full bg-gradient-to-r from-transparent via-[#c6a66b]/70 to-transparent" />
        <div className="relative px-6 pb-7 pt-8 sm:px-9 sm:pb-9 sm:pt-10">
          <button onClick={onClose} aria-label="Закрыть" className="absolute right-5 top-5 flex size-9 items-center justify-center rounded-full text-[#aaa3a0] transition-colors hover:bg-white/[0.05] hover:text-[#d99aae]">
            <X className="size-5" />
          </button>
          <div className="mb-8 text-center">
            <p className="mb-5 text-[10px] font-medium uppercase tracking-[0.35em] text-[#c6a66b]">ALLURE BEAUTY SALON</p>
            <h2 id="bug-report-title" className="font-serif text-3xl font-normal tracking-tight text-[#f3f0eb] sm:text-4xl">Сообщить об ошибке</h2>
            <div className="mx-auto mt-5 h-px w-12 bg-[#c6a66b]/60" />
            <p className="mt-5 text-sm leading-6 text-[#aaa3a0]">Расскажите, что произошло, и мы постараемся всё исправить.</p>
          </div>
          {success ? (
            <div className="text-center space-y-4 py-4">
              <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-[#203b31] text-[#b7e8ce]">
                <svg className="size-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="text-xl font-medium text-[#f3f0eb]">Спасибо!</h3>
              <p className="text-sm text-[#aaa3a0]">Мы получили ваше сообщение и скоро всё исправим.</p>
              <button onClick={onClose} className="mt-3 w-full rounded-full bg-[#c6a66b] px-6 py-3.5 text-sm font-semibold text-[#171719] transition-colors hover:bg-[#d8bd8c]">Закрыть</button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="space-y-5">
              <div className="space-y-2">
                <label htmlFor="bug-text" className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[#bdb4b8]">Описание проблемы</label>
                <textarea id="bug-text" value={text} onChange={(e) => { setText(e.target.value); setError(null) }} rows={4} placeholder="Опишите, что произошло..." aria-invalid={Boolean(tried && textError)} className={`allure-modal-input w-full rounded-xl border bg-[#171619] px-4 py-3.5 text-sm text-[#f3f0eb] placeholder:text-[#777170] outline-none transition-colors duration-200 ${tried && textError ? "border-rose-400" : "border-white/10 focus:border-[#c6a66b]"}`} />
                {tried && textError && <p className="text-xs text-rose-400">{textError}</p>}
              </div>
              <div className="space-y-2">
                <label htmlFor="bug-contact" className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[#bdb4b8]">Контакт для связи (необязательно)</label>
                <input id="bug-contact" type="text" value={contact} onChange={(e) => setContact(e.target.value)} placeholder="Email или телефон" className="allure-modal-input w-full rounded-xl border border-white/10 bg-[#171619] px-4 py-3.5 text-sm text-[#f3f0eb] placeholder:text-[#777170] outline-none transition-colors duration-200 focus:border-[#c6a66b]" />
              </div>
              {error && <div role="alert"><ErrorMessage error={error} /></div>}
              <button type="submit" disabled={saving} className="w-full rounded-full bg-[#c6a66b] px-6 py-3.5 text-sm font-semibold text-[#171719] transition-colors hover:bg-[#d8bd8c] disabled:opacity-50">
                {saving ? "Отправка…" : "Отправить"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
