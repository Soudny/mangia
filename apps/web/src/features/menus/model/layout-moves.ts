import { UNSECTIONED, type DraftLayout } from './draft-layout';

export const bucketDishIds = (layout: DraftLayout, bucket: number): number[] =>
  bucket === UNSECTIONED ? layout.unsectioned : (layout.sections[bucket]?.dishIds ?? []);

const withBucket = (layout: DraftLayout, bucket: number, dishIds: number[]): DraftLayout =>
  bucket === UNSECTIONED
    ? { ...layout, unsectioned: dishIds }
    : { ...layout, sections: layout.sections.map((section, index) => (index === bucket ? { ...section, dishIds } : section)) };

function moveItem<T>(items: readonly T[], index: number, by: number): T[] {
  const moved = [...items];
  const [item] = moved.splice(index, 1);
  if (item === undefined) return moved;
  moved.splice(index + by, 0, item);
  return moved;
}

export const moveDish = (layout: DraftLayout, bucket: number, index: number, by: number): DraftLayout =>
  withBucket(layout, bucket, moveItem(bucketDishIds(layout, bucket), index, by));

export const addDish = (layout: DraftLayout, bucket: number, dishId: number): DraftLayout =>
  withBucket(layout, bucket, [...bucketDishIds(layout, bucket), dishId]);

export const removeDish = (layout: DraftLayout, bucket: number, dishId: number): DraftLayout =>
  withBucket(
    layout,
    bucket,
    bucketDishIds(layout, bucket).filter((id) => id !== dishId),
  );

export const moveDishToBucket = (layout: DraftLayout, from: number, dishId: number, to: number): DraftLayout =>
  addDish(removeDish(layout, from, dishId), to, dishId);

export const moveSection = (layout: DraftLayout, index: number, by: number): DraftLayout => ({
  ...layout,
  sections: moveItem(layout.sections, index, by),
});

export const renameSection = (layout: DraftLayout, index: number, name: string): DraftLayout => ({
  ...layout,
  sections: layout.sections.map((section, position) => (position === index ? { ...section, name } : section)),
});

export const removeSection = (layout: DraftLayout, index: number): DraftLayout => ({
  sections: layout.sections.filter((_, position) => position !== index),
  unsectioned: [...layout.unsectioned, ...(layout.sections[index]?.dishIds ?? [])],
});

export const addSection = (layout: DraftLayout, key: string): DraftLayout => ({
  ...layout,
  sections: [...layout.sections, { key, name: '', dishIds: [] }],
});
