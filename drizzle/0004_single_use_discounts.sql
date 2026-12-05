CREATE TABLE `discount_applications` (
	`code` text PRIMARY KEY NOT NULL,
	`owner_id` text NOT NULL,
	`request_id` text NOT NULL,
	`cart_hash` text,
	`subtotal_toman` integer NOT NULL,
	`discount_toman` integer NOT NULL,
	`welcome_slot` integer,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `discount_applications_owner_request` ON `discount_applications` (`owner_id`,`request_id`);
--> statement-breakpoint
INSERT OR IGNORE INTO discount_applications
  (code, owner_id, request_id, subtotal_toman, discount_toman, welcome_slot, created_at)
SELECT UPPER(TRIM(discount_code)), owner_id, request_id,
  total_toman + discount_toman, discount_toman, welcome_slot, created_at
FROM orders
WHERE discount_code IS NOT NULL AND discount_toman > 0
ORDER BY created_at, id;
