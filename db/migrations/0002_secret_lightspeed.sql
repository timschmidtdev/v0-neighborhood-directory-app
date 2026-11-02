CREATE TABLE "book_club_meetings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"host_household_id" uuid,
	"starts_at" timestamp with time zone NOT NULL,
	"ends_at" timestamp with time zone NOT NULL,
	"book_title" text NOT NULL,
	"book_author" text DEFAULT '' NOT NULL
);
--> statement-breakpoint
ALTER TABLE "households" ADD COLUMN "book_club_member" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "book_club_meetings" ADD CONSTRAINT "book_club_meetings_host_household_id_households_id_fk" FOREIGN KEY ("host_household_id") REFERENCES "public"."households"("id") ON DELETE set null ON UPDATE no action;