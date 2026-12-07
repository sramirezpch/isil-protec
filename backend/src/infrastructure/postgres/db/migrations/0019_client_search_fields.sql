CREATE INDEX "client_name_prefix_idx" ON "client" USING btree (lower("name") text_pattern_ops);--> statement-breakpoint
CREATE INDEX "client_last_name_prefix_idx" ON "client" USING btree (lower("last_name") text_pattern_ops);--> statement-breakpoint
CREATE INDEX "client_active_created_at_idx" ON "client" USING btree ("created_at" desc,"id") WHERE "client"."active" = true;