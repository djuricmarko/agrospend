# AgroSpend

An npm workspaces project with a `server` (Fastify) and a `web` (React + Vite) package.

## Getting started

Requires Node.js 24 or newer and a PostgreSQL server running locally.

```sh
npm install
cp server/.env.example server/.env
npm run db:setup     # creates the role and the dev and test databases
npm run db:migrate
npm run dev
```

- web: http://localhost:5173
- server: http://127.0.0.1:3000/api/health
- database check: http://127.0.0.1:3000/api/health/ready

In development Vite proxies `/api` requests to the server, so CORS is not needed.

Server settings live in `server/.env`. `DATABASE_URL` is required, `DATABASE_URL_TEST` is used by the
tests, and the other settings are optional.

## UI

[shadcn/ui](https://ui.shadcn.com) with the default theme (`base-nova` style, `neutral` colors) on
[Base UI](https://base-ui.com) primitives. **Styling uses CSS modules, not Tailwind.**

- `web/src/styles/theme.css`: theme variables, light and `.dark`
- `web/src/styles/globals.css`: base reset
- `web/src/components/ui`: components, each with its own `*.module.css`
- `web/src/layout`: app shell; sidebar links and breadcrumb titles come from `navigation.ts`

`shadcn add` writes Tailwind classes, so don't use it here. To add a component, print its source and
port the classes to a CSS module, using the existing components as a model:

```sh
npx shadcn@latest view https://ui.shadcn.com/r/styles/base-nova/input.json
```

Keep component styles inside `@layer components`. Styles outside a layer, such as a feature's CSS
module passed through `className`, then override them.

## Database

[Drizzle ORM](https://orm.drizzle.team) with the `pg` driver. Tables are defined in
`server/src/db/schema.ts`, routes query them through `app.db`, and column names are converted to
`snake_case`.

After changing the schema, run `npm run db:generate`, review the SQL in `server/drizzle`, commit it
and run `npm run db:migrate`.

`npm run db:seed` adds 1000 random expenses from the last two years to the development database.
Pass a number to add a different amount: `npm run db:seed -- 5000`. It never deletes rows.

`db:setup` connects as your OS user on localhost and needs permission to create roles and databases.
Use the `PGHOST`, `PGUSER` and `PGPASSWORD` variables to connect differently.

## Scripts

| Script                | Description                        |
| --------------------- | ---------------------------------- |
| `npm run dev`         | server and web in watch mode       |
| `npm run build`       | production build of both packages  |
| `npm start`           | run the built server               |
| `npm test`            | tests                              |
| `npm run check`       | format, lint, type check and tests |
| `npm run db:setup`    | create the role and databases      |
| `npm run db:generate` | create a migration from the schema |
| `npm run db:migrate`  | apply pending migrations           |
| `npm run db:seed`     | add random test expenses           |
| `npm run db:studio`   | browse the data in Drizzle Studio  |
