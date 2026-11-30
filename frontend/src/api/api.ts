import { api, downloadFile } from "./client"

export interface User {
  id: number
  username: string
  email: string
  first_name: string
  last_name: string
  phone: string | null
  avatar: string | null
  is_staff: boolean
  is_blocked: boolean | null
  bonus_balance: number
  next_booking: NextBooking | null
}

export interface NextBooking {
  id: number
  date: string
  start_time: string
  service_name: string
  employee_name: string
}

export interface BonusOperation {
  id: number
  amount: number
  comment: string
  visit_date: string | null
  created_at: string
}

export interface BonusSummary {
  balance: number
  percent: number
  operations: BonusOperation[]
}

export type ProfileData = Pick<User, "first_name" | "last_name" | "email"> & { phone: string }

const fileForm = (field: string, blob: Blob, filename = "photo.jpg") => {
  const form = new FormData()
  form.append(field, blob, filename)
  return form
}

export interface Service {
  id: number
  name: string
  description: string
  price: string
  duration_minutes: number
  category: string
  image: string | null
  is_active: boolean
  price_today: string
  discount_percent: number
  promotion: string | null
  deleted_at?: string | null
  future_bookings?: number | null
  tags: ServiceTag[]
}

export const SERVICE_TAGS = {
  hit: "Хит",
  new: "Новинка",
  express: "Экспресс",
  relax: "Расслабление",
  care: "Уход",
  men: "Для мужчин",
  women: "Для женщин",
} as const

export type ServiceTag = keyof typeof SERVICE_TAGS

export interface Employee {
  id: number
  full_name: string
  specialization: string
  photo: string | null
  services: number[]
  rating?: string | null
  reviews_count?: number
  is_active?: boolean
}

/** Работа в портфолио салона */
export interface PortfolioWork {
  id: number
  title: string
  employee: number | null
  master: string | null
  image: string
  is_active: boolean
  sort_order: number
}

/** Фотография категории услуг */
export interface ServiceCategoryVisual {
  id: number
  category: string
  image: string | null
}

/** Общие изображения сайта */
export interface SiteVisualSettings {
  id?: number
  banner_image: string | null
}

export interface Booking {
  id: number
  employee: number
  employee_name: string
  service: number
  service_name: string
  date: string
  start_time: string
  end_time: string
  status: "pending" | "confirmed" | "completed" | "cancelled"
  client: number
  actual_start: string | null
  actual_end: string | null
  price: string | null
  rating: number | null
  review_status: ReviewStatus | null
  gift_amount?: string
  to_pay?: string | null
}

export type ReviewStatus = "new" | "published" | "rejected"

export interface AvailableDays {
  available: string[]
  holidays: Record<string, string>
}

export interface PriceQuote {
  price: string
  base_price: string
  discount_percent: number
  promotion: string | null
}

export interface ServiceSuggestionInput {
  title: string
  description: string
  name: string
  contact: string
}

const query = (params: Record<string, string | number | null | undefined>) =>
  new URLSearchParams(
    Object.entries(params)
      .filter(([, v]) => v != null && v !== "")
      .map(([k, v]) => [k, String(v)]),
  ).toString()

export interface RegisterData {
  username: string
  email: string
  password: string
  password2: string
}

export interface GuestBookingResult {
  id: number
  date: string
  start_time: string
  end_time: string
  service_name: string
  employee_name: string
  price: string | null
  status: string
}

export const authApi = {
  login: (username: string, password: string) =>
    api<{ access: string; refresh: string }>("/auth/login/", {
      method: "POST",
      body: { username, password },
      auth: false,
    }),

  register: (data: RegisterData) =>
    api<{ username: string; email: string }>("/auth/register/", {
      method: "POST",
      body: data,
      auth: false,
    }),

  me: () => api<User>("/auth/me/"),

  updateMe: (data: Partial<ProfileData>) =>
    api<User>("/auth/me/", { method: "PATCH", body: data }),

  uploadAvatar: (blob: Blob) =>
    api<User>("/auth/me/avatar/", {
      method: "PUT",
      body: fileForm("avatar", blob),
    }),

  deleteAvatar: () => api<User>("/auth/me/avatar/", { method: "DELETE" }),

  bonus: () => api<BonusSummary>("/auth/me/bonus/"),
}

