CREATE TABLE "drills" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"profile_id" uuid NOT NULL,
	"script" text NOT NULL,
	"scenario" text NOT NULL,
	"lang" text NOT NULL,
	"result" text NOT NULL,
	"pass_reason" text,
	"refusals" integer DEFAULT 0 NOT NULL,
	"caller_turns" integer DEFAULT 0 NOT NULL,
	"at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "drills_result" CHECK ("drills"."result" in ('pass', 'stop', 'partial', 'incomplete'))
);
--> statement-breakpoint
CREATE TABLE "profiles" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"invite" text,
	"people" jsonb NOT NULL,
	"langs" text[] DEFAULT '{en}' NOT NULL,
	"slow" boolean DEFAULT false NOT NULL,
	"area" text,
	"city" text,
	"scripts" text[] DEFAULT '{kyc,power,arrest,family}' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "profiles_invite_unique" UNIQUE("invite")
);
--> statement-breakpoint
ALTER TABLE "drills" ADD CONSTRAINT "drills_profile_id_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "drills_profile_at" ON "drills" USING btree ("profile_id","at" DESC NULLS LAST);