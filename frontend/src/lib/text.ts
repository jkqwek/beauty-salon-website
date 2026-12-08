/** Локаль и подстановка параметров в текстовые строки сайта. */
export const t = (text: string, vars?: Record<string, string | number>): string => {
  let result = text
  if (vars) for (const [key, value] of Object.entries(vars)) result = result.split(`{${key}}`).join(String(value))
  return result
}
export const locale = () => "ru-RU"
