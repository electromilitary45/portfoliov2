# Módulo: Analytics

Analítica first-party: pageviews enriquecidos + eventos de engagement. UI dedicada en `/admin/analytics`.

---

## 1. Flujo completo

```
AnalyticsTracker (client, root layout)
    │ visitor_id (localStorage) + session_id (sessionStorage)
    │ UTM de la sesión, device hint, webdriver flag
    ├─ pageview ──► POST /api/analytics/track  ──► page_views
    │                 (+ UA parse, country Vercel, is_bot)
    └─ scroll / time / outbound ──► POST /api/analytics/event ──► analytics_events

getAnalyticsSummary(range)  → /admin + /admin/analytics
getPageViewCount(path)      → /blog/[slug] ("N lecturas")
```

---

## 2. APIs

| Ruta | Rol |
|------|-----|
| `POST /api/analytics/track` | Insert pageview enriquecido (`force-dynamic`) |
| `POST /api/analytics/event` | Insert `scroll_depth` \| `engagement_time` \| `outbound_click` |

Ambas usan `SUPABASE_SERVICE_ROLE_KEY` (fallback anon). Middleware omite `/api/analytics/**` del refresh de sesión.

Helpers: `src/lib/analytics/ua.ts` (parse UA, bot list, clamp), `src/lib/analytics/supabase-admin.ts`.

---

## 3. Captura cliente (`AnalyticsTracker`)

- Excluye `/admin/**`, `/_*`, cookies `sb-*`.
- Pageview: path, referrer, visitor_id, session_id, UTMs, device hint, `is_bot`.
- Engagement por path:
  - `scroll_depth` en umbrales 25/50/75/100
  - `engagement_time` (segundos activos) en `visibilitychange` / `pagehide`
  - `outbound_click` en anchors externos o `target=_blank`

---

## 4. Tipos (`analytics.type.ts`)

```ts
type AnalyticsRange = 7 | 30 | 90
interface AnalyticsSummary {
  totalVisits, todayVisits, uniqueVisitors
  sessions, bounceRate, avgEngagementSeconds, avgScrollDepth
  rangeDays, periodVisits, previousPeriodVisits
  dailyVisits, topPages, topReferrers
  topDevices, topCountries, topUtmSources, topOutbound
  recentVisits  // con device/country/browser
}
```

---

## 5. Service

### `getAnalyticsSummary(rangeDays = 30)`
Filtra `is_bot = false`. Agrega pageviews del rango + eventos. Calcula sesiones/bounce, tops y engagement medio.

### `getPageViewCount(path)`
Count exacto no-bot para una ruta (lecturas de blog).

---

## 6. UI

| Superficie | Contenido |
|------------|-----------|
| `/admin/analytics` | Página completa: cards, engagement, chart, UTM/devices/countries/outbound, recent |
| `/admin` | Resumen 30d + link “Abrir analítica” |
| `/blog/[slug]` | Meta “N lecturas” si count > 0 |

Componentes: `AnalyticsCards`, `AnalyticsRangeSelector` (`basePath`), `EngagementStats`, `NamedCountList`, `VisitsChart`, `WeeklyTrend`, `TopPagesTable`, `TopReferrers`, `RecentVisits`.

Nav admin: ítem **Analítica** → `/admin/analytics`.

---

## 7. Privacidad

- No se guarda IP en claro.
- País solo si existe header `x-vercel-ip-country`.
- UA se reduce a device/os/browser; no se persiste el string completo.