export const catalogApi = {
  services: () => api<Service[]>("/services/"),

  employees: (serviceId?: number) =>
    api<Employee[]>(serviceId ? `/employees/?service=${serviceId}` : "/employees/"),

  suggestService: (data: ServiceSuggestionInput) =>
    api<ServiceSuggestionInput>("/service-suggestions/", {
      method: "POST",
      body: data,
      auth: false,
    }),

  uploadServiceImage: (id: number, blob: Blob) =>
    api<Service>(`/services/${id}/image/`, {
      method: "PUT",
      body: fileForm("image", blob, "service.jpg"),
    }),

  deleteServiceImage: (id: number) =>
    api<Service>(`/services/${id}/image/`, { method: "DELETE" }),

  uploadMasterPhoto: (id: number, blob: Blob) =>
    api<Employee>(`/employees/${id}/photo/`, {
      method: "PUT",
      body: fileForm("photo", blob),
    }),

  deleteMasterPhoto: (id: number) =>
    api<Employee>(`/employees/${id}/photo/`, { method: "DELETE" }),


  // Портфолио
  portfolio: () => api<PortfolioWork[]>("/portfolio/"),

  createPortfolioWork: (data: {
    title: string
    employee: number | null
    image: File
    sort_order?: number
  }) => {
    const form = new FormData()
    form.append("title", data.title)
    if (data.employee !== null) form.append("employee", String(data.employee))
    form.append("image", data.image)
    form.append("sort_order", String(data.sort_order ?? 0))

    return api<PortfolioWork>("/portfolio/", {
      method: "POST",
      body: form,
    })
  },

  updatePortfolioWork: (
    id: number,
    data: Partial<Pick<PortfolioWork, "title" | "employee" | "is_active" | "sort_order">>,
  ) =>
    api<PortfolioWork>(`/portfolio/${id}/`, {
      method: "PATCH",
      body: data,
    }),

  replacePortfolioPhoto: (id: number, file: File) =>
    api<PortfolioWork>(`/portfolio/${id}/image/`, {
      method: "PUT",
      body: fileForm("image", file),
    }),

  deletePortfolioPhoto: (id: number) =>
    api<PortfolioWork>(`/portfolio/${id}/image/`, {
      method: "DELETE",
    }),

  deletePortfolioWork: (id: number) =>
    api<void>(`/portfolio/${id}/`, { method: "DELETE" }),


  // Фотографии категорий
  categoryVisuals: () =>
    api<ServiceCategoryVisual[]>("/category-visuals/"),

  createCategoryVisual: (category: string, image: File) => {
    const form = new FormData()
    form.append("category", category)
    form.append("image", image)

    return api<ServiceCategoryVisual>("/category-visuals/", {
      method: "POST",
      body: form,
    })
  },

  updateCategoryVisual: (id: number, data: { category?: string; image?: File }) => {
    const form = new FormData()
    if (data.category !== undefined) form.append("category", data.category)
    if (data.image) form.append("image", data.image)

    return api<ServiceCategoryVisual>(`/category-visuals/${id}/`, {
      method: "PATCH",
      body: form,
    })
  },

  deleteCategoryVisual: (id: number) =>
    api<void>(`/category-visuals/${id}/`, { method: "DELETE" }),

  // Главный баннер страницы услуг
  siteVisuals: () => api<SiteVisualSettings[]>("/site-visuals/"),

  saveSiteBanner: (image: File) => {
    const form = new FormData()
    form.append("banner_image", image)

    return api<SiteVisualSettings>("/site-visuals/", {
      method: "POST",
      body: form,
    })
  },

  deleteSiteBanner: () =>
    api<SiteVisualSettings>("/site-visuals/", {
      method: "POST",
      body: { banner_image: null },
    }),
}

