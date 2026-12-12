# Módulo: Analytics

Analítica first-party de visitas de página. Tabla: `page_views`.

---

## 1. Flujo completo

```
AnalyticsTracker (client, en root layout)
    │ genera/persiste UUID en localStorage ("portfolio_visitor_id")
    │ en cada cambio de pathname (excluye /admin y /_)
    ▼ navigator.sendBeacon (fallback fetch keepalive; delay 500ms en primera carga)
POST /api/analytics/track   { path, referrer, visitor_id }
    │ usa SUPABASE_SERVICE_ROLE_KEY si existe (si no, anon key)
    ▼
INSERT INTO page_views   (RLS: anon puede insertar)
    ▼
getAnalyticsSummary(rangeDays) agrega en el dashboard /admin
```

---

## 2. API route

`src/app/api/analytics/track/route.ts` — `force-dynamic`.

- Recibe JSON `{ path, referrer, visitor_id }`.
- Sin env de Supabase → responde `{ ok: true, note: "no config" }` sin insertar.
- Endpoint público (el middleware lo omite del refresh de sesión).

---

## 3. Tipos (`analytics.type.ts`)

```ts
type AnalyticsRange = 7 | 30 | 90

interface PageView         { id; path; referrer; visitorId?; createdAt }
interface DailyVisits      { date; visits; unique_visitors }
interface AnalyticsSummary {
    totalVisits: number;
    todayVisits: number;
    uniqueVisitors: number;          // únicos en el rango
    rangeDays: AnalyticsRange;
    periodVisits: number;            // visitas en el rango
    previousPeriodVisits: number;    // rango anterior del mismo tamaño
    dailyVisits: DailyVisits[];      // buckets diarios del rango
    topPages: { path; count }[];     // top 8 del rango
    topReferrers: { referrer; count }[];
    recentVisits: PageView[];        // últimas 10 globales
}

parseAnalyticsRange(value?) // default 30
```

---

## 4. Service (`analytics.service.ts`)

### `getAnalyticsSummary(rangeDays = 30)`
Queries paralelas sobre `page_views`:

1. Count total histórico.
2. Count de hoy.
3. Rows del rango actual (únicos + buckets diarios + `periodVisits`).
4. Count del periodo anterior (mismo tamaño, para deltas).
5. Paths del rango.
6. Referrers no vacíos del rango.
7. Últimas 10 visitas.

Agregación en JS. Sin Supabase → summary con ceros. UI del dashboard: `?range=7|30|90`.

---

## 5. Componentes (`features/analytics/components/`)

| Componente | Rol |
|------------|-----|
| `AnalyticsRangeSelector` | Links `7d / 30d / 90d` hacia `/admin?range=` |
| `AnalyticsCards` | Totales, hoy, únicos, periodo + sparkline/delta |
| `VisitsChart` | Barras CSS del rango; overlay visitas vs únicos |
| `WeeklyTrend` | Delta del periodo vs periodo anterior |
| `TopPagesTable` | Path + barras proporcionales (empty state) |
| `TopReferrers` | Lista de fuentes (empty state) |
| `RecentVisits` | Últimas visitas con path/referrer/fecha relativa |

---

## 6. Tracker cliente

`src/components/analytics/AnalyticsTracker.tsx` (client component montado en `src/app/layout.tsx`):

- Genera UUID v4 y lo guarda en `localStorage`.
- Escucha cambios de pathname con `usePathname()` + efecto.
- **No trackea** `/admin/**`, rutas internas `/_*`, ni **sesiones admin activas** (si existen cookies `sb-*` tu propio tráfico queda excluido de las métricas).
- Envío con `navigator.sendBeacon` para no bloquear la navegación.
