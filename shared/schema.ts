import { sql, relations } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  plan: text("plan").notNull().default("free"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const bots = pgTable("bots", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  name: text("name").notNull(),
  description: text("description"),
  template: text("template").notNull().default("custom"),
  script: text("script"),
  scriptFile: text("script_file"), // Original filename
  status: text("status").notNull().default("stopped"), // running, stopped, failed, restarting
  version: text("version").notNull().default("1.0.0"),
  region: text("region").notNull().default("us-east"),
  whatsappSession: jsonb("whatsapp_session"),
  config: jsonb("config").default({}),
  webhooks: jsonb("webhooks").default([]), // Array of webhook URLs
  triggers: jsonb("triggers").default([]), // Array of trigger conditions
  commands: jsonb("commands").default([]), // Array of bot commands
  plugins: jsonb("plugins").default([]), // Array of enabled plugins
  autoResponses: jsonb("auto_responses").default([]), // Array of auto-response rules
  messageCount: integer("message_count").default(0),
  errorCount: integer("error_count").default(0),
  lastActivity: timestamp("last_activity"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const botFiles = pgTable("bot_files", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  botId: varchar("bot_id").notNull(),
  filename: text("filename").notNull(),
  originalName: text("original_name").notNull(),
  fileType: text("file_type").notNull(), // js, ts, json, txt
  content: text("content").notNull(),
  size: integer("size").notNull(),
  isMain: boolean("is_main").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const plugins = pgTable("plugins", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull().unique(),
  displayName: text("display_name").notNull(),
  description: text("description"),
  version: text("version").notNull().default("1.0.0"),
  category: text("category").notNull(), // automation, moderation, analytics, integration
  code: text("code").notNull(),
  config: jsonb("config").default({}),
  isEnabled: boolean("is_enabled").default(true),
  isSystem: boolean("is_system").default(false),
  downloadCount: integer("download_count").default(0),
  rating: integer("rating").default(5),
  author: text("author").default("System"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const botPlugins = pgTable("bot_plugins", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  botId: varchar("bot_id").notNull(),
  pluginId: varchar("plugin_id").notNull(),
  config: jsonb("config").default({}),
  isEnabled: boolean("is_enabled").default(true),
  installedAt: timestamp("installed_at").defaultNow(),
});

export const deployments = pgTable("deployments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  botId: varchar("bot_id").notNull(),
  status: text("status").notNull().default("pending"), // pending, deploying, success, failed
  logs: text("logs"),
  deployedAt: timestamp("deployed_at"),
  failedAt: timestamp("failed_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const activities = pgTable("activities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  botId: varchar("bot_id"),
  type: text("type").notNull(), // deploy, start, stop, restart, delete
  description: text("description").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const systemMetrics = pgTable("system_metrics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  cpuUsage: integer("cpu_usage").notNull(),
  memoryUsage: integer("memory_usage").notNull(),
  activeBots: integer("active_bots").notNull(),
  totalBots: integer("total_bots").notNull(),
  messagesSent: integer("messages_sent").notNull(),
  uptime: integer("uptime").notNull(),
  failedDeploys: integer("failed_deploys").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  bots: many(bots),
  activities: many(activities),
}));

export const botsRelations = relations(bots, ({ one, many }) => ({
  user: one(users, {
    fields: [bots.userId],
    references: [users.id],
  }),
  deployments: many(deployments),
  files: many(botFiles),
  botPlugins: many(botPlugins),
}));

export const botFilesRelations = relations(botFiles, ({ one }) => ({
  bot: one(bots, {
    fields: [botFiles.botId],
    references: [bots.id],
  }),
}));

export const pluginsRelations = relations(plugins, ({ many }) => ({
  botPlugins: many(botPlugins),
}));

export const botPluginsRelations = relations(botPlugins, ({ one }) => ({
  bot: one(bots, {
    fields: [botPlugins.botId],
    references: [bots.id],
  }),
  plugin: one(plugins, {
    fields: [botPlugins.pluginId],
    references: [plugins.id],
  }),
}));

export const deploymentsRelations = relations(deployments, ({ one }) => ({
  bot: one(bots, {
    fields: [deployments.botId],
    references: [bots.id],
  }),
}));

export const activitiesRelations = relations(activities, ({ one }) => ({
  user: one(users, {
    fields: [activities.userId],
    references: [users.id],
  }),
  bot: one(bots, {
    fields: [activities.botId],
    references: [bots.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  email: true,
  password: true,
  plan: true,
});

export const insertBotSchema = createInsertSchema(bots).pick({
  userId: true,
  name: true,
  description: true,
  template: true,
  script: true,
  scriptFile: true,
  region: true,
  config: true,
  webhooks: true,
  triggers: true,
  commands: true,
  plugins: true,
  autoResponses: true,
});

export const insertBotFileSchema = createInsertSchema(botFiles).pick({
  botId: true,
  filename: true,
  originalName: true,
  fileType: true,
  content: true,
  size: true,
  isMain: true,
});

export const insertPluginSchema = createInsertSchema(plugins).pick({
  name: true,
  displayName: true,
  description: true,
  version: true,
  category: true,
  code: true,
  config: true,
  isEnabled: true,
  author: true,
});

export const insertBotPluginSchema = createInsertSchema(botPlugins).pick({
  botId: true,
  pluginId: true,
  config: true,
  isEnabled: true,
});

export const insertDeploymentSchema = createInsertSchema(deployments).pick({
  botId: true,
  status: true,
  logs: true,
});

export const insertActivitySchema = createInsertSchema(activities).pick({
  userId: true,
  botId: true,
  type: true,
  description: true,
});

export const insertSystemMetricsSchema = createInsertSchema(systemMetrics).pick({
  cpuUsage: true,
  memoryUsage: true,
  activeBots: true,
  totalBots: true,
  messagesSent: true,
  uptime: true,
  failedDeploys: true,
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertBot = z.infer<typeof insertBotSchema>;
export type Bot = typeof bots.$inferSelect;
export type InsertBotFile = z.infer<typeof insertBotFileSchema>;
export type BotFile = typeof botFiles.$inferSelect;
export type InsertPlugin = z.infer<typeof insertPluginSchema>;
export type Plugin = typeof plugins.$inferSelect;
export type InsertBotPlugin = z.infer<typeof insertBotPluginSchema>;
export type BotPlugin = typeof botPlugins.$inferSelect;
export type InsertDeployment = z.infer<typeof insertDeploymentSchema>;
export type Deployment = typeof deployments.$inferSelect;
export type InsertActivity = z.infer<typeof insertActivitySchema>;
export type Activity = typeof activities.$inferSelect;
export type InsertSystemMetrics = z.infer<typeof insertSystemMetricsSchema>;
export type SystemMetrics = typeof systemMetrics.$inferSelect;
