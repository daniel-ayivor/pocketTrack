import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const localProfiles = sqliteTable("local_profiles", {
  id: text("id").primaryKey().notNull(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordSalt: text("password_salt").notNull(),
  passwordHash: text("password_hash").notNull(),
  createdAt: integer("created_at").notNull(),
  updatedAt: integer("updated_at").notNull(),
});

export const authSessions = sqliteTable("auth_sessions", {
  id: integer("id").primaryKey().notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => localProfiles.id, { onDelete: "cascade" }),
  createdAt: integer("created_at").notNull(),
});
