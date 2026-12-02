CREATE TABLE `explorers` (
	`owner_id` text PRIMARY KEY NOT NULL,
	`username` text NOT NULL,
	`appearance_json` text NOT NULL,
	`revision` integer NOT NULL,
	`write_id` text NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `world_parts` (
	`owner_id` text NOT NULL,
	`write_id` text NOT NULL,
	`part` integer NOT NULL,
	`data` blob NOT NULL,
	PRIMARY KEY(`owner_id`, `write_id`, `part`),
	FOREIGN KEY (`owner_id`) REFERENCES `explorers`(`owner_id`) ON UPDATE no action ON DELETE no action
);
