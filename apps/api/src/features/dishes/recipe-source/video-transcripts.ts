/** Fetches what is said in a video. Answers null when there is no transcript or it cannot be had right now. */
export abstract class VideoTranscripts {
  abstract get(videoUrl: string): Promise<string | null>;
}
