import { useMemo } from 'react'
import useStore from '../../store/useStore'
import { getDeadlineColor, formatDeadline } from '../../lib/dateUtils'

const deadlineStyles = {
  red: 'bg-red-100 text-red-700 border-red-300',
  yellow: 'bg-amber-100 text-amber-700 border-amber-300',
  green: 'bg-emerald-100 text-emerald-700 border-emerald-300',
}

const budgetStyles = {
  ppto: { label: 'PPTO', cls: 'bg-green-100 text-green-700 border-green-300' },
  parametrico: { label: 'Paramétrico', cls: 'bg-sky-100 text-sky-700 border-sky-300' },
  por_cotizar: { label: 'Por cotizar', cls: 'bg-orange-100 text-orange-700 border-orange-300' },
  cotizado: { label: 'Cotizado', cls: 'bg-emerald-100 text-emerald-700 border-emerald-300' },
}

const cardAccents = [
  { border: 'border-l-blue-400', bg: 'bg-blue-50/60' },
  { border: 'border-l-violet-400', bg: 'bg-violet-50/60' },
  { border: 'border-l-teal-400', bg: 'bg-teal-50/60' },
  { border: 'border-l-orange-400', bg: 'bg-orange-50/60' },
  { border: 'border-l-pink-400', bg: 'bg-pink-50/60' },
  { border: 'border-l-cyan-400', bg: 'bg-cyan-50/60' },
  { border: 'border-l-lime-400', bg: 'bg-lime-50/60' },
  { border: 'border-l-fuchsia-400', bg: 'bg-fuchsia-50/60' },
]

function hashStr(s) {
  let h = 0
  for (let i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0
  return Math.abs(h)
}

export default function UpdateCell({ itemId, reviewDateId, onClick }) {
  const allUpdates = useStore((s) => s.updates)
  const update = useMemo(
    () => allUpdates.find((u) => u.itemId === itemId && u.reviewDateId === reviewDateId),
    [allUpdates, itemId, reviewDateId]
  )

  const resps = update?.responsibles?.length ? update.responsibles : (update?.responsible ? [update.responsible] : [])
  const hasBudget = update?.budget && budgetStyles[update.budget]
  const hasContent = update?.content
  const hasDeadline = update?.deadline
  const isEmpty = !update || (!hasContent && resps.length === 0 && !hasDeadline && !hasBudget)

  if (isEmpty) {
    return (
      <div
        className="min-w-[190px] max-w-[220px] h-full border-r border-gray-100 px-2 py-2 cursor-pointer hover:bg-gray-50 transition-colors flex items-center justify-center"
        onClick={onClick}
      >
        <span className="text-gray-300 text-[11px] hover:text-blue-400 transition-colors">+ agregar</span>
      </div>
    )
  }

  const color = getDeadlineColor(update.deadline)
  const accent = cardAccents[hashStr(itemId) % cardAccents.length]
  const budgetInfo = hasBudget ? budgetStyles[update.budget] : null

  return (
    <div
      className="min-w-[190px] max-w-[220px] h-full border-r border-gray-100 px-2 py-2 cursor-pointer group/cell"
      onClick={onClick}
    >
      <div
        className={`${accent.bg} border border-gray-200 border-l-[3px] ${accent.border} rounded-xl px-3 py-2.5 shadow-sm group-hover/cell:shadow-md transition-all group-hover/cell:scale-[1.02] group-hover/cell:-translate-y-0.5`}
      >
        {/* Content */}
        {hasContent && (
          <p className="text-[12px] text-gray-700 leading-snug line-clamp-2 mb-2">
            {update.content}
          </p>
        )}

        {/* Pills */}
        <div className="flex flex-wrap gap-1">
          {/* Budget pill */}
          {budgetInfo && (
            <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold border shadow-sm ${budgetInfo.cls}`}>
              <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" />
              </svg>
              {budgetInfo.label}
            </span>
          )}

          {/* Responsible pills */}
          {resps.map((r) => (
            <span key={r} className="inline-flex items-center gap-1 bg-violet-100 text-violet-700 border border-violet-300 rounded-full px-2 py-0.5 text-[10px] font-semibold shadow-sm">
              <svg className="w-2.5 h-2.5" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" />
              </svg>
              <span className="truncate max-w-[60px]">{r}</span>
            </span>
          ))}

          {/* Deadline pill */}
          {hasDeadline && (
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold border shadow-sm ${
                color ? deadlineStyles[color] : 'bg-gray-100 text-gray-600 border-gray-300'
              }`}
            >
              <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <rect x="3" y="4" width="18" height="18" rx="2" />
                <path d="M16 2v4M8 2v4M3 10h18" />
              </svg>
              {formatDeadline(update.deadline)}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
