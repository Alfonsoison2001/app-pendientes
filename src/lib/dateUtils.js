import { format, differenceInDays, parseISO, isValid } from 'date-fns'
import { es } from 'date-fns/locale'

export function formatReviewDate(dateStr) {
  const d = parseISO(dateStr)
  if (!isValid(d)) return dateStr
  return format(d, "d-MMM-yyyy", { locale: es })
}

export function formatShortDate(dateStr) {
  const d = parseISO(dateStr)
  if (!isValid(d)) return dateStr
  return format(d, "d-MMM", { locale: es })
}

export function getDeadlineColor(deadlineStr) {
  if (!deadlineStr) return null
  const deadline = parseISO(deadlineStr)
  if (!isValid(deadline)) return null
  const days = differenceInDays(deadline, new Date())
  if (days < 0) return 'red'
  if (days <= 7) return 'yellow'
  return 'green'
}

export function formatDeadline(deadlineStr) {
  if (!deadlineStr) return ''
  const d = parseISO(deadlineStr)
  if (!isValid(d)) return deadlineStr
  return format(d, "d-MMM", { locale: es })
}

export function todayISO() {
  return format(new Date(), 'yyyy-MM-dd')
}