export const bookingApi = {
  slots: (p: { employeeId?: number; serviceId?: number; bookingId?: number; date: string }) =>
    api<{ slots: string[] }>(
      `/bookings/available-slots/?${query({
        employee_id: p.employeeId,
        service_id: p.serviceId,
        booking_id: p.bookingId,
        date: p.date,
      })}`,
    ),

  availableDays: (p: {
    serviceId?: number
    employeeId?: number | null
    bookingId?: number
    month: string
  }) =>
    api<AvailableDays>(
      `/bookings/available-days/?${query({
        service_id: p.serviceId,
        employee_id: p.employeeId,
        booking_id: p.bookingId,
        month: p.month,
      })}`,
    ),

  price: (serviceId: number, date: string) =>
    api<PriceQuote>(`/bookings/price/?${query({ service_id: serviceId, date })}`),

  reschedule: (id: number, date: string, start_time: string) =>
    api<Booking>(`/bookings/${id}/reschedule/`, {
      method: "POST",
      body: { date, start_time },
    }),

  review: (id: number, data: { rating: number; text: string; photos: File[] }) => {
    const form = new FormData()
    form.append("rating", String(data.rating))
    form.append("text", data.text)
    data.photos.forEach((photo) => form.append("photos", photo))
    return api<Booking>(`/bookings/${id}/review/`, { method: "POST", body: form })
  },

  upcomingClosures: () => api<Closure[]>("/bookings/closures/upcoming/"),

  create: (data: {
    employee: number
    service: number
    date: string
    start_time: string
    gift_code?: string
  }) => api<Booking>("/bookings/", { method: "POST", body: data }),

  createGuest: (data: {
    employee: number
    service: number
    date: string
    start_time: string
    guest_name: string
    guest_phone: string
  }) =>
    api<GuestBookingResult>("/bookings/guest/", {
      method: "POST",
      body: data,
      auth: false,
    }),

  my: () => api<Booking[]>("/bookings/my/"),

  cancel: (id: number) =>
    api<Booking>(`/bookings/${id}/cancel/`, { method: "POST" }),

  cancellationPolicy: () =>
    api<CancellationPolicy>("/bookings/cancellation-policy/"),

  downloadReceipt: (id: number) =>
    downloadFile(
      `/bookings/${id}/receipt/`,
      `allure-receipt-${String(id).padStart(6, "0")}.pdf`,
    ),
}

export interface CancellationPolicy {
  deadline_hours: number
}

export interface CabinetClient {
  id: number
  name: string
  visits: number
  phone: string
  note: string
  is_regular: boolean
}

export interface EmployeeCabinet {
  employee: string
  employee_photo: string | null
  today: string
  schedule: { day: string; start_time: string; end_time: string }[]
  bookings: Booking[]
  clients: CabinetClient[]
}

export const employeeApi = {
  cabinet: () => api<EmployeeCabinet>("/bookings/employee/"),

  trackTime: (bookingId: number) =>
    api<Booking>(`/bookings/${bookingId}/track-time/`, { method: "POST" }),

  saveNote: (clientId: number, note: string) =>
    api<AdminUser>(`/admin/users/${clientId}/`, {
      method: "PATCH",
      body: { note },
    }),
}

export interface AdminUser {
  id: number
  username: string
  first_name: string
  last_name: string
  email: string
  phone: string | null
  avatar: string | null
  is_staff: boolean
  is_regular: boolean | null
  is_candidate: boolean
  is_blocked: boolean | null
  blocked_reason: string | null
  blocked_at: string | null
  date_joined: string
  visits: number
  last_visit: string | null
  total_spent: string | null
  bonus_balance: number
  note: string | null
  master: string | null
}

export interface AdminBooking extends Booking {
  client_name: string
  client_is_regular: boolean | null
  client_is_blocked: boolean | null
  price: string | null
}

