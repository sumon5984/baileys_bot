import { EventEmitter } from 'events';
import { storage } from '../storage';
import { botManager } from './botManager';

interface DeploymentJob {
  id: string;
  botId: string;
  deploymentId: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  createdAt: Date;
}

class QueueManager extends EventEmitter {
  private queue: DeploymentJob[] = [];
  private processing = false;
  private maxConcurrent = 10; // Maximum concurrent deployments

  constructor() {
    super();
    this.startProcessor();
  }

  async addDeploymentJob(botId: string, deploymentId: string): Promise<string> {
    const job: DeploymentJob = {
      id: `job_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      botId,
      deploymentId,
      status: 'pending',
      createdAt: new Date(),
    };

    this.queue.push(job);
    console.log(`Added deployment job ${job.id} for bot ${botId}`);
    
    // Broadcast queue update
    if (global.broadcastUpdate) {
      global.broadcastUpdate({
        type: 'queue_update',
        queueSize: this.queue.length,
        job: {
          id: job.id,
          botId: job.botId,
          status: job.status,
        },
      });
    }

    return job.id;
  }

  private async startProcessor(): Promise<void> {
    if (this.processing) return;
    this.processing = true;

    while (true) {
      if (this.queue.length === 0) {
        await new Promise(resolve => setTimeout(resolve, 1000));
        continue;
      }

      const pendingJobs = this.queue.filter(job => job.status === 'pending');
      const processingJobs = this.queue.filter(job => job.status === 'processing');

      if (processingJobs.length >= this.maxConcurrent) {
        await new Promise(resolve => setTimeout(resolve, 2000));
        continue;
      }

      const jobsToProcess = pendingJobs.slice(0, this.maxConcurrent - processingJobs.length);
      
      for (const job of jobsToProcess) {
        this.processJob(job);
      }

      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }

  private async processJob(job: DeploymentJob): Promise<void> {
    try {
      console.log(`Processing deployment job ${job.id} for bot ${job.botId}`);
      job.status = 'processing';

      // Update deployment status
      await storage.updateDeployment(job.deploymentId, {
        status: 'deploying',
      });

      // Broadcast update
      if (global.broadcastUpdate) {
        global.broadcastUpdate({
          type: 'deployment_update',
          deploymentId: job.deploymentId,
          botId: job.botId,
          status: 'deploying',
        });
      }

      // Simulate deployment process
      await new Promise(resolve => setTimeout(resolve, 3000));

      // Start the bot
      await botManager.startBot(job.botId);

      // Update deployment as successful
      await storage.updateDeployment(job.deploymentId, {
        status: 'success',
        deployedAt: new Date(),
      });

      job.status = 'completed';
      console.log(`Deployment job ${job.id} completed successfully`);

      // Broadcast success
      if (global.broadcastUpdate) {
        global.broadcastUpdate({
          type: 'deployment_update',
          deploymentId: job.deploymentId,
          botId: job.botId,
          status: 'success',
        });
      }

    } catch (error) {
      console.error(`Deployment job ${job.id} failed:`, error);
      job.status = 'failed';

      // Update deployment as failed
      await storage.updateDeployment(job.deploymentId, {
        status: 'failed',
        failedAt: new Date(),
        logs: error instanceof Error ? error.message : 'Unknown error',
      });

      // Update bot status
      await storage.updateBot(job.botId, { status: 'failed' });

      // Broadcast failure
      if (global.broadcastUpdate) {
        global.broadcastUpdate({
          type: 'deployment_update',
          deploymentId: job.deploymentId,
          botId: job.botId,
          status: 'failed',
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    } finally {
      // Remove completed/failed jobs from queue after 5 minutes
      setTimeout(() => {
        const index = this.queue.findIndex(j => j.id === job.id);
        if (index !== -1) {
          this.queue.splice(index, 1);
        }
      }, 5 * 60 * 1000);
    }
  }

  getQueueStatus() {
    return {
      total: this.queue.length,
      pending: this.queue.filter(job => job.status === 'pending').length,
      processing: this.queue.filter(job => job.status === 'processing').length,
      completed: this.queue.filter(job => job.status === 'completed').length,
      failed: this.queue.filter(job => job.status === 'failed').length,
    };
  }

  getQueueJobs() {
    return this.queue.map(job => ({
      id: job.id,
      botId: job.botId,
      status: job.status,
      createdAt: job.createdAt,
    }));
  }
}

export const queueManager = new QueueManager();
