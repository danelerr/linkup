CREATE TABLE "step_counts" (
	"day" date NOT NULL,
	"step" text NOT NULL,
	"kind" text DEFAULT '' NOT NULL,
	"total" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "step_counts_day_step_kind_pk" PRIMARY KEY("day","step","kind")
);
