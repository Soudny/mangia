import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createWrapper } from '@/shared/testing/create-wrapper';
import { server } from '@/shared/testing/msw-server';
import type { VersionDetails } from '@mangia/contracts/dishes';
import { TryVariationDialog } from './try-variation-dialog';

const VERSION = { id: 5, name: 'Original' } as VersionDetails;

let unmount: () => void;

const open = (answer: () => Response) => {
  const bodies: unknown[] = [];
  server.use(
    http.post('/api/versions/5/variations', async ({ request }) => {
      bodies.push(await request.json());
      return answer();
    }),
  );
  const onCreated = vi.fn();
  ({ unmount } = render(<TryVariationDialog version={VERSION} onCreated={onCreated} onClose={vi.fn()} />, {
    wrapper: createWrapper().Wrapper,
  }));
  return { bodies, onCreated };
};

const ask = (changes: string) => {
  fireEvent.change(screen.getByLabelText('What will be different?'), { target: { value: changes } });
  fireEvent.click(screen.getByText('Create variation'));
};

describe('TryVariationDialog', () => {
  beforeAll(() => {
    // jsdom may not open modal dialogs.
    HTMLDialogElement.prototype.showModal = vi.fn();
    HTMLDialogElement.prototype.close = vi.fn();
  });
  afterEach(() => {
    unmount();
  });

  it('creates the variation with what the cook says is different, and opens it', async () => {
    const { bodies, onCreated } = open(() => HttpResponse.json({ id: 9 }));

    ask('Coconut milk instead of cream');

    await waitFor(() => {
      expect(onCreated).toHaveBeenCalledWith(9);
    });
    expect(bodies).toEqual([{ changes: 'Coconut milk instead of cream' }]);
  });

  it('can copy the version unchanged', async () => {
    const { bodies, onCreated } = open(() => HttpResponse.json({ id: 9 }));

    fireEvent.click(screen.getByText('Copy it unchanged'));

    await waitFor(() => {
      expect(onCreated).toHaveBeenCalledWith(9);
    });
    expect(bodies).toEqual([{ name: 'Original (variation)' }]);
  });

  it('says why no variation was created', async () => {
    const { onCreated } = open(() =>
      HttpResponse.json({ code: 'recipe_not_changed', message: '', params: { reason: 'What should change?' } }, { status: 422 }),
    );

    ask('hm');

    expect(await screen.findByText('What should change?')).toBeTruthy();
    expect(onCreated).not.toHaveBeenCalled();
  });
});
