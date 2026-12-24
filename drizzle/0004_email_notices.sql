CREATE TABLE "closing_reminders" (
	"user_id" text NOT NULL,
	"opportunity_slug" text NOT NULL,
	"closes_at" date NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "closing_reminders_user_id_opportunity_slug_closes_at_pk" PRIMARY KEY("user_id","opportunity_slug","closes_at")
);
--> statement-breakpoint
ALTER TABLE "alert_notifications" ADD COLUMN "emailed_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "email_notices" boolean DEFAULT true NOT NULL;