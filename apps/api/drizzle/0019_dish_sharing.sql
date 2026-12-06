ALTER TABLE "dishes" ADD COLUMN "share_slug" text;--> statement-breakpoint
ALTER TABLE "dishes" ADD COLUMN "is_public" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "dishes" ADD CONSTRAINT "dishes_share_slug_unique" UNIQUE("share_slug");