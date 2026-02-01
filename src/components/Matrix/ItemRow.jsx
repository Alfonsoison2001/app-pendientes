import useStore from '../../store/useStore'
import UpdateCell from './UpdateCell'

export default function ItemRow({ item, reviewDates, onCellClick, onDeleteItem }) {
  return (
    <div className="flex group/row mx-1 my-1 rounded-xl bg-white shadow-sm hover:shadow-md border border-gray-100 hover:border-gray-200 transition-all duration-200 overflow-hidden">
      {/* Fixed left column */}
      <div className="w-[220px] shrink-0 sticky left-0 bg-white z-10 border-r border-gray-200 px-3 py-2.5 flex items-center gap-2">
        <div className="w-1.5 h-1.5 rounded-full bg-gradient-to-br from-blue-400 to-violet-400 shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-[13px] font-semibold text-gray-700 truncate">{item.name}</p>
          {item.supplier && <p className="text-[10px] text-gray-400 truncate mt-0.5">{item.supplier}</p>}
        </div>
        <button
          className="opacity-0 group-hover/row:opacity-100 text-gray-300 hover:text-red-400 text-xs shrink-0 transition-opacity"
          onClick={() => {
            if (confirm(`¿Eliminar "${item.name}"?`)) onDeleteItem(item.id)
          }}
          title="Eliminar item"
        >
          ✕
        </button>
      </div>

      {/* Scrollable cells */}
      <div className="flex">
        {reviewDates.map((rd) => (
          <UpdateCell
            key={rd.id}
            itemId={item.id}
            reviewDateId={rd.id}
            onClick={() => onCellClick(item.id, rd.id)}
          />
        ))}
      </div>
    </div>
  )
}
