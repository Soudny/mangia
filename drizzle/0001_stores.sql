CREATE TABLE "user_preferred_chains" (
	"user_id" text NOT NULL,
	"chain_code" text NOT NULL,
	CONSTRAINT "user_preferred_chains_user_id_chain_code_pk" PRIMARY KEY("user_id","chain_code")
);
--> statement-breakpoint
ALTER TABLE "user_preferred_chains" ADD CONSTRAINT "user_preferred_chains_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;