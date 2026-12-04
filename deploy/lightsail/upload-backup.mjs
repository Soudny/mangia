// Uploads a file to the photo bucket with the app's own S3 settings.
// Usage (from apps/api, so the SDK resolves): node upload-backup.mjs <file> <key>
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const requireFromApi = createRequire(join(process.cwd(), 'package.json'));
const { S3Client, PutObjectCommand } = requireFromApi('@aws-sdk/client-s3');

const [file, key] = process.argv.slice(2);
const env = process.env;
const client = new S3Client({
  region: env.S3_REGION,
  ...(env.S3_ENDPOINT ? { endpoint: env.S3_ENDPOINT } : {}),
  credentials: { accessKeyId: env.S3_ACCESS_KEY_ID, secretAccessKey: env.S3_SECRET_ACCESS_KEY },
});
await client.send(new PutObjectCommand({ Bucket: env.S3_BUCKET, Key: key, Body: await readFile(file), ContentType: 'application/gzip' }));
process.stdout.write(`uploaded s3://${env.S3_BUCKET}/${key}\n`);
