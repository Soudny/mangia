CREATE TABLE "ingredient_products" (
	"ingredient_id" integer NOT NULL,
	"ean" text NOT NULL,
	"label" text NOT NULL,
	"position" integer NOT NULL,
	CONSTRAINT "ingredient_products_ingredient_id_ean_pk" PRIMARY KEY("ingredient_id","ean")
);
--> statement-breakpoint
ALTER TABLE "ingredient_products" ADD CONSTRAINT "ingredient_products_ingredient_id_ingredients_id_fk" FOREIGN KEY ("ingredient_id") REFERENCES "public"."ingredients"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
-- An ingredient's linked product becomes the one it prefers.
INSERT INTO "ingredient_products" ("ingredient_id", "ean", "label", "position")
SELECT "id", "product_ean", coalesce("product_label", "product_ean"), 0 FROM "ingredients" WHERE "product_ean" IS NOT NULL;--> statement-breakpoint
ALTER TABLE "ingredients" DROP COLUMN "product_ean";--> statement-breakpoint
ALTER TABLE "ingredients" DROP COLUMN "product_label";