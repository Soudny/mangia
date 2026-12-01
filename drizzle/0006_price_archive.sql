CREATE EXTENSION IF NOT EXISTS pg_trgm;--> statement-breakpoint
CREATE TABLE "price_chain_products" (
	"chain" text NOT NULL,
	"ean" text NOT NULL,
	"name" text NOT NULL,
	"brand" text,
	"category" text,
	"quantity" text,
	"unit" text,
	"min_cents" integer NOT NULL,
	"max_cents" integer NOT NULL,
	"avg_cents" integer NOT NULL,
	"price_date" date NOT NULL,
	CONSTRAINT "price_chain_products_chain_ean_pk" PRIMARY KEY("chain","ean")
);
--> statement-breakpoint
CREATE TABLE "price_imports" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "price_imports_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"archive_date" date NOT NULL,
	"archive_updated" text,
	"chains" integer NOT NULL,
	"products" integer NOT NULL,
	"finished_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "price_products" (
	"ean" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"brand" text,
	"search_text" text NOT NULL,
	"chain_count" integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX "price_chain_products_ean_idx" ON "price_chain_products" USING btree ("ean");--> statement-breakpoint
CREATE INDEX "price_products_search_idx" ON "price_products" USING gin ("search_text" gin_trgm_ops);