import { describe, expect, it } from 'vitest';
import { moveAt, removeAt, replaceAt } from './list-edits';

describe('list edits', () => {
  it('replaces, removes and moves items without changing the input', () => {
    const items = ['a', 'b', 'c'];

    expect(replaceAt(items, 1, 'x')).toEqual(['a', 'x', 'c']);
    expect(removeAt(items, 0)).toEqual(['b', 'c']);
    expect(moveAt(items, 0, 1)).toEqual(['b', 'a', 'c']);
    expect(moveAt(items, 2, -1)).toEqual(['a', 'c', 'b']);
    expect(items).toEqual(['a', 'b', 'c']);
  });
});
