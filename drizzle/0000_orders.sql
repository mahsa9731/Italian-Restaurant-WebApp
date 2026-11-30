CREATE TABLE `orders` (
	`id` text PRIMARY KEY NOT NULL,
	`owner_id` text NOT NULL,
	`request_id` text NOT NULL,
	`lines_json` text NOT NULL,
	`total_toman` integer NOT NULL,
	`status` text NOT NULL,
	`authority` text,
	`payment_reference` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	CONSTRAINT "orders_total_positive" CHECK("orders"."total_toman" > 0),
	CONSTRAINT "orders_valid_status" CHECK("orders"."status" IN ('pending', 'requesting', 'awaiting_payment', 'paid'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `orders_authority_unique` ON `orders` (`authority`);--> statement-breakpoint
CREATE UNIQUE INDEX `orders_owner_request` ON `orders` (`owner_id`,`request_id`);