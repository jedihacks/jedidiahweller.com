CREATE TABLE `cto_campaign_costs` (
	`month` text PRIMARY KEY NOT NULL,
	`spend_cents` integer NOT NULL,
	`other_cents` integer
);
--> statement-breakpoint
ALTER TABLE `inquiries` ADD `lead_stage` text DEFAULT 'new' NOT NULL;--> statement-breakpoint
CREATE INDEX `inquiries_by_date` ON `inquiries` (`created_at`,`id`);