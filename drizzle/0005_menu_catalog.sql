CREATE TABLE `menu_catalog` (
	`revision` integer PRIMARY KEY NOT NULL,
	`catalog_json` text NOT NULL,
	`created_at` integer NOT NULL,
	CONSTRAINT "menu_catalog_revision_positive" CHECK("menu_catalog"."revision" > 0),
	CONSTRAINT "menu_catalog_valid_json" CHECK(json_valid("menu_catalog"."catalog_json"))
);
