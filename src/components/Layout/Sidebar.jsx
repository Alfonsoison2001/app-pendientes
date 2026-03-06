import { useState, useRef } from 'react'
import useStore from '../../store/useStore'

export default function Sidebar() {
  const projects = useStore((s) => s.projects)
  const activeProjectId = useStore((s) => s.activeProjectId)
  const setActiveProject = useStore((s) => s.setActiveProject)
  const addProject = useStore((s) => s.addProject)
  const renameProject = useStore((s) => s.renameProject)
  const deleteProject = useStore((s) => s.deleteProject)

  const [newName, setNewName] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editName, setEditName] = useState('')

  const handleAdd = () => {
    const name = newName.trim()
    if (!name) return
    addProject(name)
    setNewName('')
  }

  const startRename = (p) => {
    setEditingId(p.id)
    setEditName(p.name)
  }

  const handleRename = () => {
    if (editName.trim()) {
      renameProject(editingId, editName.trim())
    }
    setEditingId(null)
  }

  return (
    <aside className="w-64 bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-white flex flex-col h-screen shrink-0">
      {/* Logo / Brand */}
      <div className="px-5 pt-6 pb-5">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight text-white">Pendientes</h1>
            <p className="text-[10px] text-slate-400 font-medium tracking-wide uppercase">Seguimiento</p>
          </div>
        </div>
      </div>

      {/* Divider */}
      <div className="mx-5 h-px bg-gradient-to-r from-transparent via-slate-600 to-transparent" />

      {/* Project label */}
      <div className="px-5 pt-4 pb-2">
        <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest">Proyectos</span>
      </div>

      {/* Projects list */}
      <nav className="flex-1 overflow-y-auto px-3 space-y-1.5 pb-3">
        {projects.map((p) => (
          <div
            key={p.id}
            className={`group flex items-center rounded-xl px-3.5 py-2.5 cursor-pointer text-sm transition-all duration-200 ${
              activeProjectId === p.id
                ? 'bg-gradient-to-r from-blue-600/90 to-violet-600/90 text-white shadow-lg shadow-blue-500/20 scale-[1.02]'
                : 'hover:bg-white/[0.07] text-slate-300 hover:text-white'
            }`}
            onClick={() => setActiveProject(p.id)}
          >
            {editingId === p.id ? (
              <input
                className="bg-white/10 text-white text-sm rounded-lg px-2.5 py-1 w-full outline-none ring-1 ring-white/20 focus:ring-blue-400"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                onBlur={handleRename}
                onKeyDown={(e) => e.key === 'Enter' && handleRename()}
                autoFocus
                onClick={(e) => e.stopPropagation()}
              />
            ) : (
              <>
                <div className={`w-2 h-2 rounded-full mr-3 shrink-0 ${
                  activeProjectId === p.id ? 'bg-white shadow-sm' : 'bg-slate-600'
                }`} />
                <span className="truncate flex-1 font-medium">{p.name}</span>
                <div className="hidden group-hover:flex gap-1.5 ml-2 shrink-0">
                  <button
                    className="w-6 h-6 rounded-lg flex items-center justify-center text-white/40 hover:text-white hover:bg-white/10 text-xs transition-colors"
                    onClick={(e) => { e.stopPropagation(); startRename(p) }}
                    title="Renombrar"
                  >
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
                      <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
                    </svg>
                  </button>
                  <button
                    className="w-6 h-6 rounded-lg flex items-center justify-center text-white/40 hover:text-red-400 hover:bg-red-400/10 text-xs transition-colors"
                    onClick={(e) => {
                      e.stopPropagation()
                      if (confirm(`¿Eliminar proyecto "${p.name}"?`)) deleteProject(p.id)
                    }}
                    title="Eliminar"
                  >
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </>
            )}
          </div>
        ))}
      </nav>

      {/* Export / Import */}
      <div className="px-4 pt-3 border-t border-white/[0.06] flex gap-2">
        <button
          className="flex-1 bg-white/[0.07] hover:bg-white/[0.12] text-slate-300 hover:text-white text-xs rounded-xl px-3 py-2 font-medium transition-all flex items-center justify-center gap-1.5"
          onClick={() => {
            const state = useStore.getState()
            const data = {
              projects: state.projects,
              categories: state.categories,
              subcategories: state.subcategories,
              items: state.items,
              reviewDates: state.reviewDates,
              updates: state.updates,
              responsibles: state.responsibles,
            }
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
            const url = URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.href = url
            a.download = `pendientes-backup-${new Date().toISOString().slice(0, 10)}.json`
            a.click()
            URL.revokeObjectURL(url)
          }}
          title="Descargar respaldo de datos"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" />
          </svg>
          Exportar
        </button>
        <button
          className="flex-1 bg-white/[0.07] hover:bg-white/[0.12] text-slate-300 hover:text-white text-xs rounded-xl px-3 py-2 font-medium transition-all flex items-center justify-center gap-1.5"
          onClick={() => document.getElementById('import-file-input').click()}
          title="Restaurar datos desde respaldo"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12" />
          </svg>
          Importar
        </button>
        <input
          id="import-file-input"
          type="file"
          accept=".json"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (!file) return
            const reader = new FileReader()
            reader.onload = (ev) => {
              try {
                const data = JSON.parse(ev.target.result)
                if (!data.projects || !data.categories) {
                  alert('Archivo no valido. Debe ser un respaldo exportado desde esta app.')
                  return
                }
                if (!confirm('Esto reemplazara todos los datos actuales. Continuar?')) return
                useStore.setState({
                  projects: data.projects || [],
                  categories: data.categories || [],
                  subcategories: data.subcategories || [],
                  items: data.items || [],
                  reviewDates: data.reviewDates || [],
                  updates: data.updates || [],
                  responsibles: data.responsibles || [],
                  activeProjectId: data.projects?.[0]?.id || null,
                })
              } catch {
                alert('Error al leer el archivo. Asegurate de que sea un JSON valido.')
              }
            }
            reader.readAsText(file)
            e.target.value = ''
          }}
        />
      </div>

      {/* Add project */}
      <div className="p-4 border-t border-white/[0.06]">
        <div className="flex gap-2">
          <input
            className="flex-1 bg-white/[0.07] text-white text-sm rounded-xl px-3.5 py-2 placeholder-slate-500 outline-none focus:ring-2 focus:ring-blue-500/40 focus:bg-white/[0.1] transition-all"
            placeholder="Nuevo proyecto..."
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
          />
          <button
            className="bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white text-sm w-9 h-9 rounded-xl font-bold shadow-lg shadow-blue-500/20 transition-all hover:scale-105 flex items-center justify-center shrink-0"
            onClick={handleAdd}
          >
            +
          </button>
        </div>
      </div>
    </aside>
  )
}
