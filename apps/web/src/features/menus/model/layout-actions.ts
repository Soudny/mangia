import { newDraftKey } from '@/shared/drafts/new-draft-key';
import type { DraftLayout } from './draft-layout';
import { addDish, addSection, moveDish, moveDishToBucket, moveSection, removeDish, removeSection, renameSection } from './layout-moves';

export type LayoutActions = {
  moveDish: (bucket: number, index: number, by: number) => void;
  moveDishTo: (from: number, dishId: number, to: number) => void;
  addDish: (bucket: number, dishId: number) => void;
  removeDish: (bucket: number, dishId: number) => void;
  renameSection: (index: number, name: string) => void;
  moveSection: (index: number, by: number) => void;
  removeSection: (index: number) => void;
  addSection: () => void;
};

export const bindLayoutActions = (layout: DraftLayout, change: (next: DraftLayout) => void): LayoutActions => ({
  moveDish: (bucket, index, by) => {
    change(moveDish(layout, bucket, index, by));
  },
  moveDishTo: (from, dishId, to) => {
    change(moveDishToBucket(layout, from, dishId, to));
  },
  addDish: (bucket, dishId) => {
    change(addDish(layout, bucket, dishId));
  },
  removeDish: (bucket, dishId) => {
    change(removeDish(layout, bucket, dishId));
  },
  renameSection: (index, name) => {
    change(renameSection(layout, index, name));
  },
  moveSection: (index, by) => {
    change(moveSection(layout, index, by));
  },
  removeSection: (index) => {
    change(removeSection(layout, index));
  },
  addSection: () => {
    change(addSection(layout, newDraftKey()));
  },
});
