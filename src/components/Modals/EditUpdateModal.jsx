import { useState, useEffect, useRef, useMemo } from 'react'
import useStore from '../../store/useStore'

const BUDGET_OPTIONS = [
  { value: '', label: 'Sin definir' },
  { value: 'ppto', label: 'PPTO' },
  { value: 'parametrico', label: 'Paramétrico' },
  { value: 'por_cotizar', label: 'Por cotizar' },
  { value: 'cotizado', label: 'Cotizado' },
]

export default function EditUpdateModal({ itemId, reviewDateId, onClose }) {
  const allUpdates = useStore((s) => s.updates)
  const allItems = useStore((s) => s.items)
  const allReviewDates = useStore((s) => s.reviewDates)
  const allResponsibles = useStore((s) => s.responsibles)
  const activeProjectId = useStore((s) => s.activeProjectId)
  const setUpdate = useStore((s) => s.setUpdate)
  const deleteUpdate = useStore((s) => s.deleteUpdate)
  const addResponsible = useStore((s) => s.addResponsible)

  const update = useMemo(() => allUpdates.find((u) => u.itemId === itemId && u.reviewDateId === reviewDateId), [allUpdates, itemId, reviewDateId])
  const item = useMemo(() => allItems.find((i) => i.id === itemId), [allItems, itemId])
  const reviewDate = useMemo(() => allReviewDates.find((rd) => rd.id === reviewDateId), [allReviewDates, reviewDateId])
  const responsiblesList = useMemo(() => allResponsibles.filter((r) => r.projectId === activeProjectId), [allResponsibles, activeProjectId])

  // Support both old single `responsible` and new `responsibles` array
  const initResponsibles = () => {
    if (update?.responsibles?.length) return [...update.responsibles]
    if (update?.responsible) return [update.responsible]
    return []
  }

  const [content, setContent] = useState(update?.content || '')
  const [responsibles, setResponsibles] = useState(initResponsibles)
  const [newResp, setNewResp] = useState('')
  const [deadline, setDeadline] = useState(update?.deadline || '')
  const [budget, setBudget] = useState(update?.budget || '')
  const [showSuggestions, setShowSuggestions] = useState(false)

  const inputRef = useRef(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const handleAddResp = (name) => {
    const trimmed = name.trim()
    if (!trimmed || responsibles.includes(trimmed)) return
    setResponsibles([...responsibles, trimmed])
    setNewResp('')
    setShowSuggestions(false)
  }

  const handleRemoveResp = (name) => {
    setResponsibles(responsibles.filter((r) => r !== name))
  }

  const handleSave = () => {
    // Add any typed but not added responsible
    let finalResps = [...responsibles]
    if (newResp.trim() && !finalResps.includes(newResp.trim())) {
      finalResps.push(newResp.trim())
    }
    // Register all responsibles for autocomplete
    for (const r of finalResps) {
      addResponsible(activeProjectId, r)
    }
    setUpdate(itemId, reviewDateId, {
      content: content.trim(),
      responsible: finalResps[0] || '',
      responsibles: finalResps,
      deadline: deadline || null,
      budget,
    })
    onClose()
  }

  const handleDelete = () => {
    deleteUpdate(itemId, reviewDateId)
    onClose()
  }

  const filteredSuggestions = responsiblesList.filter(
    (r) => r.name.toLowerCase().includes(newResp.toLowerCase()) && !responsibles.includes(r.name)
  )

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center" onClick={onClose}>
      <div
        className="bg-white rounded-xl shadow-2xl w-full max-w-md mx-4 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-3 border-b border-gray-200 bg-gradient-to-r from-blue-600 to-violet-600">
          <h3 className="font-semibold text-white text-sm">{item?.name}</h3>
          <p className="text-xs text-white/70">{reviewDate?.reviewDate}</p>
        </div>

        {/* Body */}
        <div className="px-5 py-4 space-y-4">
          {/* Content */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Actualización</label>
            <textarea
              ref={inputRef}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400 resize-none"
              rows={3}
              placeholder="Descripción de la actualización..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
          </div>

          {/* Responsibles (multiple) */}
          <div className="relative">
            <label className="block text-xs font-semibold text-gray-600 mb-1">Responsables</label>
            {/* Tags */}
            {responsibles.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-2">
                {responsibles.map((r) => (
                  <span
                    key={r}
                    className="inline-flex items-center gap-1 bg-violet-100 text-violet-700 border border-violet-300 rounded-full px-2.5 py-0.5 text-xs font-medium"
                  >
                    {r}
                    <button
                      className="text-violet-400 hover:text-violet-700 ml-0.5"
                      onClick={() => handleRemoveResp(r)}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
            {/* Input */}
            <input
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400"
              placeholder="Agregar responsable..."
              value={newResp}
              onChange={(e) => { setNewResp(e.target.value); setShowSuggestions(true) }}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') { e.preventDefault(); handleAddResp(newResp) }
              }}
            />
            {showSuggestions && newResp && filteredSuggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-lg shadow-lg mt-1 max-h-32 overflow-y-auto z-10">
                {filteredSuggestions.map((r) => (
                  <button
                    key={r.id}
                    className="w-full text-left px-3 py-1.5 text-sm hover:bg-blue-50 text-gray-700"
                    onMouseDown={() => handleAddResp(r.name)}
                  >
                    {r.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Budget status */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Presupuesto</label>
            <div className="flex flex-wrap gap-2">
              {BUDGET_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  className={`px-3 py-1.5 text-xs font-medium rounded-full border transition-colors ${
                    budget === opt.value
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400 hover:text-blue-600'
                  }`}
                  onClick={() => setBudget(opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Deadline */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Fecha límite</label>
            <input
              type="date"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-gray-200 bg-gray-50 flex justify-between">
          <button
            className="text-xs text-red-500 hover:text-red-700 font-medium"
            onClick={handleDelete}
          >
            Limpiar celda
          </button>
          <div className="flex gap-2">
            <button
              className="px-4 py-1.5 text-sm text-gray-600 hover:text-gray-800 font-medium"
              onClick={onClose}
            >
              Cancelar
            </button>
            <button
              className="px-4 py-1.5 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold shadow-sm"
              onClick={handleSave}
            >
              Guardar
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
