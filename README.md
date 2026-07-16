# Mariana AI

AI-first organization design platform — infinite canvas specialized for org charts.

## Stack

- Next.js (App Router) + TypeScript
- Tailwind CSS
- React Flow (`@xyflow/react`)
- Zustand (persisted projects + undo/redo)
- Framer Motion / Lucide icons

## Run locally

```bash
cd mariana-ai
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Login with any email + password (local demo auth). Projects persist in `localStorage`.

## What's included (v0.1)

- Login → Projects dashboard → Infinite whiteboard
- Person / department / team cards with photos, tags, colors
- Orthogonal / straight / curved connectors
- Relationship styles (direct, dotted, shared leadership)
- Quick-add (`+` on hover), sidebar editing, search
- Undo / redo, auto-layout (Organize), spacing controls
- Minimap, pan / zoom, keyboard shortcuts
- Autosave to browser storage

## Next (from PRD)

- Real auth (Auth.js) + Postgres / Prisma
- Image storage (S3 / Supabase)
- Templates gallery, comments, frames
- True shared-leadership T-edges, export PNG/SVG/PDF
- Real-time collaboration + AI assistants
