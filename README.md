# AgroSpend

An npm workspaces project with a `server` (Fastify) and a `web` (React + Vite) package.

## Getting started

Requires Node.js 24 or newer and a PostgreSQL server running locally.

```sh
npm install
cp server/.env.example server/.env
npm run db:setup     # creates the role and the dev and test databases
npm run db:migrate
npm run db:seed       # optional: the test user and random expenses
npm run dev
```

- web: http://localhost:5173
- server: http://127.0.0.1:3000/api/health
- database check: http://127.0.0.1:3000/api/health/ready

In development Vite proxies `/api` requests to the server, so CORS is not needed.

Server settings live in `server/.env`. `DATABASE_URL` is required, `DATABASE_URL_TEST` is used by the
tests, and the other settings are optional.

## Users

People register and log in with a username and a password. There is no email address, so a forgotten
password cannot be reset. Expenses, contracts and deliveries belong to the user who entered them.

- Passwords are stored as scrypt hashes, and usernames in lowercase.
- A login starts a session of 30 days in the `sessions` table. The browser keeps its token in an
  `httpOnly` cookie. With `NODE_ENV=production` (the default outside `npm run dev`) the cookie is
  `Secure`, so the site needs HTTPS.
- In `server/src/app.ts`, routes registered inside the protected scope answer 401 without a user.
  Their queries must filter by `userIdOf(request)`.

`npm run db:seed` creates the test user `anica` with the password `cincile123`. The migration that
added users also creates it when the database already has data, which then belongs to `anica`. The
password is public, so do not keep this user on a server that others can reach.

## Languages

The interface is in English and in Serbian (Latin script). The choice is stored in `users.language`, so
it follows the user to other browsers. Without a user, the login page uses the language last used in
the browser, or else the browser's own.

- `web/src/i18n/en.ts` and `sr.ts` hold the texts. A text that is missing in one is a type error.
- Components read texts with `t` and format numbers and dates with `format`, both from `useI18n()`.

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

`npm run db:seed` adds 1000 random expenses from the last two years to the test user `anica`.
Pass a number to add a different amount: `npm run db:seed -- 5000`. It never deletes rows.

`db:setup` connects as your OS user on localhost and needs permission to create roles and databases.
Use the `PGHOST`, `PGUSER` and `PGPASSWORD` variables to connect differently.

## Deployment

`deploy/` installs the app on one Ubuntu 24.04 server: Caddy serves the web build over HTTPS and passes
`/api` to the server, which uses PostgreSQL on the same machine.

1. Create the server with your SSH key and point the domain's `A` record to its IP address.
2. Prepare the server, once:

   ```sh
   scp -r deploy root@SERVER_IP:/root/
   ssh root@SERVER_IP bash /root/deploy/server-setup.sh agrospend.example.com
   ```

3. Install the app, and repeat this for every new version:

   ```sh
   deploy/deploy.sh root@SERVER_IP
   ```

Migrations run whenever the service starts. After changing a file in `deploy/`, repeat step 2.

- Logs: `journalctl -u agrospend -f`
- The database is dumped to `/var/backups/agrospend` every night and before each deployment, and dumps
  are kept for 14 days. They are on the same disk as the database, so also turn on the provider's
  backups or copy them elsewhere.
- Other projects can share the server. Each needs its own port, database and file in
  `/etc/caddy/sites`.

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
| `npm run db:seed`     | add a test user and expenses       |
| `npm run db:studio`   | browse the data in Drizzle Studio  |
