# Núcleo administrativo (App 3)

Back-office de Zaisanfy (`admin-core.zaisanfy.com`, en Vercel: `zaisanfy-admin.vercel.app`). Hecho con **Vite + React** (en lugar de Refine/Retool que proponía el SRS) para reusar los esquemas Zod de `packages/schemas` y la misma sesión de Supabase que las otras dos apps.

Solo entra el rol `admin`: la app revisa `profiles.role` al iniciar sesión y, además, cada función de la base vuelve a comprobarlo (RLS y funciones `security definer`), así que nadie se salta el permiso desde fuera.

## Pantallas

| Ruta | Qué hace | Requisito |
|---|---|---|
| `/usuarios` | Buscar usuarios, cambiar rol o suspender, y "ver como" (solo lectura) o "entrar como" un usuario (impersonación, Edge Function `admin-impersonate`) | RF-ADM-01 |
| `/reportes` | Reportes antitrolls: ocultar o descartar propiedades y publicaciones reportadas | ZAI-33 |
| `/seo` | SEO/GEO Score de 0 a 100 por propiedad y publicación, con lo que le falta | RF-ADM-02 |
| `/metricas` | Métricas generales de la plataforma | RF-ADM-03 |

## Cómo correrla

```bash
npm install                      # desde la raíz del repo
cp .env.example apps/admin/.env.local
npm run dev:admin                # http://localhost:5174
```

Variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_CLOUDINARY_CLOUD_NAME`, `VITE_CLOUDINARY_UPLOAD_PRESET` y, opcionales, `VITE_VISITOR_URL` y `VITE_TURNSTILE_SITE_KEY`.

Para entrar necesitas una cuenta con `role = 'admin'` en `profiles` (se asigna desde el SQL Editor de Supabase: `update profiles set role = 'admin' where id = '<uuid>';`). `vercel.json` manda `noindex` para que los buscadores no la indexen.
