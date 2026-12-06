import { Inject, Injectable } from '@nestjs/common';
import { and, eq, inArray, lt, sql } from 'drizzle-orm';
import { DB, type Db } from '../db/db.module.js';
import { dishes, images, variants } from '../db/schema.js';

export type NewImage = { id: string; userId: string; width: number; height: number; byteSize: number };

/** Where an image is kept in the image store. */
export const imageKey = (id: string): string => `images/${id}.webp`;

@Injectable()
export class ImagesRepository {
  constructor(@Inject(DB) private readonly db: Db) {}

  async insert(image: NewImage): Promise<void> {
    await this.db.insert(images).values(image);
  }

  /** An image's size, or null when there is none with that id. */
  async find(id: string): Promise<{ width: number; height: number; byteSize: number } | null> {
    const [row] = await this.db
      .select({ width: images.width, height: images.height, byteSize: images.byteSize })
      .from(images)
      .where(eq(images.id, id));
    return row ?? null;
  }

  async isOwned(userId: string, id: string): Promise<boolean> {
    const [row] = await this.db
      .select({ id: images.id })
      .from(images)
      .where(and(eq(images.id, id), eq(images.userId, userId)));
    return row !== undefined;
  }

  /** Images made before `cutoff` that no dish shows and no method mentions: uploads that were never used, or no longer are. */
  async unusedBefore(cutoff: Date, limit: number): Promise<string[]> {
    const rows = await this.db
      .select({ id: images.id })
      .from(images)
      .where(
        and(
          lt(images.createdAt, cutoff),
          sql`not exists (select 1 from ${dishes} where ${dishes.imageId} = ${images.id})`,
          sql`not exists (select 1 from ${variants} where position('image:' || ${images.id}::text in ${variants.instructions}) > 0)`,
        ),
      )
      .limit(limit);
    return rows.map((row) => row.id);
  }

  async delete(ids: readonly string[]): Promise<void> {
    if (ids.length === 0) return;
    await this.db.delete(images).where(inArray(images.id, [...ids]));
  }
}
