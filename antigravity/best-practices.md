# Buenas Prácticas — Aplicaciones Next.js de Bienes Raíces

Guía condensada de buenas prácticas, recomendaciones e ideas para construir plataformas inmobiliarias escalables y de alta calidad con Next.js.

---

## 🏗️ Arquitectura y Estructura

- Usar **App Router** (`/app`) con layouts anidados para compartir UI común (navbar, footer, filtros)
- Colocar código por característica: `/app/properties`, `/app/agents`, `/app/search`
- Estructura de carpetas clara: `/components`, `/features`, `/lib`, `/types`
- **Server Components por defecto** — agregar `"use client"` solo cuando sea necesario (estado, eventos, browser APIs)
- Route handlers (`/app/api`) delgados — lógica de negocio en `/lib/services`
- TypeScript estricto en todo el proyecto (`strict: true` en `tsconfig.json`)
- Variables de entorno validadas con `zod` al arrancar (`env.ts`)

---

## 🔍 Búsqueda y Filtros

- **Sincronizar filtros con la URL** (`useSearchParams` + `router.push`) para que sean compartibles y guardables como favoritos
- Debounce en inputs de texto y controles de mapa (300–500ms)
- **Full-text search** con `tsvector` de PostgreSQL o Algolia — nunca usar `LIKE '%term%'` en producción
- Filtros facetados: precio, m², tipo de propiedad, habitaciones, amenidades
- Paginación con cursor (keyset) en lugar de offset para datasets grandes
- Caché de resultados con `fetch` de Next.js + `revalidateTag()` al modificar listings

---

## 🗺️ Mapas y Geolocalización

- **Lazy-load de mapas** con `dynamic(() => import(...), { ssr: false })` — son pesados y no son SSR-friendly
- Clustering de marcadores con `supercluster` cuando hay muchos listings en pantalla
- Guardar coordenadas como geometría **PostGIS** (`ST_DWithin`, `ST_MakeEnvelope`) para queries de radio y bounding box
- Sincronizar viewport del mapa con la lista de resultados en tiempo real
- Usar **imágenes de mapa estáticas** (Mapbox Static API) en las tarjetas de propiedad en lugar de mapas interactivos

---

## 🖼️ Imágenes y Multimedia

- **Siempre usar `next/image`** con `width`/`height` explícitos o `fill` — WebP automático, lazy loading, srcsets responsivos
- CDN de imágenes: Cloudinary, Supabase Storage con transformaciones, o Vercel Image Optimization
- **Blurhash o LQIP** como placeholder mientras cargan las fotos de alta resolución
- `<Image priority />` en la imagen hero/primera foto del listing para mejorar LCP
- Validar uploads: tamaño máximo, formatos permitidos (JPEG, PNG, WebP), generar múltiples variantes de tamaño
- Tours virtuales 360° (Matterport, Kuula) con iframes lazy-loaded vía Intersection Observer

---

## ⚡ Rendimiento

- **`generateStaticParams`** para pre-renderizar listings populares; ISR (`revalidate`) para el resto
- **React Suspense** con `loading.tsx` para hacer streaming de datos lentos (calculadora, recomendados, estadísticas)
- Fetch paralelo con `Promise.all` para evitar waterfalls (detalles + agente + similares)
- Auditar bundle con `@next/bundle-analyzer` regularmente
- Reemplazar librerías pesadas: `moment.js` → `date-fns`, `lodash` → utilidades nativas
- Caché HTTP correcta: diferenciar rutas públicas (búsqueda) de privadas (favoritos, perfil)

---

## 🔐 Autenticación y Autorización

- Usar solución establecida: **Supabase Auth**, Auth.js (NextAuth v5) o Clerk
- Proteger rutas en **`middleware.ts`** — validar sesión antes de renderizar, no dentro del componente
- Roles claros: `comprador`, `agente/vendedor`, `admin`
- **Row Level Security (RLS)** en Supabase — seguridad a nivel de base de datos, no solo en la API
- Nunca exponer datos sensibles (contacto del vendedor, notas internas) en rutas públicas
- Tokens de sesión con rotación automática y expiración corta

---

## 💾 Base de Datos y Esquema

- Tablas principales: `properties`, `agents`, `inquiries`, `favorites`, `media`, `price_history`
- **Enums de base de datos** para estados: `draft`, `active`, `pending`, `sold`, `rented`
- Índices en columnas frecuentes: `price`, `status`, `type`, `agent_id`, `created_at`, coordenadas
- **Soft-delete** con `deleted_at` — nunca borrar listings permanentemente
- Audit log de cambios: quién cambió qué y cuándo (requerido en mercados regulados)
- Tipos TypeScript generados desde el schema (`supabase gen types typescript`)
- Migrations versionadas en control de versiones — nunca cambios manuales en producción

