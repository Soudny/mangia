import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createWrapper } from '@/shared/testing/create-wrapper';
import type { CategoryFilter } from '../model/category-filter';
import { CategoryPills } from './category-pills';

let unmount: () => void;

const open = (value: CategoryFilter) => {
  const onChange = vi.fn();
  const categories = [
    { value: 'produce', count: 2 },
    { value: 'unsorted', count: 1 },
  ] as const;
  ({ unmount } = render(<CategoryPills value={value} total={3} categories={categories} onChange={onChange} />, {
    wrapper: createWrapper().Wrapper,
  }));
  return onChange;
};

describe('CategoryPills', () => {
  afterEach(() => {
    unmount();
  });

  it('filters by a category in one press', () => {
    const onChange = open('all');

    fireEvent.click(screen.getByRole('button', { name: /Fruit & vegetables/ }));

    expect(onChange).toHaveBeenCalledWith('produce');
  });

  it('shows everything again when the picked one is pressed', () => {
    const onChange = open('produce');

    fireEvent.click(screen.getByRole('button', { name: /Fruit & vegetables/, pressed: true }));

    expect(onChange).toHaveBeenCalledWith('all');
  });
});
