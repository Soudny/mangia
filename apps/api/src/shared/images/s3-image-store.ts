import { DeleteObjectsCommand, GetObjectCommand, NoSuchKey, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { ImagesUnavailableError } from '../errors/app-error.js';
import { ImageStore, type StoredImage } from './image-store.js';

export type BucketConfig = { endpoint: string | null; region: string; bucket: string; accessKeyId: string; secretAccessKey: string };

/** Keeps images in an S3 bucket (or an S3-compatible one, such as Cloudflare R2). The bucket stays private: the API serves them. */
export class S3ImageStore extends ImageStore {
  private readonly client: S3Client;
  private readonly bucket: string;

  constructor({ endpoint, region, bucket, accessKeyId, secretAccessKey }: BucketConfig) {
    super();
    this.bucket = bucket;
    const credentials = { accessKeyId, secretAccessKey };
    this.client = new S3Client(endpoint ? { endpoint, region, credentials, forcePathStyle: true } : { region, credentials });
  }

  async put(key: string, body: Buffer, contentType: string): Promise<void> {
    try {
      await this.client.send(new PutObjectCommand({ Bucket: this.bucket, Key: key, Body: body, ContentType: contentType }));
    } catch (error) {
      throw new ImagesUnavailableError(error);
    }
  }

  async get(key: string): Promise<StoredImage | null> {
    try {
      const object = await this.client.send(new GetObjectCommand({ Bucket: this.bucket, Key: key }));
      if (!object.Body) return null;
      return { body: Buffer.from(await object.Body.transformToByteArray()), contentType: object.ContentType ?? 'application/octet-stream' };
    } catch (error) {
      if (error instanceof NoSuchKey) return null;
      throw new ImagesUnavailableError(error);
    }
  }

  async delete(keys: readonly string[]): Promise<void> {
    if (keys.length === 0) return;
    try {
      await this.client.send(
        new DeleteObjectsCommand({ Bucket: this.bucket, Delete: { Objects: keys.map((key) => ({ Key: key })), Quiet: true } }),
      );
    } catch (error) {
      throw new ImagesUnavailableError(error);
    }
  }
}
