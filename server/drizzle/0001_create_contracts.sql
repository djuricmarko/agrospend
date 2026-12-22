CREATE TABLE "contracts" (
	"year" integer PRIMARY KEY NOT NULL,
	"quota" integer NOT NULL,
	"contract_bonus" numeric(5, 2) NOT NULL,
	"quantity_bonus" numeric(5, 2) NOT NULL,
	"skinning_price" numeric(10, 2) NOT NULL,
	"currency" char(3) NOT NULL,
	CONSTRAINT "contracts_year_range" CHECK ("contracts"."year" between 1000 and 9999),
	CONSTRAINT "contracts_quota_positive" CHECK ("contracts"."quota" > 0),
	CONSTRAINT "contracts_contract_bonus_range" CHECK ("contracts"."contract_bonus" between 0 and 100),
	CONSTRAINT "contracts_quantity_bonus_range" CHECK ("contracts"."quantity_bonus" between 0 and 100),
	CONSTRAINT "contracts_skinning_price_range" CHECK ("contracts"."skinning_price" >= 0),
	CONSTRAINT "contracts_currency_format" CHECK ("contracts"."currency" ~ '^[A-Z]{3}$')
);
--> statement-breakpoint
CREATE TABLE "deliveries" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "deliveries_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"contract_year" integer NOT NULL,
	"date" date NOT NULL,
	"pelts" integer NOT NULL,
	"out_of_class" integer NOT NULL,
	"base_price" numeric(10, 2) NOT NULL,
	"skinning" numeric(10, 2) NOT NULL,
	CONSTRAINT "deliveries_date_in_contract_year" CHECK (extract(year from "deliveries"."date") = "deliveries"."contract_year"),
	CONSTRAINT "deliveries_pelts_positive" CHECK ("deliveries"."pelts" > 0),
	CONSTRAINT "deliveries_out_of_class_range" CHECK ("deliveries"."out_of_class" between 0 and "deliveries"."pelts"),
	CONSTRAINT "deliveries_base_price_range" CHECK ("deliveries"."base_price" >= 0),
	CONSTRAINT "deliveries_skinning_range" CHECK ("deliveries"."skinning" >= 0)
);
--> statement-breakpoint
ALTER TABLE "deliveries" ADD CONSTRAINT "deliveries_contract_year_contracts_year_fk" FOREIGN KEY ("contract_year") REFERENCES "public"."contracts"("year") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "deliveries_contract_year_index" ON "deliveries" USING btree ("contract_year");