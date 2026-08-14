import { workerManager } from '../worker-orchestrator/worker-manager';
import { workerEventBus } from '../worker-orchestrator/worker-event-bus';
import { queueManager } from './queue-manager';
import ffmpeg from 'fluent-ffmpeg';
import { prisma } from '@/lib/prisma';
import path from 'path';
import fs from 'fs';

export class RenderExecutionService {
  private workerId: string | null = null;

  public initialize() {
    // 1. Create a specialized worker for EXPORT
    const worker = workerManager.createSpecializedWorker('EXPORT', { name: 'local-render-worker' });
    this.workerId = worker.id;
    workerManager.startWorker(this.workerId);

    // 2. Listen to JOB_ASSIGNED and execute it
    workerEventBus.on('JOB_ASSIGNED', async (event) => {
      if (event.workerId !== this.workerId) return;
      
      const jobId = event.data?.jobId || event.data?.id;
      if (!jobId) return;

      // Claim the job
      workerManager.claimJob(this.workerId, jobId, 'EXPORT', 'NORMAL');
    });

    workerEventBus.on('JOB_CLAIMED', async (event) => {
      if (event.workerId !== this.workerId) return;
      
      const jobId = event.data?.jobId || event.data?.id;
      if (!jobId) return;

      this.executeJob(jobId).catch(async err => {
        console.error(`[RenderExecutionService] Failed to execute job ${jobId}:`, err);
        workerManager.failJob(jobId);
        
        const job = await prisma.renderJob.findUnique({ where: { id: jobId } });
        if (job) {
          queueManager.updateJobStatus(jobId, job.userId, { status: 'FAILED', errorMessage: err.message });
        }
      });
    });
  }

  private async executeJob(jobId: string) {
    const startTime = Date.now();
    const job = await prisma.renderJob.findUnique({ where: { id: jobId } });
    
    if (!job) {
      throw new Error('Job not found');
    }

    // Announce processing
    await queueManager.updateJobStatus(jobId, job.userId, { status: 'PROCESSING', progress: 0 });
    workerEventBus.emit({ type: 'JOB_PROGRESS', workerId: this.workerId!, timestamp: new Date(), data: { jobId, progress: 0 } });

    // Ensure output directory exists
    const outputDir = path.join(process.cwd(), 'public', 'renders');
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }
    const outputPath = path.join(outputDir, `${jobId}.mp4`);

    await new Promise<void>((resolve, reject) => {
      ffmpeg()
        .input('color=c=blue:s=1280x720:d=3')
        .inputFormat('lavfi')
        .output(outputPath)
        .on('progress', (progress) => {
          const p = Math.min(Math.floor((progress.percent || 50)), 99);
          workerEventBus.emit({ type: 'JOB_PROGRESS', workerId: this.workerId!, timestamp: new Date(), data: { jobId, progress: p } });
          queueManager.updateJobStatus(jobId, job.userId, { progress: p }).catch(() => {});
        })
        .on('end', () => resolve())
        .on('error', (err) => reject(err))
        .run();
    });

    // Job completed
    const durationMs = Date.now() - startTime;
    workerManager.completeJob(jobId, durationMs);
    await queueManager.updateJobStatus(jobId, job.userId, { status: 'COMPLETED', progress: 100 });
    
    workerEventBus.emit({
      type: 'JOB_COMPLETED',
      workerId: this.workerId!,
      timestamp: new Date(),
      data: { jobId, durationMs, url: `/renders/${jobId}.mp4` }
    });
  }
}

export const renderExecutionService = new RenderExecutionService();
