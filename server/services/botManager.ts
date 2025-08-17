import { makeWASocket, DisconnectReason, useMultiFileAuthState } from '@whiskeysockets/baileys';
import { Boom } from '@hapi/boom';
import path from 'path';
import fs from 'fs';
import { storage } from '../storage';

interface BotInstance {
  id: string;
  socket: any;
  status: 'connected' | 'disconnected' | 'connecting';
  messageCount: number;
}

class BotManager {
  private bots: Map<string, BotInstance> = new Map();
  private readonly authDir = path.join(process.cwd(), 'auth_sessions');

  constructor() {
    // Ensure auth directory exists
    if (!fs.existsSync(this.authDir)) {
      fs.mkdirSync(this.authDir, { recursive: true });
    }
  }

  async startBot(botId: string): Promise<void> {
    try {
      const bot = await storage.getBot(botId);
      if (!bot) {
        throw new Error('Bot not found');
      }

      // Check if bot is already running
      if (this.bots.has(botId)) {
        const instance = this.bots.get(botId);
        if (instance?.status === 'connected') {
          throw new Error('Bot is already running');
        }
      }

      const sessionDir = path.join(this.authDir, botId);
      if (!fs.existsSync(sessionDir)) {
        fs.mkdirSync(sessionDir, { recursive: true });
      }

      const { state, saveCreds } = await useMultiFileAuthState(sessionDir);

      const sock = makeWASocket({
        auth: state,
        printQRInTerminal: true,
        generateHighQualityLinkPreview: true,
      });

      const botInstance: BotInstance = {
        id: botId,
        socket: sock,
        status: 'connecting',
        messageCount: 0,
      };

      this.bots.set(botId, botInstance);

      sock.ev.on('connection.update', async (update) => {
        const { connection, lastDisconnect } = update;
        
        if (connection === 'close') {
          const shouldReconnect = (lastDisconnect?.error as Boom)?.output?.statusCode !== DisconnectReason.loggedOut;
          
          if (shouldReconnect) {
            console.log(`Bot ${botId} disconnected, reconnecting...`);
            await this.startBot(botId);
          } else {
            console.log(`Bot ${botId} logged out, removing instance`);
            this.bots.delete(botId);
            await storage.updateBot(botId, { status: 'stopped' });
          }
        } else if (connection === 'open') {
          console.log(`Bot ${botId} connected successfully`);
          botInstance.status = 'connected';
          await storage.updateBot(botId, { status: 'running' });
          
          // Broadcast update to WebSocket clients
          if (global.broadcastUpdate) {
            global.broadcastUpdate({
              type: 'bot_status_update',
              botId,
              status: 'running',
            });
          }
        }
      });

      sock.ev.on('creds.update', saveCreds);

      // Handle incoming messages based on bot script
      sock.ev.on('messages.upsert', async (m) => {
        const msg = m.messages[0];
        if (!msg.key.fromMe && m.type === 'notify') {
          botInstance.messageCount++;
          
          // Execute bot script logic here
          await this.executeBotScript(botId, bot.script || '', sock, msg);
        }
      });

    } catch (error) {
      console.error(`Failed to start bot ${botId}:`, error);
      await storage.updateBot(botId, { status: 'failed' });
      throw error;
    }
  }

  async stopBot(botId: string): Promise<void> {
    const instance = this.bots.get(botId);
    if (instance) {
      try {
        await instance.socket.logout();
      } catch (error) {
        console.error(`Error stopping bot ${botId}:`, error);
      }
      this.bots.delete(botId);
    }
  }

  async restartBot(botId: string): Promise<void> {
    await this.stopBot(botId);
    // Small delay before restart
    await new Promise(resolve => setTimeout(resolve, 2000));
    await this.startBot(botId);
  }

  private async executeBotScript(botId: string, script: string, sock: any, msg: any): Promise<void> {
    try {
      // Create a safe execution context for the bot script
      const context = {
        sock,
        msg,
        send: async (to: string, text: string) => {
          await sock.sendMessage(to, { text });
        },
        reply: async (text: string) => {
          await sock.sendMessage(msg.key.remoteJid, { text }, { quoted: msg });
        },
        console: {
          log: (message: string) => console.log(`[Bot ${botId}] ${message}`),
        },
      };

      // Simple script execution - in production, use a more secure sandbox
      const AsyncFunction = Object.getPrototypeOf(async function(){}).constructor;
      const scriptFunction = new AsyncFunction('context', script);
      await scriptFunction(context);
      
    } catch (error) {
      console.error(`Error executing bot script for ${botId}:`, error);
    }
  }

  getBotStatus(botId: string): string {
    const instance = this.bots.get(botId);
    return instance ? instance.status : 'stopped';
  }

  getAllBotsStatus(): Record<string, string> {
    const status: Record<string, string> = {};
    this.bots.forEach((instance, botId) => {
      status[botId] = instance.status;
    });
    return status;
  }

  getMessageCount(botId: string): number {
    const instance = this.bots.get(botId);
    return instance ? instance.messageCount : 0;
  }
}

export const botManager = new BotManager();
