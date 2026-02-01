import { useState, useMemo } from 'react'
import useStore from '../../store/useStore'
import ItemRow from './ItemRow'

const catColors = [
  { bg: 'bg-blue-600', text: 'text-white' },
  { bg: 'bg-violet-600', text: 'text-white' },
  { bg: 'bg-teal-600', text: 'text-white' },
  { bg: 'bg-orange-500', text: 'text-white' },
  { bg: 'bg-pink-600', text: 'text-white' },
  { bg: 'bg-cyan-600', text: 'text-white' },
  { bg: 'bg-emerald-600', text: 'text-white' },
  { bg: 'bg-rose-600', text: 'text-white' },
  { bg: 'bg-indigo-600', text: 'text-white' },
  { bg: 'bg-amber-500', text: 'text-white' },
]

const subcatColors = [
  'text-blue-600 bg-blue-50 border-blue-200',
  'text-violet-600 bg-violet-50 border-violet-200',
  'text-teal-600 bg-teal-50 border-teal-200',
  'text-orange-600 bg-orange-50 border-orange-200',
  'text-pink-600 bg-pink-50 border-pink-200',
  'text-cyan-600 bg-cyan-50 border-cyan-200',
  'text-emerald-600 bg-emerald-50 border-emerald-200',
  'text-rose-600 bg-rose-50 border-rose-200',
]

