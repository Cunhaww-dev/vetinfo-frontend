# VetInfo Frontend

## About

This is the web app of VetInfo, a digital medical record for vets and vet
students. It talks to the [vetinfo-backend](https://github.com/Cunhaww-dev/vetinfo-backend) API.

This version is the MVP. It runs on your machine, with the backend running
locally too.

## What you can do

- Create an account as a vet (with CRMV) or as a student. A student can add
  the CRMV later, from the user menu
- Add guardians (tutores), with phone, CPF and address
- Add patients, with species, breed, sex, birth date and microchip. A patient
  can have a guardian or not
- Add visits (atendimentos) to a patient, with vital signs and SOAP notes
- See the patient history and the last vital signs, with the body condition
  score (1 to 9)
- Prescribe medications in a visit, and see the ones in use in the patient page
- Add vaccines, in a visit or old ones. The home shows the next doses and the
  late ones
- Send attachments (PDF or image) to a visit, and add a photo to the patient
- Register the guardian consent for study, and revoke it
- Create a read only code for the guardian or for study. The person opens the
  record at `/s/:code`, without login, and you see each access
- Find the last patients you saw in the sidebar
- Search patients and guardians from anywhere with `Ctrl+K`
- See the weight chart of the patient, and the body condition score in the
  scale of the species (1 to 9 for dogs, cats and horses, 1 to 5 for the
  others)
- Print the prescription of a visit, with the CRMV
- Remind the guardian about a late vaccine on WhatsApp, and share a record
  with a QR code
- Delete a visit, medication, vaccine or attachment (soft delete: the data
  stays in the database)

Each user sees only their own data.

## Stack

- React 19 + Vite + TypeScript
- TanStack Router (file routes) and TanStack Query
- Tailwind CSS v4 + shadcn/ui
- React Hook Form + Zod
- Motion, Lucide icons, Nunito (headings) and Public Sans (text)
- `qrcode` for the QR code of the share page

## How to run

1. Start the backend on port 3334 (see the backend README). Run the seed too,
   because the species and breeds come from it
2. Check that the backend `.env` has
   `BETTER_AUTH_TRUSTED_ORIGINS=http://localhost:5173` (it is already in the
   backend `.env.example`)
3. Run `pnpm install`
4. Run `pnpm dev` and open http://localhost:5173

The front calls `/backend/...` and Vite sends it to `http://localhost:3334`.
So the browser sees one address only, and the login cookie works.

The port 5173 is fixed. If it is busy, Vite stops with an error, because the
backend only accepts login from this port.

## Scripts

| Script              | What it does                                                                            |
| ------------------- | --------------------------------------------------------------------------------------- |
| `pnpm dev`          | Runs the app                                                                            |
| `pnpm build`        | Checks the types and builds the app to `dist/`                                          |
| `pnpm typecheck`    | Checks the types                                                                        |
| `pnpm lint`         | Runs oxlint                                                                             |
| `pnpm format`       | Formats the code with Prettier                                                          |
| `pnpm format:check` | Checks the format without changing files                                                |
| `pnpm api:types`    | Creates `src/types/api.d.ts` from the backend OpenAPI file. The backend must be running |

## Screens

| Path                       | Screen                                               |
| -------------------------- | ---------------------------------------------------- |
| `/login` and `/register`   | Login and sign up                                    |
| `/`                        | Home, with quick actions and patients                |
| `/guardians`               | Guardian list                                        |
| `/guardians/new`           | New guardian                                         |
| `/guardians/:id`           | Guardian details and their patients                  |
| `/patients`                | Patient list                                         |
| `/patients/new`            | New patient                                          |
| `/patients/:id`            | Patient details and visit history                    |
| `/patients/:id/visits/new` | New visit                                            |
| `/visits/:id`              | Visit details, medications, vaccines and attachments |
| `/visits/:id/prescription` | Prescription, ready to print or save as PDF          |
| `/shares`                  | Share codes                                          |
| `/shares/new`              | New share code                                       |
| `/shares/:id`              | Code, link and access log                            |
| `/s` and `/s/:code`        | Public page to open a shared record (no login)       |

Guardians, patients and visits also have an `/edit` screen.

## Folders

```
src/
  routes/       one file per screen (TanStack Router)
  features/     one folder per backend module: api.ts, hooks.ts, components/
  components/   shared components, layout, svg illustrations and shadcn (ui/)
  lib/          api client, query client and helpers (format, masks)
  types/        types from the OpenAPI file and shared models
```

A feature does not import another feature. When a screen needs data from two
features (a patient form needs the guardians, for example), the route loads
both and passes the data as props. Shared code goes to `components/` or
`lib/`.

## Brand

The logo is in `src/components/logo-mark.tsx` (SVG, drawn from the official
logo) and `public/favicon.svg`. The colors come from it: teal (`brand-*`) for
the app, and amber (`amber-*`) for small warm details. The background is a
warm off-white, like the logo.

## Demo data

Run `pnpm db:seed:demo` in the backend and log in with `demo@vetinfo.dev` /
`vetinfo123`. It has 10 patients of different species.

## Notes

- The forms check the data before sending it, so the user sees the error
  early. But the backend is the source of the rules, it checks everything
  again
- The loaders use `queryClient.fetchQuery`, not `ensureQueryData`. After a
  save, `ensureQueryData` can return old data from the cache
- When you run the shadcn CLI, do not let it change `components/ui/button.tsx`.
  The button has our own style
- There are no tests yet. They come after the MVP, with Vitest
