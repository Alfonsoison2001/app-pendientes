import { useState, useRef, useCallback, useMemo } from 'react'
import useStore from '../../store/useStore'
import { formatShortDate, todayISO } from '../../lib/dateUtils'
import CategoryGroup from './CategoryGroup'
import EditUpdateModal from '../Modals/EditUpdateModal'

export default function MatrixView() {
  const activeProjectId = useStore((s) => s.activeProjectId)
  const projects = useStore((s) => s.projects)
  const allCategories = useStore((s) => s.categories)
  const allReviewDates = useStore((s) => s.reviewDates)
  const allResponsibles = useStore((s) => s.responsibles)
  const addReviewDate = useStore((s) => s.addReviewDate)
  const deleteReviewDate = useStore((s) => s.deleteReviewDate)
  const addCategory = useStore((s) => s.addCategory)

  const project = useMemo(() => projects.find((p) => p.id === activeProjectId), [projects, activeProjectId])
  const categories = useMemo(() => allCategories.filter((c) => c.projectId === activeProjectId).sort((a, b) => a.sortOrder - b.sortOrder), [allCategories, activeProjectId])
  const reviewDates = useMemo(() => allReviewDates.filter((rd) => rd.projectId === activeProjectId).sort((a, b) => new Date(a.reviewDate) - new Date(b.reviewDate)), [allReviewDates, activeProjectId])
  const responsibles = useMemo(() => allResponsibles.filter((r) => r.projectId === activeProjectId), [allResponsibles, activeProjectId])

  const [editingCell, setEditingCell] = useState(null)
  const [filterResponsible, setFilterResponsible] = useState('')
  const [addingCategory, setAddingCategory] = useState(false)
  const [newCatName, setNewCatName] = useState('')
  const [newDateValue, setNewDateValue] = useState('')
  const [showDateInput, setShowDateInput] = useState(false)

  const scrollRef = useRef(null)
  const headerScrollRef = useRef(null)

  const handleBodyScroll = useCallback(() => {
    if (headerScrollRef.current && scrollRef.current) {
      headerScrollRef.current.scrollLeft = scrollRef.current.scrollLeft
    }
  }, [])

  const handleAddDate = () => {
    if (!newDateValue) return
    addReviewDate(activeProjectId, newDateValue)
    setNewDateValue('')
    setShowDateInput(false)
    setTimeout(() => {
      if (scrollRef.current) {
        scrollRef.current.scrollLeft = scrollRef.current.scrollWidth
      }
    }, 50)
  }

  const handleAddCategory = () => {
    const name = newCatName.trim()
    if (!name) return
    addCategory(activeProjectId, name)
    setNewCatName('')
    setAddingCategory(false)
  }

  if (!project) {
    return (
      <div className="flex-1 flex items-center justify-center text-gray-400">
        <div className="text-center">
          <p className="text-lg mb-2">Selecciona o crea un proyecto</p>
          <p className="text-sm">Usa el panel izquierdo para comenzar</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col min-w-0 h-screen">
      {/* Toolbar */}
      <div className="shrink-0 border-b border-gray-200 bg-white px-4 py-2 flex items-center gap-3 z-30">
        <h2 className="text-base font-bold text-gray-800 mr-4">{project.name}</h2>

        <select
          className="text-sm border border-gray-300 rounded px-2 py-1 outline-none focus:border-blue-400"
          value={filterResponsible}
          onChange={(e) => setFilterResponsible(e.target.value)}
        >
          <option value="">Todos los responsables</option>
          {responsibles.map((r) => (
            <option key={r.id} value={r.name}>{r.name}</option>
          ))}
        </select>

        <div className="flex-1" />

        {addingCategory ? (
          <div className="flex gap-1 items-center">
            <input
              className="text-sm border border-gray-300 rounded px-2 py-1 outline-none focus:border-blue-400"
              placeholder="Nombre categoría..."
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleAddCategory()
                if (e.key === 'Escape') setAddingCategory(false)
              }}
              autoFocus
            />
            <button className="text-xs text-blue-500 hover:text-blue-700" onClick={handleAddCategory}>✓</button>
            <button className="text-xs text-gray-400" onClick={() => setAddingCategory(false)}>✕</button>
          </div>
        ) : (
          <button
            className="text-sm text-blue-600 hover:text-blue-800 font-medium"
            onClick={() => setAddingCategory(true)}
          >
            + Categoría
          </button>
        )}

        {showDateInput ? (
          <div className="flex gap-1 items-center">
            <input
              type="date"
              className="text-sm border border-gray-300 rounded px-2 py-1 outline-none focus:border-blue-400"
              value={newDateValue}
              onChange={(e) => setNewDateValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleAddDate()
                if (e.key === 'Escape') setShowDateInput(false)
              }}
              autoFocus
            />
            <button className="text-xs text-blue-500 hover:text-blue-700" onClick={handleAddDate}>✓</button>
            <button className="text-xs text-gray-400" onClick={() => setShowDateInput(false)}>✕</button>
          </div>
        ) : (
          <button
            className="text-sm bg-blue-600 text-white rounded-md px-3 py-1.5 hover:bg-blue-700 font-medium"
            onClick={() => { setShowDateInput(true); setNewDateValue(todayISO()) }}
          >
            + Nueva Revisión
          </button>
        )}
      </div>

      {/* Matrix header (dates) */}
      <div className="shrink-0 flex border-b border-gray-300 bg-gray-50">
        <div className="w-[220px] shrink-0 sticky left-0 bg-gray-50 z-20 border-r border-gray-300 px-3 py-2">
          <span className="text-xs font-semibold text-gray-500 uppercase">Item</span>
        </div>
        <div className="flex overflow-hidden" ref={headerScrollRef}>
          {reviewDates.map((rd) => (
            <div
              key={rd.id}
              className="min-w-[180px] max-w-[220px] border-r border-gray-300 px-2 py-2 text-center group"
            >
              <span className="text-xs font-bold text-gray-700">{formatShortDate(rd.reviewDate)}</span>
              <button
                className="ml-1 opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-400 text-[10px] transition-opacity"
                onClick={() => {
                  if (confirm(`¿Eliminar revisión del ${rd.reviewDate}?`)) deleteReviewDate(rd.id)
                }}
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Matrix body */}
      <div
        className="flex-1 overflow-auto matrix-scroll"
        ref={scrollRef}
        onScroll={handleBodyScroll}
      >
        {categories.length === 0 && (
          <div className="p-8 text-center text-gray-400">
            <p className="mb-2">No hay categorías todavía</p>
            <p className="text-sm">Usa "+ Categoría" en la barra superior para agregar una</p>
          </div>
        )}

        {categories.map((cat, idx) => (
          <CategoryGroup
            key={cat.id}
            category={cat}
            catIndex={idx}
            reviewDates={reviewDates}
            onCellClick={(itemId, reviewDateId) => setEditingCell({ itemId, reviewDateId })}
            filterResponsible={filterResponsible}
          />
        ))}
      </div>

      {editingCell && (
        <EditUpdateModal
          itemId={editingCell.itemId}
          reviewDateId={editingCell.reviewDateId}
          onClose={() => setEditingCell(null)}
        />
      )}
    </div>
  )
}
