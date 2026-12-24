
import {
  sqliteTable,
  text,
  integer,
  index,
} from "drizzle-orm/sqlite-core";

export const syncQueue = sqliteTable(
  "sync_queue",
  {
    id: text("id").primaryKey().notNull(),

    entityType: text("entity_type").notNull(),

    entityId: text("entity_id").notNull(),

    operation: text("operation", {
      enum: ["create", "update", "delete"],
    }).notNull(),

    payload: text("payload").notNull(),

    status: text("status", {
      enum: ["pending", "syncing", "synced", "failed"],
    }).notNull().default("pending"),

    retryCount: integer("retry_count").notNull().default(0),

    createdAt: integer("created_at").notNull(),

    updatedAt: integer("updated_at").notNull(),
  },
  (table) => [
    index("sync_queue_status_idx").on(table.status),
  ],
);
