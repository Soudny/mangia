CREATE TABLE "dishes" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "dishes_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"user_id" text NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"kind" text DEFAULT 'dish' NOT NULL,
	"champion_variant_id" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "dishes_kind_ck" CHECK ("dishes"."kind" in ('dish', 'component'))
);
--> statement-breakpoint
CREATE TABLE "ingredients" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "ingredients_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"user_id" text NOT NULL,
	"name" text NOT NULL,
	"category" text,
	"is_staple" boolean DEFAULT false NOT NULL,
	"product_ean" text,
	"product_label" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "slot_options" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "slot_options_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"line_id" integer NOT NULL,
	"position" integer NOT NULL,
	"ingredient_id" integer,
	"component_dish_id" integer,
	"tier" text NOT NULL,
	"note" text,
	CONSTRAINT "slot_options_ref_ck" CHECK (num_nonnulls("slot_options"."ingredient_id", "slot_options"."component_dish_id") = 1),
	CONSTRAINT "slot_options_tier_ck" CHECK ("slot_options"."tier" in ('best', 'good', 'fallback', 'no'))
);
--> statement-breakpoint
CREATE TABLE "variant_lines" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "variant_lines_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"variant_id" integer NOT NULL,
	"position" integer NOT NULL,
	"kind" text NOT NULL,
	"ingredient_id" integer,
	"component_dish_id" integer,
	"slot_name" text,
	"quantity" numeric(12, 3),
	"unit" text,
	"note" text,
	CONSTRAINT "variant_lines_shape_ck" CHECK (("variant_lines"."kind" = 'item' and num_nonnulls("variant_lines"."ingredient_id", "variant_lines"."component_dish_id") = 1)
        or ("variant_lines"."kind" = 'slot' and "variant_lines"."slot_name" is not null and num_nonnulls("variant_lines"."ingredient_id", "variant_lines"."component_dish_id") = 0))
);
--> statement-breakpoint
CREATE TABLE "variants" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "variants_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"dish_id" integer NOT NULL,
	"parent_variant_id" integer,
	"name" text NOT NULL,
	"instructions" text DEFAULT '' NOT NULL,
	"status" text DEFAULT 'experimental' NOT NULL,
	"servings" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "variants_status_ck" CHECK ("variants"."status" in ('experimental', 'active', 'retired')),
	CONSTRAINT "variants_servings_ck" CHECK ("variants"."servings" is null or "variants"."servings" > 0)
);
--> statement-breakpoint
ALTER TABLE "dishes" ADD CONSTRAINT "dishes_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dishes" ADD CONSTRAINT "dishes_champion_variant_id_variants_id_fk" FOREIGN KEY ("champion_variant_id") REFERENCES "public"."variants"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ingredients" ADD CONSTRAINT "ingredients_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "slot_options" ADD CONSTRAINT "slot_options_line_id_variant_lines_id_fk" FOREIGN KEY ("line_id") REFERENCES "public"."variant_lines"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "slot_options" ADD CONSTRAINT "slot_options_ingredient_id_ingredients_id_fk" FOREIGN KEY ("ingredient_id") REFERENCES "public"."ingredients"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "slot_options" ADD CONSTRAINT "slot_options_component_dish_id_dishes_id_fk" FOREIGN KEY ("component_dish_id") REFERENCES "public"."dishes"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "variant_lines" ADD CONSTRAINT "variant_lines_variant_id_variants_id_fk" FOREIGN KEY ("variant_id") REFERENCES "public"."variants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "variant_lines" ADD CONSTRAINT "variant_lines_ingredient_id_ingredients_id_fk" FOREIGN KEY ("ingredient_id") REFERENCES "public"."ingredients"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "variant_lines" ADD CONSTRAINT "variant_lines_component_dish_id_dishes_id_fk" FOREIGN KEY ("component_dish_id") REFERENCES "public"."dishes"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "variants" ADD CONSTRAINT "variants_dish_id_dishes_id_fk" FOREIGN KEY ("dish_id") REFERENCES "public"."dishes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "variants" ADD CONSTRAINT "variants_parent_variant_id_variants_id_fk" FOREIGN KEY ("parent_variant_id") REFERENCES "public"."variants"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "dishes_user_name_uq" ON "dishes" USING btree ("user_id",lower("name"));--> statement-breakpoint
CREATE UNIQUE INDEX "ingredients_user_name_uq" ON "ingredients" USING btree ("user_id",lower("name"));--> statement-breakpoint
CREATE INDEX "slot_options_line_idx" ON "slot_options" USING btree ("line_id");--> statement-breakpoint
CREATE INDEX "slot_options_ingredient_idx" ON "slot_options" USING btree ("ingredient_id");--> statement-breakpoint
CREATE INDEX "slot_options_component_idx" ON "slot_options" USING btree ("component_dish_id");--> statement-breakpoint
CREATE INDEX "variant_lines_variant_idx" ON "variant_lines" USING btree ("variant_id");--> statement-breakpoint
CREATE INDEX "variant_lines_ingredient_idx" ON "variant_lines" USING btree ("ingredient_id");--> statement-breakpoint
CREATE INDEX "variant_lines_component_idx" ON "variant_lines" USING btree ("component_dish_id");--> statement-breakpoint
CREATE INDEX "variants_dish_idx" ON "variants" USING btree ("dish_id");