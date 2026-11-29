CREATE TABLE "cook_logs" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "cook_logs_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"user_id" text NOT NULL,
	"variant_id" integer NOT NULL,
	"cooked_at" date NOT NULL,
	"rating" integer,
	"notes" text,
	"choices" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "cook_logs_rating_ck" CHECK ("cook_logs"."rating" is null or "cook_logs"."rating" between 1 and 5)
);
--> statement-breakpoint
CREATE TABLE "matchups" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "matchups_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"user_id" text NOT NULL,
	"dish_id" integer NOT NULL,
	"cook_log_a_id" integer NOT NULL,
	"cook_log_b_id" integer NOT NULL,
	"winner" text NOT NULL,
	"criteria" text[] DEFAULT '{}'::text[] NOT NULL,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "matchups_winner_ck" CHECK ("matchups"."winner" in ('a', 'b', 'draw')),
	CONSTRAINT "matchups_distinct_ck" CHECK ("matchups"."cook_log_a_id" <> "matchups"."cook_log_b_id")
);
--> statement-breakpoint
ALTER TABLE "cook_logs" ADD CONSTRAINT "cook_logs_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cook_logs" ADD CONSTRAINT "cook_logs_variant_id_variants_id_fk" FOREIGN KEY ("variant_id") REFERENCES "public"."variants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "matchups" ADD CONSTRAINT "matchups_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "matchups" ADD CONSTRAINT "matchups_dish_id_dishes_id_fk" FOREIGN KEY ("dish_id") REFERENCES "public"."dishes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "matchups" ADD CONSTRAINT "matchups_cook_log_a_id_cook_logs_id_fk" FOREIGN KEY ("cook_log_a_id") REFERENCES "public"."cook_logs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "matchups" ADD CONSTRAINT "matchups_cook_log_b_id_cook_logs_id_fk" FOREIGN KEY ("cook_log_b_id") REFERENCES "public"."cook_logs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "cook_logs_user_idx" ON "cook_logs" USING btree ("user_id","cooked_at");--> statement-breakpoint
CREATE INDEX "cook_logs_variant_idx" ON "cook_logs" USING btree ("variant_id");--> statement-breakpoint
CREATE INDEX "matchups_dish_idx" ON "matchups" USING btree ("dish_id");