ALTER TABLE "user" ADD COLUMN "lang" text;--> statement-breakpoint
ALTER TABLE "user" ADD CONSTRAINT "user_lang_ck" CHECK ("user"."lang" is null or "user"."lang" in ('hr', 'en'));