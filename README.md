# EnlaceBio — Link in Bio estilo Linktree

Aplicación web full-stack construida con **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS v4**, **shadcn/ui** y **Supabase** (Auth, PostgreSQL con Row Level Security y Storage), lista para desplegar en **Vercel**.

## Funcionalidades

- **Página pública dinámica (`/[username]`)** con avatar, nombre, biografía, tema visual personalizable, compartir nativo y SEO dinámico (Open Graph).
- **Dashboard privado (`/dashboard`)** protegido por middleware de Supabase Auth (`@supabase/ssr`).
- **CRUD de enlaces con Drag & Drop (`@dnd-kit`)** y vista previa móvil en tiempo real.
- **Autenticación con Supabase Auth**: Email/Contraseña y botón opcional de Google OAuth (`/auth/callback`).
- **Subida de avatar** a Supabase Storage (bucket `avatars`) con validación de tipo y tamaño (máximo 2 MB).
- **Contador de clicks real** mediante Route Handler (`/r/[linkId]`) que ejecuta la función RPC atómica `increment_link_clicks` en PostgreSQL antes de redirigir (`307`).
- **Dark mode** con `next-themes` y diseño responsivo.

## Configuración inicial

### 1. Variables de entorno

Ya puedes usar `.env` o `.env.local` tomando como base [`.env.example`](.env.example):

```env
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-anon-key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### 2. Base de datos, RLS y Storage en Supabase

1. Abre tu proyecto en **Supabase Dashboard > SQL Editor**.
2. Pega y ejecuta el contenido completo de [`supabase/schema.sql`](supabase/schema.sql).

Esto creará:
- Tablas `public.profiles` y `public.links` con validaciones y **Row Level Security (RLS)**.
- Triggers `handle_new_user` (creación automática de perfil al registrarse) y `handle_updated_at`.
- Función RPC atómica `public.increment_link_clicks(uuid)` (`SECURITY DEFINER`).
- Bucket público `avatars` y políticas de Storage por carpeta de usuario (`auth.uid()`).

### 3. Google OAuth (opcional)

1. En **Supabase Dashboard > Authentication > Providers > Google**, habilita Google y agrega tus credenciales de Google Cloud Console.
2. En **Authentication > URL Configuration**, agrega:
   - `http://localhost:3000/auth/callback` (desarrollo)
   - `https://tu-dominio.vercel.app/auth/callback` (producción)

### 4. Desarrollo local

```bash
npm install
npm run dev
```

Abre `http://localhost:3000`.

### 5. Despliegue en Vercel

1. Sube el proyecto a GitHub/GitLab/Bitbucket (verifica que `.env` esté ignorado por Git).
2. Importa el repositorio en **Vercel**.
3. Configura las variables de entorno: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` y `NEXT_PUBLIC_SITE_URL`.
4. Despliega.
