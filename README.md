# VetInfo Frontend

## About

This is the web app of VetInfo, a digital medical record for vets and vet
students. It talks to the [vetinfo-backend](https://github.com/Cunhaww-dev/vetinfo-backend) API.

## Stack

- React 19 + Vite + TypeScript
- TanStack Router (file routes) and TanStack Query
- Tailwind CSS v4 + shadcn/ui
- React Hook Form + Zod
- Lucide icons and the Public Sans font

## How to run

1. Start the backend on port 3334 (see the backend README)
2. In the backend `.env`, add `BETTER_AUTH_TRUSTED_ORIGINS=http://localhost:5173`
3. Run `pnpm install`
4. Run `pnpm dev` and open http://localhost:5173

The front calls `/backend/...` and Vite sends it to `http://localhost:3334`.
So the browser sees one address only, and the login cookie works.

## Scripts

| Script           | What it does                                                                            |
| ---------------- | --------------------------------------------------------------------------------------- |
| `pnpm dev`       | Runs the app                                                                            |
| `pnpm typecheck` | Checks the types                                                                        |
| `pnpm format`    | Formats the code with Prettier                                                          |
| `pnpm api:types` | Creates `src/types/api.d.ts` from the backend OpenAPI file. The backend must be running |

## Folders

```
src/
  routes/       one file per screen (TanStack Router)
  features/     one folder per backend module: api.ts, hooks.ts, components/
  components/   shared components, layout, svg illustrations and shadcn (ui/)
  lib/          api client, query client and helpers
  types/        types from the OpenAPI file
```

A feature does not import another feature. Shared code goes to `components/`
or `lib/`.
