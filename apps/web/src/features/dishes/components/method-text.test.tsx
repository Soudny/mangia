import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createWrapper } from '@/shared/testing/create-wrapper';
import { diffMethod } from '../model/version-diff';
import { MethodText } from './method-text';

describe('MethodText', () => {
  it('numbers the variation’s steps and tells what the original had for those that differ', () => {
    const original = '1. Mix.\n2. Rest.\n3. Bake at 220.';
    const instructions = '1. Mix.\n2. Bake at 250.';
    const { Wrapper } = createWrapper();

    render(<MethodText instructions={instructions} comparison={{ diff: diffMethod(instructions, original), originalName: 'Classic' }} />, {
      wrapper: Wrapper,
    });

    const items = screen.getAllByRole('listitem');
    expect(items.map((item) => item.firstChild?.textContent)).toEqual(['1', '–', '2']);
    expect(screen.getAllByRole('tooltip', { hidden: true }).map((tooltip) => tooltip.textContent)).toEqual([
      'Taken out: only Classic has this step.',
      'In Classic:Bake at 220.',
    ]);
  });
});