export default function CategoryGroup({ category, reviewDates, onCellClick, filterResponsible, catIndex }) {
  const allSubcategories = useStore((s) => s.subcategories)
  const allItems = useStore((s) => s.items)
  const allUpdates = useStore((s) => s.updates)
  const addSubcategory = useStore((s) => s.addSubcategory)
  const deleteCategory = useStore((s) => s.deleteCategory)
  const deleteSubcategory = useStore((s) => s.deleteSubcategory)
  const addItem = useStore((s) => s.addItem)
  const deleteItem = useStore((s) => s.deleteItem)

  const subcategories = useMemo(() =>
    allSubcategories.filter((sc) => sc.categoryId === category.id).sort((a, b) => a.sortOrder - b.sortOrder),
    [allSubcategories, category.id]
  )

  const [collapsed, setCollapsed] = useState(false)
  const [addingSubcat, setAddingSubcat] = useState(false)
  const [newSubcatName, setNewSubcatName] = useState('')
  const [addingItemFor, setAddingItemFor] = useState(null)
  const [newItemName, setNewItemName] = useState('')

  const catColor = catColors[catIndex % catColors.length]

  const handleAddSubcat = () => {
    const name = newSubcatName.trim()
    if (!name) return
    addSubcategory(category.id, name)
    setNewSubcatName('')
    setAddingSubcat(false)
  }

  const handleAddItem = (subcatId) => {
    const name = newItemName.trim()
    if (!name) return
    addItem(subcatId, name)
    setNewItemName('')
    setAddingItemFor(null)
  }

  const lastRd = reviewDates.length > 0 ? reviewDates[reviewDates.length - 1] : null

  return (
    <div className="mb-1">
      {/* Category header */}
      <div className={`flex items-center sticky left-0 ${catColor.bg} px-3 py-2 z-20 shadow-sm rounded-xl mx-1 mt-1`}>
        <button
          className={`${catColor.text} opacity-80 hover:opacity-100 mr-2 text-xs transition-opacity`}
          onClick={() => setCollapsed(!collapsed)}
        >
          {collapsed ? '▶' : '▼'}
        </button>
        <span className={`text-xs font-bold ${catColor.text} uppercase tracking-wider flex-1`}>
          {category.name}
        </span>
        <div className="flex gap-2">
          <button
            className={`text-xs ${catColor.text} opacity-70 hover:opacity-100 font-medium`}
            onClick={() => setAddingSubcat(true)}
          >
            + Subcategoría
          </button>
          <button
            className={`text-xs ${catColor.text} opacity-50 hover:opacity-100`}
            onClick={() => {
              if (confirm(`¿Eliminar categoría "${category.name}" y todo su contenido?`)) deleteCategory(category.id)
            }}
          >
            ✕
          </button>
        </div>
      </div>

      {!collapsed && (
        <>
          {subcategories.map((subcat, subIdx) => {
            let subcatItems = allItems.filter((i) => i.subcategoryId === subcat.id).sort((a, b) => a.sortOrder - b.sortOrder)

            if (filterResponsible && lastRd) {
              subcatItems = subcatItems.filter((item) => {
                const update = allUpdates.find((u) => u.itemId === item.id && u.reviewDateId === lastRd.id)
                if (!update) return false
                const resps = update.responsibles?.length ? update.responsibles : (update.responsible ? [update.responsible] : [])
                return resps.includes(filterResponsible)
              })
            }

            if (filterResponsible && subcatItems.length === 0) return null

            const scColor = subcatColors[(catIndex + subIdx) % subcatColors.length]

            return (
              <div key={subcat.id}>
                {/* Subcategory header */}
                <div className={`flex items-center sticky left-0 border-l-[3px] ${scColor} px-3 py-2 z-20 mx-1 mt-1.5 rounded-lg`}>
                  <svg className="w-3 h-3 mr-2 opacity-50" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M2 6a2 2 0 012-2h4l2 2h4a2 2 0 012 2v1H8a3 3 0 00-3 3v1.5a1.5 1.5 0 01-3 0V6z" clipRule="evenodd" />
                    <path d="M6 12a2 2 0 012-2h8a2 2 0 012 2v2a2 2 0 01-2 2H2h2a2 2 0 002-2v-2z" />
                  </svg>
                  <span className="text-xs font-bold flex-1 uppercase tracking-wide">
                    {subcat.name}
                  </span>
                  <div className="flex gap-2">
                    <button
                      className="text-[10px] text-blue-500 hover:text-blue-700 font-medium"
                      onClick={() => { setAddingItemFor(subcat.id); setNewItemName('') }}
                    >
                      + Item
                    </button>
                    <button
                      className="text-[10px] text-gray-400 hover:text-red-400"
                      onClick={() => {
                        if (confirm(`¿Eliminar subcategoría "${subcat.name}"?`)) deleteSubcategory(subcat.id)
                      }}
                    >
                      ✕
                    </button>
                  </div>
                </div>

                {subcatItems.map((item) => (
                  <ItemRow
                    key={item.id}
                    item={item}
                    reviewDates={reviewDates}
                    onCellClick={onCellClick}
                    onDeleteItem={deleteItem}
                  />
                ))}

                {addingItemFor === subcat.id && (
                  <div className="flex items-center border-b border-gray-100 px-3 py-1.5">
                    <div className="w-[220px] shrink-0 flex gap-2">
                      <input
                        className="flex-1 text-sm border border-gray-300 rounded px-2 py-1 outline-none focus:border-blue-400"
                        placeholder="Nombre del item..."
                        value={newItemName}
                        onChange={(e) => setNewItemName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleAddItem(subcat.id)
                          if (e.key === 'Escape') setAddingItemFor(null)
                        }}
                        autoFocus
                      />
                      <button
                        className="text-xs text-blue-500 hover:text-blue-700 font-medium"
                        onClick={() => handleAddItem(subcat.id)}
                      >
                        ✓
                      </button>
                      <button
                        className="text-xs text-gray-400 hover:text-gray-600"
                        onClick={() => setAddingItemFor(null)}
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )
          })}

          {addingSubcat && (
            <div className="flex items-center sticky left-0 bg-gray-50 border-b border-gray-100 px-3 py-1.5">
              <input
                className="text-xs border border-gray-300 rounded px-2 py-1 outline-none focus:border-blue-400 ml-4"
                placeholder="Nombre subcategoría..."
                value={newSubcatName}
                onChange={(e) => setNewSubcatName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleAddSubcat()
                  if (e.key === 'Escape') setAddingSubcat(false)
                }}
                autoFocus
              />
              <button className="text-xs text-blue-500 hover:text-blue-700 ml-2" onClick={handleAddSubcat}>
                ✓
              </button>
              <button className="text-xs text-gray-400 hover:text-gray-600 ml-1" onClick={() => setAddingSubcat(false)}>
                ✕
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
