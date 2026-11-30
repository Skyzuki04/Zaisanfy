# Zaisanfy

Plataforma PropTech para buscar propiedades con recorridos 360 y una red de creativos (arquitectos y artistas 3D).
Proyecto de **Metodologías Ágiles · Universidad Tecmilenio**.

**Equipo:** Eduardo Rivera Crespo (Product Owner) · Ireri Guerrero Domínguez (Scrum Master) · Owen Iván Rojas Mendoza (Developer) · Minette Bibiana Hernández Velázquez (Developer) · Damián Medina Ibarra (Developer) · Luis Martínez del Campo (Developer) 

**Tablero Kanban:** Mendix Epics · proyecto "Zaisanfy" · alcance: Fase 1 (MVP) y Fase 2 (Growth).

---

## Estructura del repositorio

Un solo repositorio (monorepo) con las 3 apps de la "Tríada Desacoplada" del SRS:

| Carpeta | App | Tecnología | Fase |
|---|---|---|---|
| `apps/visitor` | Escaparate público (`www.zaisanfy.com`) | Next.js (SSR/ISR) | F1 y F2 |
| `apps/partner` | Consola de socios (`app.zaisanfy.com`) | Vite + React | F1 y F2 |
| `apps/admin` | Núcleo administrativo (`admin-core.zaisanfy.com`) | Vite + React | F3/F4 (RF-ADM-01 a 03) |
| `packages/schemas` | Esquemas Zod compartidos (modelo de datos) | TypeScript + Zod | F1 (DATA-01) |

Servicios: **Supabase** (base de datos, Auth y RLS) · **Cloudinary** (fotos y 360).

## Qué hace cada app

- **Escaparate** (`apps/visitor`): lo ve cualquiera, sin cuenta. Buscador, detalle con recorrido 360, muro de inspiración y perfiles de creativos.
  Con cuenta: Mi Lista, contactar al vendedor o agendar visita, pedir cotización a un creativo y Mis solicitudes.
  Aquí está el **registro único** (cliente, vendedor o creativo).
- **Consola de socios** (`apps/partner`): vendedores publican y administran propiedades (fotos, 360, estados); creativos editan su perfil y portafolio.
  Los dos atienden sus **Solicitudes**.
- Las dos apps usan la misma cuenta de Supabase y se pasan la sesión al cruzar de una a otra (ver [docs/flujos.md](docs/flujos.md)).
- **Núcleo administrativo** (`apps/admin`): solo el rol admin. Usuarios (roles, suspensión, impersonación), reportes antitrolls, SEO/GEO Score y métricas (ver [apps/admin/README.md](apps/admin/README.md)).

## Cómo correrlo

Requisitos: Node.js 20 o superior y Git.

```bash
npm install                 # instala las dependencias de todas las apps
cp .env.example apps/visitor/.env.local
cp .env.example apps/partner/.env
npm run dev:visitor         # Escaparate en http://localhost:3000
npm run dev:partner         # Consola de socios en http://localhost:5173
npm run build               # compila todas las apps (sirve para revisar antes de un PR)
```

### Variables de entorno

Están todas en [`.env.example`](.env.example). Las mínimas para correr en local:

| App | Archivo | Variables |
|---|---|---|
| Escaparate | `apps/visitor/.env.local` | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, `NEXT_PUBLIC_PARTNER_URL` |
| Consola | `apps/partner/.env` | `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_CLOUDINARY_CLOUD_NAME`, `VITE_CLOUDINARY_UPLOAD_PRESET`, `VITE_VISITOR_URL` |

La URL y la llave **anon** salen de Supabase → Project Settings → API. La llave `service_role` nunca va en el navegador.

## Base de datos (Supabase)

Las migraciones viven en [`supabase/migrations`](supabase/migrations) y se corren **en orden** en Supabase → SQL Editor → New query → pegar → Run.
Cada una tiene su prueba en [`supabase/tests`](supabase/tests): se corre igual, termina con un mensaje `… OK` y no deja datos (hace ROLLBACK).

