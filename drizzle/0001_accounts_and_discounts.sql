CREATE TABLE `accounts` (
	`id` text PRIMARY KEY NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `discount_codes` (
	`code` text PRIMARY KEY NOT NULL,
	`percent` integer NOT NULL,
	`enabled` integer DEFAULT true NOT NULL,
	CONSTRAINT "discount_percent_range" CHECK("discount_codes"."percent" BETWEEN 1 AND 99)
);
--> statement-breakpoint
ALTER TABLE `orders` ADD `discount_code` text;--> statement-breakpoint
ALTER TABLE `orders` ADD `discount_toman` integer DEFAULT 0 NOT NULL;