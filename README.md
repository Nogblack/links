# EnlaceBio — Página personal de enlaces

Aplicación personal estilo Linktree construida con **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS v4**, **shadcn/ui** y **Supabase** (Auth, PostgreSQL con Row Level Security y Storage), lista para desplegar en **Vercel**.

## Funcionalidades

- **Página principal directa (`/`)**: muestra tu perfil, avatar, bio, tema visual y botones de redes sociales con detección automática de íconos (X/Twitter, Discord, Twitch, YouTube, Instagram, TikTok, GitHub, Spotify, Kick, Steam, LinkedIn, Reddit, Telegram, WhatsApp y correo).
- **Ruta `/[username]`**: sigue funcionando con SEO dinámico (Open Graph).
- **Solo login (registro bloqueado)**: `/signup` redirige a `/login`, sin Google OAuth, y soporte de `ADMIN_EMAIL` en servidor para restringir el acceso a `/dashboard`.
- **Dashboard privado (`/dashboard`)**: CRUD de enlaces con **Drag & Drop** (`@dnd-kit`), vista previa móvil en vivo, subida de foto de perfil a Supabase Storage y métricas de clicks.
- **Contador de clicks real**: redirección en servidor vía `/r/[linkId]` con incremento atómico en PostgreSQL (`increment_link_clicks`).
- **Dark mode** y temas visuales personalizables.

## Configuración inicial

### 1. Variables de entorno

Basado en [`.env.example`](.env.example):

```env
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-anon-key
ADMIN_EMAIL=tu-correo@ejemplo.com
OWNER_USERNAME=tu-usuario
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### 2. Base de datos, RLS y Storage en Supabase

1. Ejecuta [`supabase/schema.sql`](supabase/schema.sql) en **Supabase Dashboard > SQL Editor**.
2. Crea tu usuario una sola vez en **Supabase Dashboard > Authentication > Users > Add user**.
3. Bloquea el registro público en **Supabase Dashboard > Authentication > Sign In / Providers** desactivando **Allow new users to sign up**.

### 3. Desarrollo local

```bash
npm install
npm run dev
```

Abre `http://localhost:3000` para ver tu página y `http://localhost:3000/login` para administrar tus enlaces.

### 4. Despliegue en Vercel

1. Sube el proyecto a GitHub.
2. Importa el repositorio en **Vercel**.
3. Agrega las variables de entorno (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `ADMIN_EMAIL`, `OWNER_USERNAME` y `NEXT_PUBLIC_SITE_URL`).
4. Despliega.