| # | Migración | Qué crea | Prueba |
|---|---|---|---|
| 0001 | `0001_properties.sql` | ZAI-19 · tabla `properties` | — |
| 0002 | `0002_profiles_y_permisos.sql` | ZAI-20 · `profiles`, roles y RLS de propiedades | `0002_prueba_permisos.sql` → `ZAI-20 OK` |
| 0003 | `0003_creative_profiles.sql` | ZAI-27 · perfil público del creativo | `0003_prueba_perfiles.sql` → `ZAI-27 OK` |
| 0004 | `0004_creative_posts.sql` | ZAI-28 · portafolio (renders, planos, ideas) | `0004_prueba_portafolio.sql` → `ZAI-28 OK` |
| 0005 | `0005_bookmarks.sql` | ZAI-31 · Mi Lista | `0005_prueba_mi_lista.sql` → `ZAI-31 OK` |
| 0006 | `0006_contact_requests.sql` | ZAI-33 básico · solicitudes de visita y cotización | `0006_prueba_solicitudes.sql` → `ZAI-33 OK` |
| 0007 | `0007_upgrade_role.sql` | Mejora de cuenta: cliente → vendedor o creativo | `0007_prueba_mejora_de_cuenta.sql` → `MEJORA DE CUENTA OK` |
| 0008 | `0008_tercera_forma_normal.sql` | Modelo en 3FN: propiedades en columnas, `property_photos`, `post_images`, solicitudes sin datos copiados | `0008_prueba_3fn.sql` → `3FN OK` |
| 0009 | `0009_pagos.sql` | ZAI-32/34/36 · planes, suscripciones, pagos, créditos, leads y anuncios (solo base) | `0009_prueba_pagos.sql` → `PAGOS OK` |
| 0010 | `0010_anuncios.sql` | ZAI-36 · ADS-01: anuncio vigente en hora de México y solo con la propiedad publicada; `my_ad_stats()` | `0010_prueba_anuncios.sql` → `ANUNCIOS OK` |
| 0012 | `0012_isocronas.sql` | ZAI-38 · GEO-01: PostGIS, punto `geom` de cada propiedad (sale de `lat`/`lng`) y `properties_in_zone(zone)` para buscar dentro de una isocrona. La 0011 está apartada para Minette | `0012_prueba_isocronas.sql` → `ISOCRONAS OK` |
| 0013 | `0013_limite_publicaciones.sql` | Límite WIP del vendedor: no deja publicar más propiedades de las que permite su plan (Freemium 3, Pro 25, Enterprise sin límite). Error `ZA001`; `my_publish_quota()` para la Consola | `0013_prueba_limite_publicaciones.sql` → `LIMITE WIP OK` |
| 0014 | `0014_stripe.sql` | ZAI-32 · funciones del webhook de Stripe (alta/cambio/cancelación del plan, cobro mensual con sus créditos, sin duplicar) y `my_subscription()` | `0014_prueba_stripe.sql` → `STRIPE OK` |
| 0015 | `0015_paywall_leads.sql` | ZAI-33/34/35 · pay-wall: la cotización llega con el contacto oculto (el teléfono ya no se lee directo de la tabla); `unlock_lead_with_credit()`, desbloqueo pagado y `my_credit_history()` | `0015_prueba_paywall_leads.sql` → `PAYWALL OK` |
| 0016 | `0016_compra_anuncios.sql` | ZAI-36 · `ad_quote()` (precio y reglas) y alta del anuncio pagado desde el webhook | `0016_prueba_compra_anuncios.sql` → `COMPRA ANUNCIOS OK` |
| 0017 | `0017_fotografos.sql` | ZAI-39 · SRV-01: zona de trabajo del fotógrafo, `service_requests` (pedido → aceptado → en camino → terminado), solo un fotógrafo gana cada pedido; `nearby_services()` y avisos con Realtime | `0017_prueba_fotografos.sql` → `FOTOGRAFOS OK` |
| 0018 | `0018_reportes.sql` | ZAI-33 antitrolls · botón "Reportar" en propiedades y publicaciones; el admin oculta o descarta (`admin_reports()`, `resolve_report()`); lo ocultado no se puede re-publicar solo | `0018_prueba_reportes.sql` → `REPORTES OK` |
| 0019 | `0019_leads_vistos.sql` | ZAI-35 · `seen_at`: el lead se marca como visto al abrir la bandeja (`mark_inbox_seen()`) | `0019_prueba_leads_vistos.sql` → `LEADS VISTOS OK` |
| 0020 | `0020_mejoras_negocio.sql` | No deja pagar un anuncio encimado con otro (`ad_quote` con lugar) y cancela solo el pedido de fotógrafo vencido al pedir otro | `0020_prueba_mejoras_negocio.sql` → `MEJORAS OK` |

