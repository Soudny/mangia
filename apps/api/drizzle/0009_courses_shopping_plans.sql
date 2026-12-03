CREATE TABLE "shopping_plan_at_home" (
	"plan_id" integer NOT NULL,
	"ingredient_id" integer NOT NULL,
	"has_at_home" boolean NOT NULL,
	CONSTRAINT "shopping_plan_at_home_plan_id_ingredient_id_pk" PRIMARY KEY("plan_id","ingredient_id")
);
--> statement-breakpoint
CREATE TABLE "shopping_plan_dishes" (
	"plan_id" integer NOT NULL,
	"dish_id" integer NOT NULL,
	"portions" integer NOT NULL,
	"position" integer NOT NULL,
	CONSTRAINT "shopping_plan_dishes_plan_id_dish_id_pk" PRIMARY KEY("plan_id","dish_id"),
	CONSTRAINT "shopping_plan_dishes_portions_ck" CHECK ("shopping_plan_dishes"."portions" > 0)
);
--> statement-breakpoint
CREATE TABLE "shopping_plans" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "shopping_plans_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"user_id" text NOT NULL,
	"name" text NOT NULL,
	"chains" text[] NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
UPDATE "menu_items" AS "item" SET "position" = "ordered"."position"
FROM (
	SELECT "menu_items"."menu_id", "menu_items"."dish_id",
		(row_number() OVER (
			PARTITION BY "menu_items"."menu_id"
			ORDER BY "menu_sections"."position" NULLS LAST, "menu_items"."position"
		) - 1)::integer AS "position"
	FROM "menu_items" LEFT JOIN "menu_sections" ON "menu_sections"."id" = "menu_items"."section_id"
) AS "ordered"
WHERE "item"."menu_id" = "ordered"."menu_id" AND "item"."dish_id" = "ordered"."dish_id";--> statement-breakpoint
ALTER TABLE "menu_items" DROP CONSTRAINT "menu_items_section_id_menu_sections_id_fk";--> statement-breakpoint
DROP TABLE "menu_sections";--> statement-breakpoint
DROP TABLE "pantry_items";--> statement-breakpoint
ALTER TABLE "dishes" ADD COLUMN "course" text;--> statement-breakpoint
ALTER TABLE "shopping_plan_at_home" ADD CONSTRAINT "shopping_plan_at_home_plan_id_shopping_plans_id_fk" FOREIGN KEY ("plan_id") REFERENCES "public"."shopping_plans"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shopping_plan_at_home" ADD CONSTRAINT "shopping_plan_at_home_ingredient_id_ingredients_id_fk" FOREIGN KEY ("ingredient_id") REFERENCES "public"."ingredients"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shopping_plan_dishes" ADD CONSTRAINT "shopping_plan_dishes_plan_id_shopping_plans_id_fk" FOREIGN KEY ("plan_id") REFERENCES "public"."shopping_plans"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shopping_plan_dishes" ADD CONSTRAINT "shopping_plan_dishes_dish_id_dishes_id_fk" FOREIGN KEY ("dish_id") REFERENCES "public"."dishes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shopping_plans" ADD CONSTRAINT "shopping_plans_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "shopping_plan_at_home_ingredient_idx" ON "shopping_plan_at_home" USING btree ("ingredient_id");--> statement-breakpoint
CREATE INDEX "shopping_plan_dishes_dish_idx" ON "shopping_plan_dishes" USING btree ("dish_id");--> statement-breakpoint
CREATE INDEX "shopping_plans_user_idx" ON "shopping_plans" USING btree ("user_id","created_at");--> statement-breakpoint
ALTER TABLE "menu_items" DROP COLUMN "section_id";--> statement-breakpoint
ALTER TABLE "dishes" ADD CONSTRAINT "dishes_course_ck" CHECK ("dishes"."course" is null or "dishes"."course" in ('breakfast', 'antipasto', 'appetizer', 'soup', 'salad', 'firstCourse', 'main', 'side', 'dessert', 'snack', 'drink'));