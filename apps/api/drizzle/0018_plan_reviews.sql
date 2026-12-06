CREATE TABLE "cook_log_products" (
	"cook_log_id" integer NOT NULL,
	"ingredient_id" integer NOT NULL,
	"ean" text NOT NULL,
	"label" text NOT NULL,
	"verdict" text,
	CONSTRAINT "cook_log_products_cook_log_id_ingredient_id_pk" PRIMARY KEY("cook_log_id","ingredient_id"),
	CONSTRAINT "cook_log_products_verdict_ck" CHECK ("cook_log_products"."verdict" is null or "cook_log_products"."verdict" in ('good', 'okay', 'avoid'))
);
--> statement-breakpoint
ALTER TABLE "cook_logs" DROP CONSTRAINT "cook_logs_rating_ck";--> statement-breakpoint
ALTER TABLE "cook_logs" ALTER COLUMN "rating" SET DATA TYPE real;--> statement-breakpoint
ALTER TABLE "cook_logs" ADD COLUMN "plan_id" integer;--> statement-breakpoint
ALTER TABLE "cooking_plan_dishes" ADD COLUMN "variant_id" integer;--> statement-breakpoint
ALTER TABLE "cook_log_products" ADD CONSTRAINT "cook_log_products_cook_log_id_cook_logs_id_fk" FOREIGN KEY ("cook_log_id") REFERENCES "public"."cook_logs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cook_log_products" ADD CONSTRAINT "cook_log_products_ingredient_id_ingredients_id_fk" FOREIGN KEY ("ingredient_id") REFERENCES "public"."ingredients"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "cook_log_products_ingredient_idx" ON "cook_log_products" USING btree ("ingredient_id");--> statement-breakpoint
ALTER TABLE "cook_logs" ADD CONSTRAINT "cook_logs_plan_id_cooking_plans_id_fk" FOREIGN KEY ("plan_id") REFERENCES "public"."cooking_plans"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cooking_plan_dishes" ADD CONSTRAINT "cooking_plan_dishes_variant_id_variants_id_fk" FOREIGN KEY ("variant_id") REFERENCES "public"."variants"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "cook_logs_plan_variant_uq" ON "cook_logs" USING btree ("plan_id","variant_id");--> statement-breakpoint
ALTER TABLE "cook_logs" ADD CONSTRAINT "cook_logs_rating_ck" CHECK ("cook_logs"."rating" is null or ("cook_logs"."rating" between 1 and 5 and "cook_logs"."rating" * 4 = floor("cook_logs"."rating" * 4)));