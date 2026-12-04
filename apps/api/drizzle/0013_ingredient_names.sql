ALTER TABLE "ingredients" ADD COLUMN "name_hr" text;--> statement-breakpoint
ALTER TABLE "ingredients" ADD COLUMN "name_en" text;--> statement-breakpoint
CREATE INDEX "ingredients_untranslated_idx" ON "ingredients" USING btree ("id") WHERE "ingredients"."name_hr" is null or "ingredients"."name_en" is null;