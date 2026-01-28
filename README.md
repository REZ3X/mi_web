# MI Web (Frontend)

✨ A Nuxt 3 frontend for the Management Inventaris application.

This repository contains the UI for managing departments, members, items and analytics. It integrates with the Laravel API (mi_api) and uses server-side rendering + client-side interaction via Nuxt 3 and $fetch.

---

## Quick start ✅

1. Install dependencies

```bash
pnpm install
```

2. Dev server

```bash
pnpm dev
```

3. Build and preview

```bash
pnpm build
pnpm preview
```

---

## Runtime configuration

Use `NUXT_PUBLIC_API_BASE` to point to the backend API base (defaults to `http://localhost:8000/api`):

```env
NUXT_PUBLIC_API_BASE=http://localhost:8000/api
```

In code we recommend using `useRuntimeConfig().public.apiBase` and include credentials on $fetch calls:

```ts
await $fetch(`${config.public.apiBase}/departments`, {
  credentials: "include",
});
```

> For local development we currently use cookie-based JWT auth — make sure the browser has the cookie from a successful login.

---

## Project structure (important files)

- `app/pages/` — pages (dashboard pages: departments, members, items, analytics)
  - `app/pages/dashboard/departments` — `index.vue`, `DepartmentModal.vue`
  - `app/pages/dashboard/members` — `index.vue`, `MemberModal.vue`
  - `app/pages/dashboard/items` — `index.vue`, `ItemModal.vue`
  - `app/pages/dashboard/analytics.vue` — analytics dashboard
- `app/layouts/dashboard.vue` — main authenticated layout (sidebar, header)
- `app/components/layout/Sidebar.vue` — sidebar with account info (reads auth store)
- `stores/auth.ts` — simple auth store handling user state and login/logout
- `nuxt.config.ts` — runtime config for `apiBase`

---

## UI / Components

Key components and responsibilities:

- DepartmentModal, MemberModal, ItemModal
  - Used for Create / Edit in modals
  - Perform client-side validation
  - Emit `saved` event with the created/updated entity
- Index page tables (departments/members/items)
  - Search (query), pagination, and per-row actions menu (Edit/Delete)
  - Action menus close on outside clicks
- Analytics page
  - Fetches status counts from `/api/analytics/status`

Accessibility & UX notes

- Modals trap clicks to avoid background interaction and close on overlay click
- Action menus are keyboard-focusable (improvements welcome)

---

## Features

- CRUD for Departments, Members, Items using modals
- Search & Pagination with page reset when query/perPage changes
- Authentication using API `/login` (cookie JWT) — frontend includes credentials on requests
- Analytics: aggregated item status counts

---

## How the front-end calls the API

- Uses `$fetch` with `credentials: 'include'` so cookie JWT is sent
- Default endpoints used in the code (hardcoded for now or use runtime config):
  - `GET ${apiBase}/departments`
  - `POST ${apiBase}/departments`
  - `PUT ${apiBase}/departments/:id`
  - `DELETE ${apiBase}/departments/:id`

Same for members and items endpoints.

Example usage (fetch departments):

```ts
const config = useRuntimeConfig();
const departments = await $fetch(`${config.public.apiBase}/departments`, {
  credentials: "include",
});
```

---

## Notes for contributors

- Please follow existing component patterns (modal for create/edit, emit `saved`, update local list optimistically)
- Run linters and formatters before commits

---

## Troubleshooting

- 500 errors: check the backend logs `mi_api/storage/logs/laravel.log`
- Empty lists: verify you ran migrations & seeders and you're logged in from the frontend (cookie present)

---

## Quick TODOs for future improvements

- Add better keyboard accessibility for dropdown menus
- Use runtime API base consistently and remove hardcoded URLs
- Add unit tests for components

---

Made with ❤️ — keep README concise and iteratively improve it as features grow.
