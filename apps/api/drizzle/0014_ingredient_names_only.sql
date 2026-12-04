-- An ingredient not translated yet keeps its name as its Croatian one (most are named in Croatian); the English one is
-- then worked out from it.
UPDATE "ingredients" SET "name_hr" = "name" WHERE "name_hr" IS NULL AND "name_en" IS NULL;--> statement-breakpoint
DROP INDEX "ingredients_user_name_uq";--> statement-breakpoint
ALTER TABLE "ingredients" DROP COLUMN "name";--> statement-breakpoint
ALTER TABLE "ingredients" ADD CONSTRAINT "ingredients_named_ck" CHECK ("ingredients"."name_hr" is not null or "ingredients"."name_en" is not null);