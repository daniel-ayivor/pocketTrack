CREATE TABLE `app_preferences` (
	`id` text PRIMARY KEY NOT NULL,
	`hide_balances` integer DEFAULT false NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
