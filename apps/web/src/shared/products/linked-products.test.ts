import { describe, expect, it } from 'vitest';
import { preferring, withLinked, withoutLinked } from './linked-products';

const gouda = { ean: '111', label: 'Gouda' };
const edam = { ean: '222', label: 'Edam' };
const brie = { ean: '333', label: 'Brie' };

describe('linked products', () => {
  it('adds a product last, once', () => {
    expect(withLinked([gouda], edam)).toEqual([gouda, edam]);
    expect(withLinked([gouda, edam], edam)).toEqual([gouda, edam]);
  });

  it('stops adding at the most an ingredient can have', () => {
    const many = Array.from({ length: 10 }, (_, index) => ({ ean: String(1000 + index), label: `P${String(index)}` }));
    expect(withLinked(many, brie)).toHaveLength(10);
  });

  it('moves a product first, keeping the others’ order', () => {
    expect(preferring([gouda, edam, brie], '333')).toEqual([brie, gouda, edam]);
  });

  it('removes a product', () => {
    expect(withoutLinked([gouda, edam], '111')).toEqual([edam]);
  });
});
