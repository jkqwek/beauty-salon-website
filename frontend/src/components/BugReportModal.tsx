import { useEffect, useState } from "react"
import { supportApi } from "@/api/api"
import { toApiError } from "@/api/client"
import { ErrorMessage } from "./ErrorMessage"
import { X } from "lucide-react"
import { INPUT, inputCls } from "./CrudTable"

export function BugReportModal({ onClose }: { onClose: () => void }) {
  const [text, setText] = useState("")
  const [contact, setContact] = useState("")
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [tried, setTried] = useState(false) // после первой попытки ошибка пересчитывается при вводе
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
    <div className="allure-modal-theme fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div role="dialog" aria-modal="true" aria-labelledby="bug-report-title" className="allure-modal-panel w-full max-w-md rounded-[2rem] shadow-2xl overflow-hidden flex flex-col">
        <div className="allure-modal-header p-6 border-b flex items-center justify-between">
          <h2 id="bug-report-title" className="text-2xl font-serif text-foreground">Сообщить об ошибке</h2>
          <button onClick={onClose} className="p-2 text-muted-foreground hover:text-foreground bg-rose-50 rounded-full transition-colors">
            <X className="size-5" />
          </button>
        </div>

        <div className="p-6">
          {success ? (
            <div className="text-center space-y-4 py-8">
              <div className="size-16 bg-green-900/30 text-green-300 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="size-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="text-xl font-medium text-foreground">Спасибо!</h3>
              <p className="text-muted-foreground">Мы получили ваше сообщение и скоро всё исправим.</p>
              <button onClick={onClose} className="mt-6 px-8 py-3 bg-gold text-white rounded-full font-medium hover:bg-gold-hover transition-colors">
                Закрыть
              </button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="space-y-4">
              <p className="text-sm text-muted-foreground mb-4">
                Что-то сломалось или работает неправильно? Расскажите нам, и мы починим.
              </p>

              <div className="space-y-1.5">
                <label htmlFor="bug-text" className="text-sm font-medium text-foreground">Описание проблемы</label>
                <textarea
                  id="bug-text"
                  value={text}
                  onChange={(e) => { setText(e.target.value); setError(null) }}
                  rows={4}
                  placeholder="Опишите, что произошло..."
                  aria-invalid={Boolean(tried && textError)}
                  className={inputCls(Boolean(tried && textError))}
                />
                {tried && textError && <p className="text-sm text-rose-400">{textError}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">Контакт для связи (необязательно)</label>
                <input
                  type="text"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="Email или телефон"
                  className={INPUT}
                />
              </div>

              {error && <div role="alert"><ErrorMessage error={error} /></div>}

              <button
                type="submit"
                disabled={saving}
                className="w-full bg-gold hover:bg-gold-hover text-white py-3 rounded-full font-medium transition-colors disabled:opacity-50 mt-2"
              >
                {saving ? "Отправка…" : "Отправить"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}