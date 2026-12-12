# Módulo: Dashboard

Panel principal de `/admin` orientado a **acción**: pendientes del día, bandeja, borradores, salud de contenido y analítica con rango seleccionable.

---

## 1. Ruta

`/admin` — `src/app/(admin)/admin/page.tsx`

Query params:
- `updated=true` — feedback tras marcar un mensaje como leído desde el dashboard

Carga en paralelo:
```ts
const [unreadMessages, unreadPreview] = await Promise.all([
  getUnreadMessagesCount(),
  getUnreadMessages(3),
]);
const [data, analytics] = await Promise.all([
  getDashboardData(unreadMessages),
  getAnalyticsSummary(30), // resumen; detalle en /admin/analytics
]);
```

---

## 2. Service (`features/dashboard/dashboard.service.ts`)

### Tipos principales
```ts
interface ContentStats { total; published; draft; archived }
interface AttentionItem { id; label; detail; href; tone: "alert"|"warn"|"info" }
interface DashboardRecentItem { id; title; status; href; date?; tags? }
interface DashboardData {
  projects / blogPosts: ContentStats
  experiences / education / certificates: number
  projectsWithoutImage: number
  profileIncomplete: boolean
  attention: AttentionItem[]
  draftProjects / draftPosts: DashboardRecentItem[]  // hasta 5
  recentProjects / recentPosts: DashboardRecentItem[] // hasta 5, href admin
}
```

### `getDashboardData(unreadMessages?)`
Agrega projects, blog, perfil (experiencias/edu/certs + `getAdminProfile`). Calcula stats, borradores, recientes con links a `/admin/proyectos` y `/admin/blog`, y la lista **Atención hoy** (mensajes, borradores, sin imagen, perfil incompleto).

---

## 3. Secciones renderizadas (orden)

| # | Sección | Componentes | Rol |
|---|---------|-------------|-----|
| 1 | Header | fecha + título + “Ver sitio” | Contexto del día |
| 2 | Operativo | `AttentionPanel`, `UnreadMessagesPanel`, borradores (`RecentList` ×2) | Qué hacer ahora |
| 3 | Contenido | `StatsCard` ×4, `StatusBar` ×2 | Proyectos, Blog, Mensajes, Perfil (exp+edu+cert) |
| 4 | Analítica (resumen) | `AnalyticsCards` 30d + link “Abrir analítica” | Detalle en [Analytics](./analytics.md) `/admin/analytics` |
| 5 | Recientes + acciones | `RecentList` ×2 + quick actions | Incluye deep-links `?new=1` y link a analítica |

### Acciones rápidas
Links reales de creación: `/admin/proyectos?new=1`, `/admin/blog?new=1` (abren el modal de create). También perfil y mensajes.

### Mensajes sin leer
Preview (nombre, email, extracto, fecha relativa) + Server Action `markMessageReadAction` con `redirectTo=/admin`.

---

## 4. Componentes (`features/dashboard/components/`)

| Componente | Rol |
|------------|-----|
| `StatsCard` | Contador con `Link` de Next + acento opcional |
| `StatusBar` | Barra proporcional draft/published/archived (+ label) |
| `RecentList` | Lista con estado, fecha relativa y link admin |
| `AttentionPanel` | Checklist de pendientes del día |
| `UnreadMessagesPanel` | Inbox compacto + marcar leído |
| `relative-date.ts` | Helper de fechas relativas en español |

---

## 5. Precisión de métricas

- El tracker **excluye sesiones admin**: cookies `sb-*` → no se envían eventos.
- Excluye `/admin/**` y rutas internas.
- Limitación: no filtra bots con JS; `uniqueVisitors` es del rango seleccionado.

## 6. Layout del admin

`(admin)/admin/layout.tsx`: `export const dynamic = "force-dynamic"`, guardia de auth, sidebar (incl. Analítica), ThemeToggle admin, sign-out, `AdminMobileNav`.

Services con `try/catch` usan `unstable_rethrow` para no tragar `DYNAMIC_SERVER_USAGE`.