export const adminApi = {
  users: () => api<AdminUser[]>("/admin/users/"),

  bookings: (from: string, to: string) =>
    api<AdminBooking[]>(`/admin/bookings/?date_from=${from}&date_to=${to}`),

  counters: () => api<PanelCounters>("/admin/counters/"),

  todayStats: () => api<TodayStats>("/admin/stats/today/"),

  restoreService: (id: number) =>
    api<Service>(`/services/${id}/restore/`, { method: "POST" }),

  closureConflicts: (p: {
    date_from: string
    date_to: string
    open_time?: string | null
    close_time?: string | null
  }) => api<string[]>(`/admin/closures/conflicts/?${query(p)}`),

  setBookingStatus: (id: number, status: Booking["status"]) =>
    api<AdminBooking>(`/admin/bookings/${id}/`, {
      method: "PATCH",
      body: { status },
    }),

  load: (date: string) => api<SalonLoad>(`/admin/load/?date=${date}`),

  setCancellationPolicy: (data: CancellationPolicy) =>
    api<CancellationPolicy>("/bookings/cancellation-policy/", {
      method: "PATCH",
      body: data,
    }),

  bonus: (userId: number) =>
    api<BonusSummary>(`/admin/users/${userId}/bonus/`),

  addBonus: (userId: number, data: { amount: number; comment: string }) =>
    api<BonusSummary>(`/admin/users/${userId}/bonus/`, {
      method: "POST",
      body: data,
    }),

  deleteReviewPhoto: (reviewId: number, photoId: number) =>
    api<unknown>(`/admin/reviews/${reviewId}/photos/${photoId}/`, {
      method: "DELETE",
    }),
}

export interface SalonLoad {
  date: string
  hours: number[]
  load: number | null
  masters: {
    id: number
    name: string
    load: number | null
    cells: { hour: number; work: number; busy: number; blocked: number }[]
  }[]
}

export interface PopularServiceRow {
  service_id: number
  service_name: string
  bookings_count: number
  revenue: string
}

export const reportsApi = {
  popularServices: () => api<PopularServiceRow[]>("/bookings/reports/popular-services/"),
}

export interface Expense {
  id: number
  category: string
  amount: string
  date: string
  description: string
  created_at: string
}

export interface StockItem {
  id: number
  name: string
  category: "cosmetics" | "consumables"
  category_label: string
  quantity: number
  unit: string
  min_quantity: number
  is_low: boolean
}

export interface RevenueReportRow {
  period: string
  revenue: string
  expenses: string
  profit: string
}

export interface EmployeeWorkloadRow {
  employee_id: number
  employee_name: string
  bookings_count: number
  total_hours: number
  actual_hours: number
  total_revenue: string
}

export interface IncomeSummary {
  total_income: string
  bookings_count: number
}

export interface WeekdayRevenueRow {
  weekday: number
  name: string
  revenue: string
  bookings_count: number
}

interface DateRangeParams {
  date_from?: string
  date_to?: string
}

function toQueryString(params: object) {
  const entries = Object.entries(params).filter(([, v]) => v !== undefined) as [string, string][]
  const qs = new URLSearchParams(entries).toString()
  return qs ? `?${qs}` : ""
}

export const financeApi = {
  exportExcel: (params: DateRangeParams = {}) => {
    const period = [params.date_from, params.date_to].filter(Boolean).join("_") || "all"
    return downloadFile(`/finance/export/${toQueryString(params)}`, `allure-finance-${period}.xlsx`)
  },

  expenses: () => api<Expense[]>("/finance/expenses/"),

  createExpense: (data: Omit<Expense, "id" | "created_at">) =>
    api<Expense>("/finance/expenses/", { method: "POST", body: data }),

  updateExpense: (id: number, data: Partial<Omit<Expense, "id" | "created_at">>) =>
    api<Expense>(`/finance/expenses/${id}/`, { method: "PATCH", body: data }),

  deleteExpense: (id: number) =>
    api<void>(`/finance/expenses/${id}/`, { method: "DELETE" }),

  stock: () => api<StockItem[]>("/finance/stock/"),

  setStockQuantity: (id: number, quantity: number) =>
    api<StockItem>(`/finance/stock/${id}/`, {
      method: "PATCH",
      body: { quantity },
    }),

  incomeSummary: (params: DateRangeParams = {}) =>
    api<IncomeSummary>(`/finance/imcome-summary/${toQueryString(params)}`),

  revenueReport: (params: DateRangeParams & { group_by?: "day" | "week" | "month" } = {}) =>
    api<RevenueReportRow[]>(`/finance/revenue-report/${toQueryString(params)}`),

  employeeWorkload: (params: DateRangeParams = {}) =>
    api<EmployeeWorkloadRow[]>(`/finance/employee-workload/${toQueryString(params)}`),

  weekdayRevenue: () => api<WeekdayRevenueRow[]>("/finance/weekday-revenue/"),

  popularServices: (params: DateRangeParams = {}) =>
    api<PopularServicesReport>(`/finance/popular-services/${toQueryString(params)}`),

  cancellations: (params: DateRangeParams = {}) =>
    api<CancellationsReport>(`/finance/cancellations/${toQueryString(params)}`),
}

