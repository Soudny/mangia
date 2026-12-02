import type { Readable } from 'node:stream';
import { open, type Entry, type ZipFile } from 'yauzl';

export class ZipReader {
  private constructor(
    private readonly zip: ZipFile,
    private readonly entries: Map<string, Entry>,
  ) {}

  static open(path: string): Promise<ZipReader> {
    return new Promise((resolve, reject) => {
      open(path, { lazyEntries: true, autoClose: false }, (error, zip) => {
        if (error) {
          reject(error);
          return;
        }
        ZipReader.readEntries(zip).then((entries) => {
          resolve(new ZipReader(zip, entries));
        }, reject);
      });
    });
  }

  private static readEntries(zip: ZipFile): Promise<Map<string, Entry>> {
    return new Promise((resolve, reject) => {
      const entries = new Map<string, Entry>();
      zip.on('entry', (entry: Entry) => {
        if (!entry.fileName.endsWith('/')) entries.set(entry.fileName, entry);
        zip.readEntry();
      });
      zip.once('end', () => {
        resolve(entries);
      });
      zip.once('error', reject);
      zip.readEntry();
    });
  }

  has(name: string): boolean {
    return this.entries.has(name);
  }

  stream(name: string): Promise<Readable> {
    const entry = this.entries.get(name);
    if (!entry) return Promise.reject(new Error(`${name} is not in the archive`));
    return new Promise((resolve, reject) => {
      this.zip.openReadStream(entry, (error, stream) => {
        if (error) reject(error);
        else resolve(stream);
      });
    });
  }

  close(): void {
    this.zip.close();
  }
}