Pagos (Fase 3): cómo conectar Stripe y probarlo en [`docs/stripe.md`](docs/stripe.md).

Para correr **todas las pruebas de una vez**: [`supabase/tests/0000_todas_las_pruebas.sql`](supabase/tests/0000_todas_las_pruebas.sql) (termina con `TODAS LAS PRUEBAS OK`).
Las migraciones se corren **una sola vez**; las pruebas, cuantas veces quieras.

Para revisar qué hay en la base sin cambiar nada: [`supabase/inventario.sql`](supabase/inventario.sql) (marca cada objeto como OK, FALTA o SOBRA).
En Supabase → SQL Editor → Shared están guardadas **Todas_las_pruebas_SQL** e **Inventario**; las migraciones no se guardan ahí porque ya están aplicadas.

Datos de prueba para la demo: [`supabase/seed/0003_datos_de_prueba.sql`](supabase/seed/0003_datos_de_prueba.sql) carga 6 cuentas demo (`demo.*@zaisanfy.test`, sin contraseña), 8 propiedades con fotos y 360, portafolio, Mi Lista, solicitudes y un pedido de fotógrafo. Se puede correr varias veces sin duplicar.
Para quitarlos: [`supabase/seed/0004_borrar_datos_de_prueba.sql`](supabase/seed/0004_borrar_datos_de_prueba.sql) (borra solo esas cuentas y lo suyo).

Desde la 0008 la integración de Supabase con GitHub aplica sola cada migración nueva al unirla a `main` (chequeo "Supabase Preview"). Ya no se pegan a mano.

Una migración nueva se agrega con el siguiente número (`0010_…`), nunca editando una que ya se corrió.

## Por dónde empezar si eres de backend

1. [docs/flujos.md](docs/flujos.md): mapa por rol (visitante, cliente, vendedor, creativo, admin) con cada pantalla, botón, a dónde lleva
   y qué tabla o función de Supabase usa. Al final están los **pendientes de F3** (correo de aviso, captcha, Stripe y pay-wall, anuncios, verificación, moderación).
2. [docs/permisos.md](docs/permisos.md): roles, quién puede hacer qué, qué pide cuenta y qué pide verificación, y los candados contra abuso.
3. [docs/modelo-de-datos.md](docs/modelo-de-datos.md): diagrama entidad-relación (3FN) de todas las tablas, incluidas las de pagos, y qué datos se calculan.
4. Los issues `F3 · …` de GitHub: qué sigue, uno por tarea.
5. Las reglas viven en la base de datos (RLS y triggers), no solo en la app. Si algo se valida, se valida en SQL y se prueba en `supabase/tests`.

## Reglas del equipo

### Ramas
- `main` siempre debe funcionar. **Nadie sube cambios directo a `main`.**
- Cada tarjeta del tablero tiene su rama: `feature/ZAI-<número>-<descripcion-corta>`
  - Ejemplo: `feature/ZAI-19-modelo-de-datos`

### Commits
- Empiezan con el ID de la tarjeta y dicen qué se hizo, en presente:
  - `ZAI-19: crear tabla properties en Supabase`
  - `ZAI-21: agregar formulario de alta de propiedades`

### Pull Requests
1. Al terminar una tarjeta, se abre un Pull Request de la rama hacia `main`.
2. El PR menciona la tarjeta (`ZAI-xx`) y cómo probarla.
3. El equipo revisa la tarjeta contra sus criterios de aceptación.
4. Se hace merge y la tarjeta pasa a **Done** en el tablero.

### Definition of Done
Una tarjeta está terminada cuando:
- cumple sus criterios de aceptación,
- otra persona del equipo la revisó,
- su código está en `main` sin errores.

### Variables de entorno
- Las llaves van en `.env` (nunca en el código y nunca en GitHub).
- Si se agrega una variable nueva, también se agrega a `.env.example` sin el valor real.
