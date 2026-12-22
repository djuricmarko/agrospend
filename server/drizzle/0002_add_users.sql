CREATE TABLE "sessions" (
	"token_hash" text PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"expires_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "users_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"username" text NOT NULL,
	"password_hash" text NOT NULL,
	CONSTRAINT "users_username_unique" UNIQUE("username"),
	CONSTRAINT "users_username_format" CHECK ("users"."username" ~ '^[a-z0-9._-]{3,32}$')
);
--> statement-breakpoint
ALTER TABLE "deliveries" DROP CONSTRAINT "deliveries_contract_year_contracts_year_fk";
--> statement-breakpoint
DROP INDEX "deliveries_contract_year_index";--> statement-breakpoint
ALTER TABLE "contracts" ADD COLUMN "user_id" integer;--> statement-breakpoint
ALTER TABLE "deliveries" ADD COLUMN "user_id" integer;--> statement-breakpoint
ALTER TABLE "expenses" ADD COLUMN "user_id" integer;--> statement-breakpoint
-- Rows from before there were users go to the test account that `npm run db:seed` also uses.
-- A database without such rows does not get the account, because its password is public.
INSERT INTO "users" ("username", "password_hash")
SELECT 'anica', 'e1qBi9R54Ws2GoxccRhuNA==:VHC50BQq36qGcqi+XFVm41Ry/RKClEybyO9e3dspMjg='
WHERE EXISTS (SELECT FROM "expenses") OR EXISTS (SELECT FROM "contracts");--> statement-breakpoint
UPDATE "contracts" SET "user_id" = (SELECT "id" FROM "users" WHERE "username" = 'anica');--> statement-breakpoint
UPDATE "deliveries" SET "user_id" = (SELECT "id" FROM "users" WHERE "username" = 'anica');--> statement-breakpoint
UPDATE "expenses" SET "user_id" = (SELECT "id" FROM "users" WHERE "username" = 'anica');--> statement-breakpoint
ALTER TABLE "contracts" ALTER COLUMN "user_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "deliveries" ALTER COLUMN "user_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "expenses" ALTER COLUMN "user_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "contracts" DROP CONSTRAINT "contracts_pkey";--> statement-breakpoint
ALTER TABLE "contracts" ADD CONSTRAINT "contracts_user_id_year_pk" PRIMARY KEY("user_id","year");--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "sessions_user_id_index" ON "sessions" USING btree ("user_id");--> statement-breakpoint
ALTER TABLE "contracts" ADD CONSTRAINT "contracts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "deliveries" ADD CONSTRAINT "deliveries_user_id_contract_year_contracts_user_id_year_fk" FOREIGN KEY ("user_id","contract_year") REFERENCES "public"."contracts"("user_id","year") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "expenses" ADD CONSTRAINT "expenses_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "deliveries_user_id_contract_year_index" ON "deliveries" USING btree ("user_id","contract_year");--> statement-breakpoint
CREATE INDEX "expenses_user_id_date_index" ON "expenses" USING btree ("user_id","date");