export interface PopularServiceRevenueRow {
  service_id: number
  service_name: string
  bookings_count: number
  revenue: string
  avg_check: string
  share_percent: number
}

export interface PopularServicesReport {
  date_from: string | null
  date_to: string | null
  total_revenue: string
  results: PopularServiceRevenueRow[]
}

export interface CancellationsReport {
  date_from: string | null
  date_to: string | null
  bookings_total: number
  cancelled_count: number
  cancel_rate: number
  lost_revenue: string
  by_service: {
    service_id: number
    service_name: string
    cancelled_count: number
    lost_revenue: string
  }[]
  by_employee: {
    employee_id: number
    employee_name: string
    cancelled_count: number
    lost_revenue: string
  }[]
}

export interface PanelCounters {
  pending_bookings: number
  new_reviews: number
  today_bookings: number
}

export interface TodayStats {
  date: string
  total: number
  by_status: Record<Booking["status"], number>
  expected_revenue: string
}

export interface Closure {
  name: string
  date_from: string
  date_to: string
  open_time: string | null
  close_time: string | null
}

export interface PublicReview {
  id: number
  rating: number
  text: string
  reply: string
  created_at: string
  author: string
  author_avatar: string | null
  employee_id: number
  employee_name: string
  service_name: string
  photos: ReviewPhoto[]
}

export interface PublicReviewsResponse {
  average: number | null
  count: number
  page?: number
  page_size?: number
  total_pages?: number
  next?: number | null
  previous?: number | null
  results: PublicReview[]
}

export interface ReviewPhoto {
  id: number
  url: string
}

export const reviewsApi = {
  list: (p: {
    employee?: number | null
    minRating?: number
    limit?: number
    page?: number
  } = {}) =>
    api<PublicReviewsResponse>(
      `/reviews/?${query({
        employee: p.employee,
        min_rating: p.minRating,
        limit: p.limit,
        page: p.page,
      })}`,
    ),
}

export interface Promotion {
  id: number
  name: string
  description: string
  discount_percent: number
  date_from: string
  date_to: string
  services: string[]
  is_current: boolean
}

export const promotionsApi = {
  current: () => api<Promotion[]>("/promotions/"),
}

export const supportApi = {
  sendBugReport: (data: { text: string; contact?: string }) =>
    api<{ id: number }>("/support/", {
      method: "POST",
      body: data,
      auth: false,
    }),
}

export interface GiftCertificate {
  id: number
  code: string
  amount: string
  balance: string
  recipient_name: string
  message: string
  is_paid: boolean
  valid_until: string
  created_at: string
  status: "pending" | "active" | "used" | "expired"
}

export const giftApi = {
  my: () => api<GiftCertificate[]>("/bookings/gift-certificates/"),

  order: (data: { amount: number; recipient_name: string; message: string }) =>
    api<GiftCertificate>("/bookings/gift-certificates/", {
      method: "POST",
      body: data,
    }),

  check: (code: string) =>
    api<{ code: string; balance: string; valid_until: string }>(
      `/bookings/gift-certificates/check/?${query({ code })}`,
    ),
}