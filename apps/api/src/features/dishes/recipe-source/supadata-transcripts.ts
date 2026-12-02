import { Logger } from '@nestjs/common';
import { z } from 'zod';
import { VideoTranscripts } from './video-transcripts.js';

export type SupadataOptions = {
  apiKey: string | undefined;
  baseUrl?: string;
  fetch?: typeof fetch;
  sleep?: (ms: number) => Promise<void>;
  requestTimeoutMs?: number;
  jobTimeoutMs?: number;
  pollIntervalMs?: number;
};

const OK = 200;
const ACCEPTED = 202;
/** Supadata answers 206 when the video has no transcript, 403/404 when it is private or gone. */
const NO_TRANSCRIPT = new Set([206, 403, 404]);

const Transcript = z.object({ content: z.string() });
const Job = z.object({ jobId: z.string() });
const JobState = z.object({ status: z.enum(['queued', 'active', 'completed', 'failed']), content: z.string().optional() });

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
const errorMessage = (error: unknown) => (error instanceof Error ? error.message : String(error));
const textOrNull = (content: string | undefined) => (content?.trim() ? content.trim() : null);

/** Transcripts from https://supadata.ai: the video's own captions, or speech-to-text when it has none. */
export class SupadataTranscripts extends VideoTranscripts {
  private readonly logger = new Logger(SupadataTranscripts.name);
  private readonly baseUrl: string;
  private readonly fetchImpl: typeof fetch;
  private readonly sleep: (ms: number) => Promise<void>;
  private readonly requestTimeoutMs: number;
  private readonly jobTimeoutMs: number;
  private readonly pollIntervalMs: number;

  constructor(private readonly options: SupadataOptions) {
    super();
    this.baseUrl = (options.baseUrl ?? 'https://api.supadata.ai/v1').replace(/\/+$/, '');
    this.fetchImpl = options.fetch ?? fetch;
    this.sleep = options.sleep ?? wait;
    this.requestTimeoutMs = options.requestTimeoutMs ?? 60_000;
    this.jobTimeoutMs = options.jobTimeoutMs ?? 120_000;
    this.pollIntervalMs = options.pollIntervalMs ?? 1500;
  }

  async get(videoUrl: string): Promise<string | null> {
    if (!this.options.apiKey) return null;
    try {
      const query = new URLSearchParams({ url: videoUrl, text: 'true', mode: 'auto' });
      const response = await this.call(`/transcript?${query.toString()}`);
      if (response.status === OK) return textOrNull(Transcript.parse(await response.json()).content);
      if (response.status === ACCEPTED) return await this.waitForJob(Job.parse(await response.json()).jobId);
      if (!NO_TRANSCRIPT.has(response.status)) this.logger.warn(`Transcript request answered ${response.status}`);
      return null;
    } catch (error) {
      this.logger.warn(`Transcript request failed: ${errorMessage(error)}`);
      return null;
    }
  }

  private async waitForJob(jobId: string): Promise<string | null> {
    for (let waited = 0; waited < this.jobTimeoutMs; waited += this.pollIntervalMs) {
      await this.sleep(this.pollIntervalMs);
      const response = await this.call(`/transcript/${encodeURIComponent(jobId)}`);
      if (response.status !== OK) {
        this.logger.warn(`Transcript job ${jobId} answered ${response.status}`);
        return null;
      }
      const job = JobState.parse(await response.json());
      if (job.status === 'completed') return textOrNull(job.content);
      if (job.status === 'failed') return null;
    }
    this.logger.warn(`Transcript job ${jobId} took too long`);
    return null;
  }

  private call(path: string): Promise<Response> {
    return this.fetchImpl(`${this.baseUrl}${path}`, {
      headers: { 'x-api-key': this.options.apiKey ?? '' },
      signal: AbortSignal.timeout(this.requestTimeoutMs),
    });
  }
}
