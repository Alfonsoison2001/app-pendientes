# CLAUDE.md - Sistema de Seguimiento de Pendientes de Construcción

## Resumen del Proyecto

Aplicación web para dar seguimiento a pendientes en proyectos de construcción. Visualiza la evolución de cada item a través del tiempo en una **matriz temporal** donde las filas son items (agrupados por categoría/subcategoría) y las columnas son fechas de revisión.

**Usuario**: Un solo usuario (Alfonso), sin autenticación requerida.
**Dispositivo principal**: Computadora de escritorio.

---

## Concepto Visual

La interfaz principal es una matriz/tabla con esta estructura:

```
                    │ 3-Ene           │ 10-Ene          │ 18-Ene          │ 25-Ene         │
────────────────────┼─────────────────┼─────────────────┼─────────────────┼────────────────┤
ACABADOS > Pisos    │                 │                 │                 │                │
────────────────────┼─────────────────┼─────────────────┼─────────────────┼────────────────┤
  Mármol vestíbulo  │ Se solicitó     │ Arq. aprobó     │ Se cotizó $45k  │ Pend. firma    │
                    │ 👤 Juan  🎯8-Ene│ 👤 Arq.  🎯15-Ene│ 👤 Prov  🎯20-Ene│ 👤 Alf  🎯30🔴 │
────────────────────┼─────────────────┼─────────────────┼─────────────────┼────────────────┤
  Piso terraza      │ Elegir material │ Elegir material │ Se definió deck │ Cotizando      │
                    │ 👤 Alf   🎯10-Ene│ 👤 Alf   🎯10-Ene│ 👤 Alf   🎯22-Ene│ 👤 Maderas 🎯5F│
────────────────────┼─────────────────┼─────────────────┼─────────────────┼────────────────┤
ACABADOS > Muros    │                 │                 │                 │                │
────────────────────┼─────────────────┼─────────────────┼─────────────────┼────────────────┤
  Pintura interior  │ Definir paleta  │ Paleta aprobada │ Paleta aprobada │ Cotizado $12k  │
                    │ 👤 Diseño 🎯12-E│ 👤 Cliente 🎯18-E│ 👤 Cliente 🎯18-E│ 👤 Comex 🎯2Feb│
```

### Características de la visualización:
- **Eje X (columnas)**: Fechas de revisión, ordenadas cronológicamente de izquierda a derecha
- **Eje Y (filas)**: Items agrupados por Categoría > Subcategoría
- **Celdas**: Cada celda es un "cuadro de actualización"
- **Scroll horizontal**: Para navegar entre fechas cuando hay muchas columnas

---

## Estructura de Datos

### Proyectos
- La app maneja múltiples proyectos (ej: NAUKA, Roma Norte)
- Cada proyecto es un **tab** independiente
- Los proyectos se pueden crear, renombrar y eliminar desde la app

### Categorías y Subcategorías
- Cada proyecto tiene sus propias categorías (ej: Acabados, Instalaciones, Estructura)
- Cada categoría tiene subcategorías (ej: Acabados > Pisos, Acabados > Muros)
- Se deben poder agregar nuevas fácilmente (UI amigable, tipo autocompletado o selector con opción "agregar nueva")
- Precarga de listas comunes para construcción

### Items
- Cada item pertenece a una subcategoría
- El item tiene un nombre libre (ej: "Mármol vestíbulo", "Piso terraza")
- Opcionalmente puede tener un proveedor asignado

### Actualizaciones (Cuadros)
Cada cuadro/celda contiene:
- **Texto**: Descripción libre de la actualización (ej: "Se cotizó $45,000")
- **Responsable**: Quién debe atender esta etapa (ej: "Arq. López", "Proveedor")
- **Fecha de creación**: Se asigna automáticamente según la columna de fecha
- **Deadline**: Fecha límite para completar esta etapa
- **Color del deadline**: Semáforo automático basado en la fecha actual
  - 🟢 Verde: Faltan más de 7 días
  - 🟡 Amarillo: Faltan 7 días o menos
  - 🔴 Rojo: Vencido o vence hoy

### Responsables
- Lista de responsables que se va construyendo conforme se usan
- Autocompletado basado en responsables ya usados
- Se pueden agregar nuevos escribiendo directamente

---

## Flujo de Trabajo del Usuario

### 1. Sesión de Revisión
1. Alfonso abre el proyecto (tab)
2. Crea una **nueva columna de fecha** (ej: "25-Ene-2025")
3. La nueva columna aparece a la derecha
4. **Todos los items se pre-llenan automáticamente** con el contenido de la columna anterior (repetir último estado)
5. Alfonso va editando solo los items que tienen actualización

### 2. Agregar Nuevo Item
1. Click en "Agregar item" dentro de una subcategoría
2. Escribe el nombre del item
3. Opcionalmente asigna proveedor
4. El item aparece en la fila, con celdas vacías hasta la fecha actual

### 3. Editar una Celda
1. Click en cualquier celda
2. Modal o panel lateral con:
   - Campo de texto para la actualización
   - Selector de responsable (con autocompletado)
   - Date picker para el deadline
3. Guardar → se actualiza la celda

---

## Funcionalidades Requeridas

### Core
- [ ] CRUD de proyectos (tabs)
- [ ] CRUD de categorías por proyecto
- [ ] CRUD de subcategorías por categoría
- [ ] CRUD de items por subcategoría
- [ ] Crear nueva columna de fecha (sesión de revisión)
- [ ] Auto-propagar último estado a nueva columna
- [ ] Editar celdas individuales
- [ ] Color coding automático de deadlines (semáforo)

