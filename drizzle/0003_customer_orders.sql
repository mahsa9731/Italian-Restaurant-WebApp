ALTER TABLE `orders` ADD `receipt_json` text;--> statement-breakpoint
ALTER TABLE `orders` ADD `welcome_slot` integer;--> statement-breakpoint
CREATE INDEX `orders_owner_created` ON `orders` (`owner_id`,`created_at`,`id`);--> statement-breakpoint
CREATE INDEX `orders_owner_status` ON `orders` (`owner_id`,`status`);