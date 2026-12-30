CREATE TABLE "cooking_plan_frozen" (
	"plan_id" integer NOT NULL,
	"component_id" integer NOT NULL,
	CONSTRAINT "cooking_plan_frozen_plan_id_component_id_pk" PRIMARY KEY("plan_id","component_id")
);
--> statement-breakpoint
ALTER TABLE "dishes" ADD COLUMN "can_freeze" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "cooking_plan_frozen" ADD CONSTRAINT "cooking_plan_frozen_plan_id_cooking_plans_id_fk" FOREIGN KEY ("plan_id") REFERENCES "public"."cooking_plans"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cooking_plan_frozen" ADD CONSTRAINT "cooking_plan_frozen_component_id_dishes_id_fk" FOREIGN KEY ("component_id") REFERENCES "public"."dishes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "cooking_plan_frozen_component_idx" ON "cooking_plan_frozen" USING btree ("component_id");