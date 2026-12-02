import { z } from 'zod';
import { LineInput } from './line.js';

const refKey = (ref: { type: string; id: number }) => `${ref.type}:${String(ref.id)}`;

export const SaveVersionLinesCommand = z.object({
  lines: z
    .array(LineInput)
    .max(100)
    .superRefine((lines, context) => {
      const slotNames = new Set<string>();
      for (const [index, line] of lines.entries()) {
        if (line.kind !== 'slot') continue;
        const slotKey = line.slotName.toLowerCase();
        if (slotNames.has(slotKey)) context.addIssue({ code: 'custom', path: [index, 'slotName'], message: 'Choice names must be unique' });
        slotNames.add(slotKey);
        const refs = new Set<string>();
        for (const [optionIndex, option] of line.options.entries()) {
          const key = refKey(option.ref);
          if (refs.has(key)) context.addIssue({ code: 'custom', path: [index, 'options', optionIndex], message: 'Duplicate option' });
          refs.add(key);
        }
      }
    }),
});
export type SaveVersionLinesCommand = z.infer<typeof SaveVersionLinesCommand>;
