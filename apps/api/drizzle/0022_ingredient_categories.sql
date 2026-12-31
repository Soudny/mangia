DROP INDEX "ingredients_untranslated_idx";--> statement-breakpoint
ALTER TABLE "ingredients" ADD COLUMN "category" text;--> statement-breakpoint
CREATE INDEX "ingredients_incomplete_idx" ON "ingredients" USING btree ("id") WHERE "ingredients"."name_hr" is null or "ingredients"."name_en" is null or "ingredients"."category" is null;