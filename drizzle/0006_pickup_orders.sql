ALTER TABLE `orders` ADD `payment_method` text DEFAULT 'online' NOT NULL;--> statement-breakpoint
ALTER TABLE `orders` ADD `preparation_minutes` integer;