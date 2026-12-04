ALTER TABLE "shopping_plans" RENAME TO "cooking_plans";--> statement-breakpoint
ALTER SEQUENCE "shopping_plans_id_seq" RENAME TO "cooking_plans_id_seq";--> statement-breakpoint
ALTER TABLE "shopping_plan_dishes" RENAME TO "cooking_plan_dishes";--> statement-breakpoint
ALTER TABLE "shopping_plan_at_home" RENAME TO "cooking_plan_at_home";--> statement-breakpoint
ALTER TABLE "cooking_plans" RENAME CONSTRAINT "shopping_plans_pkey" TO "cooking_plans_pkey";--> statement-breakpoint
ALTER TABLE "cooking_plans" RENAME CONSTRAINT "shopping_plans_user_id_user_id_fk" TO "cooking_plans_user_id_user_id_fk";--> statement-breakpoint
ALTER TABLE "cooking_plan_dishes" RENAME CONSTRAINT "shopping_plan_dishes_plan_id_dish_id_pk" TO "cooking_plan_dishes_plan_id_dish_id_pk";--> statement-breakpoint
ALTER TABLE "cooking_plan_dishes" RENAME CONSTRAINT "shopping_plan_dishes_portions_ck" TO "cooking_plan_dishes_portions_ck";--> statement-breakpoint
ALTER TABLE "cooking_plan_dishes" RENAME CONSTRAINT "shopping_plan_dishes_plan_id_shopping_plans_id_fk" TO "cooking_plan_dishes_plan_id_cooking_plans_id_fk";--> statement-breakpoint
ALTER TABLE "cooking_plan_dishes" RENAME CONSTRAINT "shopping_plan_dishes_dish_id_dishes_id_fk" TO "cooking_plan_dishes_dish_id_dishes_id_fk";--> statement-breakpoint
ALTER TABLE "cooking_plan_at_home" RENAME CONSTRAINT "shopping_plan_at_home_plan_id_ingredient_id_pk" TO "cooking_plan_at_home_plan_id_ingredient_id_pk";--> statement-breakpoint
ALTER TABLE "cooking_plan_at_home" RENAME CONSTRAINT "shopping_plan_at_home_plan_id_shopping_plans_id_fk" TO "cooking_plan_at_home_plan_id_cooking_plans_id_fk";--> statement-breakpoint
ALTER TABLE "cooking_plan_at_home" RENAME CONSTRAINT "shopping_plan_at_home_ingredient_id_ingredients_id_fk" TO "cooking_plan_at_home_ingredient_id_ingredients_id_fk";--> statement-breakpoint
ALTER INDEX "shopping_plans_user_idx" RENAME TO "cooking_plans_user_idx";--> statement-breakpoint
ALTER INDEX "shopping_plan_dishes_dish_idx" RENAME TO "cooking_plan_dishes_dish_idx";--> statement-breakpoint
ALTER INDEX "shopping_plan_at_home_ingredient_idx" RENAME TO "cooking_plan_at_home_ingredient_idx";--> statement-breakpoint
CREATE TABLE "cooking_plan_tasks_done" (
	"plan_id" integer NOT NULL,
	"task_key" text NOT NULL,
	CONSTRAINT "cooking_plan_tasks_done_plan_id_task_key_pk" PRIMARY KEY("plan_id","task_key")
);
--> statement-breakpoint
ALTER TABLE "cooking_plan_tasks_done" ADD CONSTRAINT "cooking_plan_tasks_done_plan_id_cooking_plans_id_fk" FOREIGN KEY ("plan_id") REFERENCES "public"."cooking_plans"("id") ON DELETE cascade ON UPDATE no action;