### Filtros
- [ ] Filtrar por responsable (mostrar solo items donde el responsable aparece en la última columna)

### Buscador
- [ ] Buscador de items por nombre (nice to have)

### Persistencia
- [ ] Guardar automáticamente (autosave)
- [ ] Los items completados NO se archivan, permanecen visibles

---

## Stack Técnico Sugerido

### Frontend
- **React** con Vite
- **Tailwind CSS** para estilos
- **Zustand** o **React Context** para estado (es un solo usuario, no necesita complejidad)
- **date-fns** para manejo de fechas

### Backend / Base de Datos
- **Supabase** (PostgreSQL + API automática)
  - Aprovecha el conocimiento previo de Alfonso con Supabase
  - Realtime para autosave
  - Fácil de hostear

### Hosting
- **Vercel** para el frontend

---

## Modelo de Base de Datos (Supabase/PostgreSQL)

```sql
-- Proyectos
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  sort_order INTEGER DEFAULT 0
);

-- Categorías
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  sort_order INTEGER DEFAULT 0
);

-- Subcategorías
CREATE TABLE subcategories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID REFERENCES categories(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  sort_order INTEGER DEFAULT 0
);

-- Items
CREATE TABLE items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subcategory_id UUID REFERENCES subcategories(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  supplier TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  sort_order INTEGER DEFAULT 0
);

-- Columnas de fecha (sesiones de revisión)
CREATE TABLE review_dates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  review_date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Actualizaciones (las celdas)
CREATE TABLE updates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  item_id UUID REFERENCES items(id) ON DELETE CASCADE,
  review_date_id UUID REFERENCES review_dates(id) ON DELETE CASCADE,
  content TEXT,
  responsible TEXT,
  deadline DATE,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(item_id, review_date_id)
);

-- Responsables (para autocompletado)
CREATE TABLE responsibles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  UNIQUE(project_id, name)
);
```

---

## Componentes UI Principales

```
App
├── Sidebar (lista de proyectos/tabs)
├── ProjectView
│   ├── Toolbar
│   │   ├── FilterByResponsible (dropdown)
│   │   ├── SearchBox (opcional)
│   │   └── AddReviewDateButton ("Nueva revisión")
│   ├── MatrixHeader (fila de fechas - scroll horizontal)
│   └── MatrixBody
│       └── CategoryGroup (colapsable)
│           ├── CategoryHeader ("ACABADOS")
│           └── SubcategoryGroup
│               ├── SubcategoryHeader ("Pisos")
│               └── ItemRow
│                   ├── ItemInfo (nombre, proveedor)
│                   └── UpdateCells (array de celdas por fecha)
│                       └── UpdateCell (cuadro individual)
└── EditUpdateModal (para editar contenido, responsable, deadline)
```

---

## Consideraciones de UX

1. **Scroll sincronizado**: El header de fechas debe scrollear horizontalmente junto con las celdas
2. **Columna fija**: La columna de items (izquierda) debe permanecer fija al hacer scroll horizontal
3. **Celdas compactas**: Mostrar texto truncado, expandir al hover o click
4. **Visual del semáforo**: Usar un pequeño badge/círculo de color junto al deadline
5. **Agregar items inline**: Permitir agregar items directamente en la lista, sin modales innecesarios
6. **Drag and drop** (nice to have): Para reordenar items, categorías, subcategorías

---

## Notas para el Desarrollo

- Empezar con un MVP: 1 proyecto hardcodeado, CRUD básico de items y actualizaciones
- Luego agregar: múltiples proyectos, filtros, auto-propagación
- El scroll horizontal con header fijo es el reto técnico principal
- Considerar virtualización si hay muchos items (react-window)

---

## Archivos Clave del Proyecto

```
/src
  /components
    /Layout
      Sidebar.jsx
      ProjectTabs.jsx
    /Matrix
      MatrixView.jsx
      MatrixHeader.jsx
      CategoryGroup.jsx
      ItemRow.jsx
      UpdateCell.jsx
    /Modals
      EditUpdateModal.jsx
      AddItemModal.jsx
    /UI
      Button.jsx
      Input.jsx
      Select.jsx
      DatePicker.jsx
      Badge.jsx
  /hooks
    useProjects.js
    useItems.js
    useUpdates.js
    useResponsibles.js
  /lib
    supabase.js
    dateUtils.js
  /store
    projectStore.js (si usamos Zustand)
  App.jsx
  main.jsx
```

---

## Comandos Útiles

```bash
# Crear proyecto
npm create vite@latest seguimiento-pendientes -- --template react

# Instalar dependencias
npm install @supabase/supabase-js tailwindcss date-fns zustand

# Iniciar desarrollo
npm run dev
```

---

## Contexto del Usuario

Alfonso trabaja en construcción y desarrollo inmobiliario. Maneja proyectos como NAUKA (desarrollo de lujo en Puerto Vallarta). Necesita dar seguimiento a cientos de items que pasan por múltiples etapas antes de llegar a un anticipo pagado. Actualmente usa Excel pero pierde visibilidad de fechas, responsables y deadlines.

El objetivo es tener una herramienta visual donde de un vistazo pueda ver:
- Qué items están atrasados (🔴)
- Quién es responsable de qué
- Cómo ha evolucionado cada pendiente a través del tiempo
