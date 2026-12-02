import type { LineInput } from '@mangia/contracts/dishes';
import type { GraphLine } from '../../../shared/cookbook-graph/graph.js';

export const toGraphLines = (lines: readonly LineInput[]): GraphLine[] =>
  lines.map((line) =>
    line.kind === 'item' ? { kind: 'item', ref: line.ref } : { kind: 'slot', slotName: line.slotName, options: line.options },
  );
