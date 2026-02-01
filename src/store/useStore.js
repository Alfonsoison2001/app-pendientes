import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { v4 as uuid } from 'uuid'

const useStore = create(
  persist(
    (set, get) => ({
      // ─── State ───
      projects: [],
      categories: [],
      subcategories: [],
      items: [],
      reviewDates: [],
      updates: [],
      responsibles: [],

      activeProjectId: null,

      // ─── Projects ───
      setActiveProject: (id) => set({ activeProjectId: id }),

      addProject: (name) => {
        const id = uuid()
        set((s) => ({
          projects: [...s.projects, { id, name, createdAt: Date.now(), sortOrder: s.projects.length }],
          activeProjectId: id,
        }))
        return id
      },

      renameProject: (id, name) =>
        set((s) => ({
          projects: s.projects.map((p) => (p.id === id ? { ...p, name } : p)),
        })),

      deleteProject: (id) =>
        set((s) => {
          const catIds = s.categories.filter((c) => c.projectId === id).map((c) => c.id)
          const subIds = s.subcategories.filter((sc) => catIds.includes(sc.categoryId)).map((sc) => sc.id)
          const itemIds = s.items.filter((i) => subIds.includes(i.subcategoryId)).map((i) => i.id)
          const rdIds = s.reviewDates.filter((rd) => rd.projectId === id).map((rd) => rd.id)
          return {
            projects: s.projects.filter((p) => p.id !== id),
            categories: s.categories.filter((c) => c.projectId !== id),
            subcategories: s.subcategories.filter((sc) => !catIds.includes(sc.categoryId)),
            items: s.items.filter((i) => !subIds.includes(i.subcategoryId)),
            reviewDates: s.reviewDates.filter((rd) => rd.projectId !== id),
            updates: s.updates.filter((u) => !itemIds.includes(u.itemId) && !rdIds.includes(u.reviewDateId)),
            responsibles: s.responsibles.filter((r) => r.projectId !== id),
            activeProjectId: s.activeProjectId === id ? (s.projects.find((p) => p.id !== id)?.id || null) : s.activeProjectId,
          }
        }),

      // ─── Categories ───
      addCategory: (projectId, name) => {
        const id = uuid()
        set((s) => ({
          categories: [...s.categories, { id, projectId, name, sortOrder: s.categories.filter((c) => c.projectId === projectId).length }],
        }))
        return id
      },

      renameCategory: (id, name) =>
        set((s) => ({
          categories: s.categories.map((c) => (c.id === id ? { ...c, name } : c)),
        })),

      deleteCategory: (id) =>
        set((s) => {
          const subIds = s.subcategories.filter((sc) => sc.categoryId === id).map((sc) => sc.id)
          const itemIds = s.items.filter((i) => subIds.includes(i.subcategoryId)).map((i) => i.id)
          return {
            categories: s.categories.filter((c) => c.id !== id),
            subcategories: s.subcategories.filter((sc) => sc.categoryId !== id),
            items: s.items.filter((i) => !subIds.includes(i.subcategoryId)),
            updates: s.updates.filter((u) => !itemIds.includes(u.itemId)),
          }
        }),

      // ─── Subcategories ───
      addSubcategory: (categoryId, name) => {
        const id = uuid()
        set((s) => ({
          subcategories: [...s.subcategories, { id, categoryId, name, sortOrder: s.subcategories.filter((sc) => sc.categoryId === categoryId).length }],
        }))
        return id
      },

      renameSubcategory: (id, name) =>
        set((s) => ({
          subcategories: s.subcategories.map((sc) => (sc.id === id ? { ...sc, name } : sc)),
        })),

      deleteSubcategory: (id) =>
        set((s) => {
          const itemIds = s.items.filter((i) => i.subcategoryId === id).map((i) => i.id)
          return {
            subcategories: s.subcategories.filter((sc) => sc.id !== id),
            items: s.items.filter((i) => i.subcategoryId !== id),
            updates: s.updates.filter((u) => !itemIds.includes(u.itemId)),
          }
        }),

      // ─── Items ───
      addItem: (subcategoryId, name, supplier = '') => {
        const id = uuid()
        set((s) => ({
          items: [...s.items, { id, subcategoryId, name, supplier, createdAt: Date.now(), sortOrder: s.items.filter((i) => i.subcategoryId === subcategoryId).length }],
        }))
        return id
      },

      updateItem: (id, data) =>
        set((s) => ({
          items: s.items.map((i) => (i.id === id ? { ...i, ...data } : i)),
        })),

      deleteItem: (id) =>
        set((s) => ({
          items: s.items.filter((i) => i.id !== id),
          updates: s.updates.filter((u) => u.itemId !== id),
        })),

      // ─── Review Dates ───
      addReviewDate: (projectId, reviewDate) => {
        const id = uuid()
        set((s) => ({
          reviewDates: [...s.reviewDates, { id, projectId, reviewDate, createdAt: Date.now() }],
        }))
        return id
      },

      deleteReviewDate: (id) =>
        set((s) => ({
          reviewDates: s.reviewDates.filter((rd) => rd.id !== id),
          updates: s.updates.filter((u) => u.reviewDateId !== id),
        })),

      // ─── Updates (cells) ───
      setUpdate: (itemId, reviewDateId, data) =>
        set((s) => {
          const existing = s.updates.find((u) => u.itemId === itemId && u.reviewDateId === reviewDateId)
          if (existing) {
            return {
              updates: s.updates.map((u) =>
                u.itemId === itemId && u.reviewDateId === reviewDateId ? { ...u, ...data } : u
              ),
            }
          }
          return {
            updates: [
              ...s.updates,
              { id: uuid(), itemId, reviewDateId, content: '', responsible: '', responsibles: [], deadline: null, budget: '', createdAt: Date.now(), ...data },
            ],
          }
        }),

      deleteUpdate: (itemId, reviewDateId) =>
        set((s) => ({
          updates: s.updates.filter((u) => !(u.itemId === itemId && u.reviewDateId === reviewDateId)),
        })),

      // ─── Responsibles ───
      addResponsible: (projectId, name) => {
        const state = get()
        const exists = state.responsibles.find((r) => r.projectId === projectId && r.name === name)
        if (exists) return exists.id
        const id = uuid()
        set((s) => ({
          responsibles: [...s.responsibles, { id, projectId, name }],
        }))
        return id
      },

      getProjectResponsibles: (projectId) => {
        return get().responsibles.filter((r) => r.projectId === projectId)
      },

      // ─── Selectors ───
      getProjectCategories: (projectId) => {
        return get().categories.filter((c) => c.projectId === projectId).sort((a, b) => a.sortOrder - b.sortOrder)
      },

      getCategorySubcategories: (categoryId) => {
        return get().subcategories.filter((sc) => sc.categoryId === categoryId).sort((a, b) => a.sortOrder - b.sortOrder)
      },

      getSubcategoryItems: (subcategoryId) => {
        return get().items.filter((i) => i.subcategoryId === subcategoryId).sort((a, b) => a.sortOrder - b.sortOrder)
      },

      getProjectReviewDates: (projectId) => {
        return get().reviewDates.filter((rd) => rd.projectId === projectId).sort((a, b) => new Date(a.reviewDate) - new Date(b.reviewDate))
      },

      getUpdate: (itemId, reviewDateId) => {
        return get().updates.find((u) => u.itemId === itemId && u.reviewDateId === reviewDateId)
      },
    }),
    {
      name: 'seguimiento-pendientes-storage',
    }
  )
)

export default useStore