---

## 📋 Gestión de Listings

- Editor de texto enriquecido con **Tiptap** o Lexical para descripción de propiedades
- Formulario de creación multi-paso: info básica → multimedia → ubicación → precio → publicar
- **Auto-guardado de borradores** con debounce para que los agentes no pierdan trabajo
- Flujo de estados: `borrador → activo → en negociación → vendido/rentado`
- Validar y geocodificar dirección al guardar — almacenar dirección normalizada + coordenadas
- **IA para descripciones**: integrar Gemini u OpenAI para generar textos de venta a partir de atributos

---

## 💬 Comunicación y Leads

- Formulario de contacto por listing — capturar intención ligada a la propiedad específica
- Notificaciones de leads al agente en tiempo real (Resend, SendGrid)
- Chat comprador↔agente con **Supabase Realtime** o Pusher
- **Rate limiting** en formularios de contacto para evitar spam (Upstash Redis)
- Integración con CRMs (HubSpot, Pipedrive) vía webhooks
- Dashboard del agente con métricas: vistas del listing, tasa de inquiries, tiempo promedio de venta

---

## 💰 Herramientas Financieras

- **Calculadora de hipoteca** client-side: precio, enganche, tasa de interés, plazo → pago mensual y total de intereses
- Formateo de moneda con `Intl.NumberFormat` — nunca hardcodear símbolos de moneda
- Estimador de mensualidad accesible desde la página de cada propiedad
- Comparador de costos: precio de venta vs renta mensual equivalente

---

## 📊 SEO y Analytics

- `generateMetadata()` dinámico por listing: tipo, ciudad, precio en `<title>` y `<meta description>`
- **JSON-LD** con schema `RealEstateListing` de schema.org en cada página de propiedad
- Open Graph y Twitter Cards para previews ricos al compartir en redes sociales
- URLs canónicas en páginas filtradas/paginadas para evitar contenido duplicado
- Sitemap dinámico (`next-sitemap`) con todos los listings activos
- Monitoreo de **Core Web Vitals**: LCP, CLS, FID por página (Vercel Analytics)
- Tracking de eventos clave: vista de listing, galería abierta, formulario enviado, teléfono revelado

---

## ♿ Accesibilidad

- `alt` descriptivo en todas las imágenes de propiedades
- Filtros de búsqueda navegables con teclado (sliders de precio, dropdowns, controles de mapa)
- `aria-label` en marcadores de mapa, botones de favorito, navegación de galería
- Contraste mínimo WCAG AA (4.5:1) en texto y badges de precio/estado
- Focus trap en modales (detalle de propiedad, formulario de contacto) + restaurar foco al cerrar

---

## 🧪 Testing

- **Vitest/Jest** para lógica de utilidades: calculadora de hipoteca, formateadores de precio, helpers de filtros
- **React Testing Library** para componentes: tarjetas de listing, panel de filtros, formulario de contacto
- **Playwright E2E** para flujos críticos: búsqueda → detalle → enviar inquiry → confirmación
- Probar **políticas RLS** de Supabase con `supabase.auth.setSession()` para simular roles
- Pruebas de regresión visual para tarjetas y galerías (Chromatic o screenshots de Playwright)

---

## 🚀 Despliegue y DevOps

- **Preview deployments** por rama (Vercel/Netlify) para revisión antes de merge
- Separación de entornos: `desarrollo` → `staging` → `producción`
- Migrations de BD versionadas — nunca cambios manuales directos en producción
- Rate limiting en todas las rutas públicas de la API — los datos inmobiliarios se scrapeán mucho
- Headers de **Content Security Policy (CSP)** especialmente con iframes de mapas y tours virtuales
- Endpoint de health check (`/api/health`) para monitoreo de uptime
- **Sentry** para monitoreo de errores en server y client

---

## 💡 Ideas y Diferenciadores

- **Recomendaciones con IA** basadas en historial de navegación y favoritos (similitud por embeddings)
- Widget de insights del vecindario: puntaje de caminabilidad, transporte, escuelas cercanas, índice de seguridad
- **Gráfica de historial de precios** por propiedad (Recharts, Chart.js)
- Alertas de búsquedas guardadas — notificar por email cuando hay nuevos listings que coincidan
- **Análisis Comparativo de Mercado (CMA)** — comparar precio vs propiedades similares vendidas
- Planos en 3D interactivos (Matterport, Floorplanner)
- **Modo oscuro** con variables CSS y `prefers-color-scheme`
- **PWA** con notificaciones push para bajas de precio en listings favoritos
- Soporte **i18n** con `next-intl` para mercados multilingües
- Calculadora de ROI para inversores (precio, renta estimada, gastos → rendimiento neto anual)

---

*Última actualización: Junio 2026*
