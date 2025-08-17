import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import multer from "multer";
import path from "path";
import { storage } from "./storage";
import { 
  insertBotSchema, 
  insertBotFileSchema, 
  insertPluginSchema, 
  insertBotPluginSchema,
  insertDeploymentSchema, 
  insertActivitySchema 
} from "@shared/schema";
import { botManager } from "./services/botManager";
import { queueManager } from "./services/queueManager";

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['.js', '.ts', '.json', '.txt', '.md'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only JS, TS, JSON, TXT, and MD files are allowed.'));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Dashboard stats
  app.get("/api/dashboard/stats", async (req, res) => {
    try {
      // For demo, use a default user - in production, get from auth
      const userId = "demo-user-id";
      const stats = await storage.getDashboardStats(userId);
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });

  // Get user bots
  app.get("/api/bots", async (req, res) => {
    try {
      const userId = "demo-user-id"; // In production, get from auth
      const bots = await storage.getBotsByUser(userId);
      res.json(bots);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch bots" });
    }
  });

  // Create new bot
  app.post("/api/bots", async (req, res) => {
    try {
      const userId = "demo-user-id"; // In production, get from auth
      const botData = insertBotSchema.parse({ ...req.body, userId });
      const bot = await storage.createBot(botData);
      
      // Log activity
      await storage.createActivity({
        userId,
        botId: bot.id,
        type: "deploy",
        description: `Created bot "${bot.name}"`,
      });

      res.json(bot);
    } catch (error) {
      res.status(400).json({ message: "Invalid bot data" });
    }
  });

  // Deploy bot
  app.post("/api/bots/:id/deploy", async (req, res) => {
    try {
      const botId = req.params.id;
      const bot = await storage.getBot(botId);
      
      if (!bot) {
        return res.status(404).json({ message: "Bot not found" });
      }

      // Create deployment record
      const deployment = await storage.createDeployment({
        botId,
        status: "pending",
      });

      // Add to deployment queue
      await queueManager.addDeploymentJob(botId, deployment.id);

      // Log activity
      await storage.createActivity({
        userId: bot.userId,
        botId: bot.id,
        type: "deploy",
        description: `Started deployment of "${bot.name}"`,
      });

      res.json({ deployment, message: "Deployment started" });
    } catch (error) {
      res.status(500).json({ message: "Failed to start deployment" });
    }
  });

  // Start bot
  app.post("/api/bots/:id/start", async (req, res) => {
    try {
      const botId = req.params.id;
      const bot = await storage.getBot(botId);
      
      if (!bot) {
        return res.status(404).json({ message: "Bot not found" });
      }

      await botManager.startBot(botId);
      await storage.updateBot(botId, { status: "running" });

      // Log activity
      await storage.createActivity({
        userId: bot.userId,
        botId: bot.id,
        type: "start",
        description: `Started bot "${bot.name}"`,
      });

      res.json({ message: "Bot started successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to start bot" });
    }
  });

  // Stop bot
  app.post("/api/bots/:id/stop", async (req, res) => {
    try {
      const botId = req.params.id;
      const bot = await storage.getBot(botId);
      
      if (!bot) {
        return res.status(404).json({ message: "Bot not found" });
      }

      await botManager.stopBot(botId);
      await storage.updateBot(botId, { status: "stopped" });

      // Log activity
      await storage.createActivity({
        userId: bot.userId,
        botId: bot.id,
        type: "stop",
        description: `Stopped bot "${bot.name}"`,
      });

      res.json({ message: "Bot stopped successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to stop bot" });
    }
  });

  // Restart bot
  app.post("/api/bots/:id/restart", async (req, res) => {
    try {
      const botId = req.params.id;
      const bot = await storage.getBot(botId);
      
      if (!bot) {
        return res.status(404).json({ message: "Bot not found" });
      }

      await storage.updateBot(botId, { status: "restarting" });
      await botManager.restartBot(botId);
      await storage.updateBot(botId, { status: "running" });

      // Log activity
      await storage.createActivity({
        userId: bot.userId,
        botId: bot.id,
        type: "restart",
        description: `Restarted bot "${bot.name}"`,
      });

      res.json({ message: "Bot restarted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to restart bot" });
    }
  });

  // Delete bot
  app.delete("/api/bots/:id", async (req, res) => {
    try {
      const botId = req.params.id;
      const bot = await storage.getBot(botId);
      
      if (!bot) {
        return res.status(404).json({ message: "Bot not found" });
      }

      await botManager.stopBot(botId);
      await storage.deleteBot(botId);

      // Log activity
      await storage.createActivity({
        userId: bot.userId,
        botId: bot.id,
        type: "delete",
        description: `Deleted bot "${bot.name}"`,
      });

      res.json({ message: "Bot deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete bot" });
    }
  });

  // Get recent activities
  app.get("/api/activities", async (req, res) => {
    try {
      const userId = "demo-user-id"; // In production, get from auth
      const activities = await storage.getActivitiesByUser(userId, 10);
      res.json(activities);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch activities" });
    }
  });

  // Get system metrics
  app.get("/api/system/metrics", async (req, res) => {
    try {
      const metrics = await storage.getLatestSystemMetrics();
      res.json(metrics || {
        cpuUsage: 34,
        memoryUsage: 67,
        activeBots: 247,
        totalBots: 1000,
        messagesSent: 18400,
        uptime: 998,
        failedDeploys: 3,
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch system metrics" });
    }
  });

  // Bot Files Management
  app.get("/api/bots/:id/files", async (req, res) => {
    try {
      const botId = req.params.id;
      const files = await storage.getBotFilesByBot(botId);
      res.json(files);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch bot files" });
    }
  });

  app.post("/api/bots/:id/files", upload.array('files', 10), async (req, res) => {
    try {
      const botId = req.params.id;
      const files = req.files as Express.Multer.File[];
      const userId = "demo-user-id";

      if (!files || files.length === 0) {
        return res.status(400).json({ message: "No files uploaded" });
      }

      const uploadedFiles = [];
      
      for (const file of files) {
        const fileType = path.extname(file.originalname).toLowerCase().substring(1);
        const content = file.buffer.toString('utf8');
        
        const botFile = await storage.createBotFile({
          botId,
          filename: file.originalname,
          originalName: file.originalname,
          fileType,
          content,
          size: file.size,
          isMain: file.originalname.toLowerCase() === 'main.js' || file.originalname.toLowerCase() === 'index.js',
        });
        
        uploadedFiles.push(botFile);
      }

      // If main file uploaded, update bot script
      const mainFile = uploadedFiles.find(f => f.isMain);
      if (mainFile) {
        await storage.updateBot(botId, { 
          script: mainFile.content,
          scriptFile: mainFile.filename 
        });
      }

      // Log activity
      await storage.createActivity({
        userId,
        botId,
        type: "deploy",
        description: `Uploaded ${files.length} file(s) to bot`,
      });

      res.json({ 
        message: `Successfully uploaded ${files.length} file(s)`,
        files: uploadedFiles 
      });
    } catch (error) {
      console.error("File upload error:", error);
      res.status(500).json({ message: "Failed to upload files" });
    }
  });

  app.delete("/api/bots/:botId/files/:fileId", async (req, res) => {
    try {
      const { botId, fileId } = req.params;
      const userId = "demo-user-id";

      await storage.deleteBotFile(fileId);

      await storage.createActivity({
        userId,
        botId,
        type: "delete",
        description: "Deleted bot file",
      });

      res.json({ message: "File deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete file" });
    }
  });

  // Plugin Management
  app.get("/api/plugins", async (req, res) => {
    try {
      const category = req.query.category as string;
      const plugins = category 
        ? await storage.getPluginsByCategory(category)
        : await storage.getPlugins();
      res.json(plugins);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch plugins" });
    }
  });

  app.post("/api/plugins", async (req, res) => {
    try {
      const pluginData = insertPluginSchema.parse(req.body);
      const plugin = await storage.createPlugin(pluginData);
      res.json(plugin);
    } catch (error) {
      res.status(400).json({ message: "Invalid plugin data" });
    }
  });

  // Bot Plugin Management
  app.get("/api/bots/:id/plugins", async (req, res) => {
    try {
      const botId = req.params.id;
      const botPlugins = await storage.getBotPluginsByBot(botId);
      res.json(botPlugins);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch bot plugins" });
    }
  });

  app.post("/api/bots/:id/plugins", async (req, res) => {
    try {
      const botId = req.params.id;
      const userId = "demo-user-id";
      const { pluginId, config } = req.body;

      const botPlugin = await storage.installBotPlugin({
        botId,
        pluginId,
        config: config || {},
        isEnabled: true,
      });

      await storage.createActivity({
        userId,
        botId,
        type: "deploy",
        description: `Installed plugin`,
      });

      res.json(botPlugin);
    } catch (error) {
      res.status(500).json({ message: "Failed to install plugin" });
    }
  });

  app.delete("/api/bots/:botId/plugins/:pluginId", async (req, res) => {
    try {
      const { botId, pluginId } = req.params;
      const userId = "demo-user-id";

      await storage.uninstallBotPlugin(botId, pluginId);

      await storage.createActivity({
        userId,
        botId,
        type: "delete",
        description: "Uninstalled plugin",
      });

      res.json({ message: "Plugin uninstalled successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to uninstall plugin" });
    }
  });

  // Enhanced Bot Management
  app.get("/api/bots/:id", async (req, res) => {
    try {
      const botId = req.params.id;
      const bot = await storage.getBot(botId);
      
      if (!bot) {
        return res.status(404).json({ message: "Bot not found" });
      }

      // Get additional bot data
      const files = await storage.getBotFilesByBot(botId);
      const plugins = await storage.getBotPluginsByBot(botId);
      const deployments = await storage.getDeploymentsByBot(botId);

      res.json({
        ...bot,
        files,
        plugins,
        deployments: deployments.slice(0, 5), // Last 5 deployments
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch bot details" });
    }
  });

  app.put("/api/bots/:id", async (req, res) => {
    try {
      const botId = req.params.id;
      const userId = "demo-user-id";
      const updates = req.body;

      const bot = await storage.updateBot(botId, updates);

      await storage.createActivity({
        userId,
        botId,
        type: "deploy",
        description: `Updated bot "${bot.name}"`,
      });

      res.json(bot);
    } catch (error) {
      res.status(500).json({ message: "Failed to update bot" });
    }
  });

  const httpServer = createServer(app);

  // WebSocket server for real-time updates
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  wss.on('connection', (ws: WebSocket) => {
    console.log('Client connected to WebSocket');

    // Send initial data
    ws.send(JSON.stringify({
      type: 'connected',
      message: 'Connected to BotDeploy WebSocket',
    }));

    // Handle incoming messages
    ws.on('message', (data: Buffer) => {
      try {
        const message = JSON.parse(data.toString());
        console.log('Received message:', message);
        
        // Handle different message types
        switch (message.type) {
          case 'subscribe':
            // Subscribe to specific updates
            break;
          case 'ping':
            if (ws.readyState === WebSocket.OPEN) {
              ws.send(JSON.stringify({ type: 'pong' }));
            }
            break;
        }
      } catch (error) {
        console.error('Error handling WebSocket message:', error);
      }
    });

    ws.on('close', () => {
      console.log('Client disconnected from WebSocket');
    });
  });

  // Broadcast updates to all connected clients
  global.broadcastUpdate = (data: any) => {
    wss.clients.forEach((client: WebSocket) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify(data));
      }
    });
  };

  return httpServer;
}
