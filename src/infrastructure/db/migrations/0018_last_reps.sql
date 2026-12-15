ALTER TABLE `planned_set_variant_weights` ADD `last_reps` integer;--> statement-breakpoint
ALTER TABLE `planned_sets` ADD `last_reps` integer;--> statement-breakpoint
ALTER TABLE `set_logs` ADD `previous_last_weight_grams` integer;--> statement-breakpoint
ALTER TABLE `set_logs` ADD `previous_last_reps` integer;