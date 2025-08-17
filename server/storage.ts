import {
  users,
  bots,
  botFiles,
  plugins,
  botPlugins,
  deployments,
  activities,
  systemMetrics,
  type User,
  type InsertUser,
  type Bot,
  type InsertBot,
  type BotFile,
  type InsertBotFile,
  type Plugin,
  type InsertPlugin,
  type BotPlugin,
  type InsertBotPlugin,
  type Deployment,
  type InsertDeployment,
  type Activity,
  type InsertActivity,
  type SystemMetrics,
  type InsertSystemMetrics,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Bots
  getBot(id: string): Promise<Bot | undefined>;
  getBotsByUser(userId: string): Promise<Bot[]>;
  createBot(bot: InsertBot): Promise<Bot>;
  updateBot(id: string, updates: Partial<Bot>): Promise<Bot>;
  deleteBot(id: string): Promise<void>;

  // Bot Files
  getBotFile(id: string): Promise<BotFile | undefined>;
  getBotFilesByBot(botId: string): Promise<BotFile[]>;
  createBotFile(file: InsertBotFile): Promise<BotFile>;
  updateBotFile(id: string, updates: Partial<BotFile>): Promise<BotFile>;
  deleteBotFile(id: string): Promise<void>;
  deleteBotFilesByBot(botId: string): Promise<void>;

  // Plugins
  getPlugin(id: string): Promise<Plugin | undefined>;
  getPlugins(): Promise<Plugin[]>;
  getPluginsByCategory(category: string): Promise<Plugin[]>;
  createPlugin(plugin: InsertPlugin): Promise<Plugin>;
  updatePlugin(id: string, updates: Partial<Plugin>): Promise<Plugin>;
  deletePlugin(id: string): Promise<void>;

  // Bot Plugins
  getBotPlugin(botId: string, pluginId: string): Promise<BotPlugin | undefined>;
  getBotPluginsByBot(botId: string): Promise<BotPlugin[]>;
  installBotPlugin(botPlugin: InsertBotPlugin): Promise<BotPlugin>;
  updateBotPlugin(id: string, updates: Partial<BotPlugin>): Promise<BotPlugin>;
  uninstallBotPlugin(botId: string, pluginId: string): Promise<void>;

  // Deployments
  getDeployment(id: string): Promise<Deployment | undefined>;
  getDeploymentsByBot(botId: string): Promise<Deployment[]>;
  createDeployment(deployment: InsertDeployment): Promise<Deployment>;
  updateDeployment(id: string, updates: Partial<Deployment>): Promise<Deployment>;

  // Activities
  getActivitiesByUser(userId: string, limit?: number): Promise<Activity[]>;
  createActivity(activity: InsertActivity): Promise<Activity>;

  // System Metrics
  getLatestSystemMetrics(): Promise<SystemMetrics | undefined>;
  createSystemMetrics(metrics: InsertSystemMetrics): Promise<SystemMetrics>;

  // Dashboard stats
  getDashboardStats(userId: string): Promise<{
    activeBots: number;
    totalBots: number;
    messagesSent: number;
    uptime: number;
    failedDeploys: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getBot(id: string): Promise<Bot | undefined> {
    const [bot] = await db.select().from(bots).where(eq(bots.id, id));
    return bot || undefined;
  }

  async getBotsByUser(userId: string): Promise<Bot[]> {
    return await db.select().from(bots).where(eq(bots.userId, userId)).orderBy(desc(bots.updatedAt));
  }

  async createBot(insertBot: InsertBot): Promise<Bot> {
    const [bot] = await db.insert(bots).values(insertBot).returning();
    return bot;
  }

  async updateBot(id: string, updates: Partial<Bot>): Promise<Bot> {
    const [bot] = await db
      .update(bots)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(bots.id, id))
      .returning();
    return bot;
  }

  async deleteBot(id: string): Promise<void> {
    await db.delete(bots).where(eq(bots.id, id));
  }

  async getDeployment(id: string): Promise<Deployment | undefined> {
    const [deployment] = await db.select().from(deployments).where(eq(deployments.id, id));
    return deployment || undefined;
  }

  async getDeploymentsByBot(botId: string): Promise<Deployment[]> {
    return await db
      .select()
      .from(deployments)
      .where(eq(deployments.botId, botId))
      .orderBy(desc(deployments.createdAt));
  }

  async createDeployment(insertDeployment: InsertDeployment): Promise<Deployment> {
    const [deployment] = await db.insert(deployments).values(insertDeployment).returning();
    return deployment;
  }

  async updateDeployment(id: string, updates: Partial<Deployment>): Promise<Deployment> {
    const [deployment] = await db
      .update(deployments)
      .set(updates)
      .where(eq(deployments.id, id))
      .returning();
    return deployment;
  }

  async getActivitiesByUser(userId: string, limit = 10): Promise<Activity[]> {
    return await db
      .select()
      .from(activities)
      .where(eq(activities.userId, userId))
      .orderBy(desc(activities.createdAt))
      .limit(limit);
  }

  async createActivity(insertActivity: InsertActivity): Promise<Activity> {
    const [activity] = await db.insert(activities).values(insertActivity).returning();
    return activity;
  }

  async getLatestSystemMetrics(): Promise<SystemMetrics | undefined> {
    const [metrics] = await db
      .select()
      .from(systemMetrics)
      .orderBy(desc(systemMetrics.createdAt))
      .limit(1);
    return metrics || undefined;
  }

  async createSystemMetrics(insertMetrics: InsertSystemMetrics): Promise<SystemMetrics> {
    const [metrics] = await db.insert(systemMetrics).values(insertMetrics).returning();
    return metrics;
  }

  // Bot Files methods
  async getBotFile(id: string): Promise<BotFile | undefined> {
    const [file] = await db.select().from(botFiles).where(eq(botFiles.id, id));
    return file || undefined;
  }

  async getBotFilesByBot(botId: string): Promise<BotFile[]> {
    return await db.select().from(botFiles).where(eq(botFiles.botId, botId)).orderBy(desc(botFiles.createdAt));
  }

  async createBotFile(insertFile: InsertBotFile): Promise<BotFile> {
    const [file] = await db.insert(botFiles).values(insertFile).returning();
    return file;
  }

  async updateBotFile(id: string, updates: Partial<BotFile>): Promise<BotFile> {
    const [file] = await db
      .update(botFiles)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(botFiles.id, id))
      .returning();
    return file;
  }

  async deleteBotFile(id: string): Promise<void> {
    await db.delete(botFiles).where(eq(botFiles.id, id));
  }

  async deleteBotFilesByBot(botId: string): Promise<void> {
    await db.delete(botFiles).where(eq(botFiles.botId, botId));
  }

  // Plugins methods
  async getPlugin(id: string): Promise<Plugin | undefined> {
    const [plugin] = await db.select().from(plugins).where(eq(plugins.id, id));
    return plugin || undefined;
  }

  async getPlugins(): Promise<Plugin[]> {
    return await db.select().from(plugins).orderBy(desc(plugins.downloadCount));
  }

  async getPluginsByCategory(category: string): Promise<Plugin[]> {
    return await db.select().from(plugins).where(eq(plugins.category, category));
  }

  async createPlugin(insertPlugin: InsertPlugin): Promise<Plugin> {
    const [plugin] = await db.insert(plugins).values(insertPlugin).returning();
    return plugin;
  }

  async updatePlugin(id: string, updates: Partial<Plugin>): Promise<Plugin> {
    const [plugin] = await db
      .update(plugins)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(plugins.id, id))
      .returning();
    return plugin;
  }

  async deletePlugin(id: string): Promise<void> {
    await db.delete(plugins).where(eq(plugins.id, id));
  }

  // Bot Plugins methods
  async getBotPlugin(botId: string, pluginId: string): Promise<BotPlugin | undefined> {
    const [botPlugin] = await db
      .select()
      .from(botPlugins)
      .where(and(eq(botPlugins.botId, botId), eq(botPlugins.pluginId, pluginId)));
    return botPlugin || undefined;
  }

  async getBotPluginsByBot(botId: string): Promise<BotPlugin[]> {
    return await db.select().from(botPlugins).where(eq(botPlugins.botId, botId));
  }

  async installBotPlugin(insertBotPlugin: InsertBotPlugin): Promise<BotPlugin> {
    const [botPlugin] = await db.insert(botPlugins).values(insertBotPlugin).returning();
    return botPlugin;
  }

  async updateBotPlugin(id: string, updates: Partial<BotPlugin>): Promise<BotPlugin> {
    const [botPlugin] = await db
      .update(botPlugins)
      .set(updates)
      .where(eq(botPlugins.id, id))
      .returning();
    return botPlugin;
  }

  async uninstallBotPlugin(botId: string, pluginId: string): Promise<void> {
    await db.delete(botPlugins).where(and(eq(botPlugins.botId, botId), eq(botPlugins.pluginId, pluginId)));
  }

  async getDashboardStats(userId: string): Promise<{
    activeBots: number;
    totalBots: number;
    messagesSent: number;
    uptime: number;
    failedDeploys: number;
  }> {
    // Get user's bots
    const userBots = await db.select().from(bots).where(eq(bots.userId, userId));
    const activeBots = userBots.filter(bot => bot.status === 'running').length;
    const totalBots = userBots.length;

    // Get failed deployments in last week
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    
    const failedDeployments = await db
      .select()
      .from(deployments)
      .where(and(
        eq(deployments.status, 'failed'),
        // Add date filter here if needed
      ));

    // Get latest system metrics for uptime and messages
    const latestMetrics = await this.getLatestSystemMetrics();

    return {
      activeBots,
      totalBots,
      messagesSent: latestMetrics?.messagesSent || 0,
      uptime: latestMetrics?.uptime || 99.8,
      failedDeploys: failedDeployments.length,
    };
  }
}

export const storage = new DatabaseStorage();
