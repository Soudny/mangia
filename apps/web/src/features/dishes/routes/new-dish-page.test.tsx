import { fireEvent, render, screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { createWrapper } from '@/shared/testing/create-wrapper';
import { server } from '@/shared/testing/msw-server';
import { NewDishPage } from './new-dish-page';

const DRAFT = {
  name: 'Pancakes',
  description: null,
  servings: 4,
  course: 'breakfast',
  imageUrl: null,
  instructions: '1. Fry.',
  makeAheadMinutes: null,
  ingredients: [],
};

const open = (path: string) => {
  const { Wrapper } = createWrapper();
  const { unmount } = render(
    <Wrapper>
      <MemoryRouter initialEntries={[path]}>
        <NewDishPage />
      </MemoryRouter>
    </Wrapper>,
  );
  return unmount;
};

describe('NewDishPage', () => {
  it.each(['/dishes/new', '/dishes/new?start=check', '/dishes/new?start=write'])('asks for a link or a recipe at %s', (path) => {
    const unmount = open(path);

    expect(screen.getAllByRole('button')).toHaveLength(2);
    expect(screen.getByRole('button', { name: /From a link/ })).toBeDefined();
    expect(screen.getByRole('button', { name: /Paste a recipe/ })).toBeDefined();
    unmount();
  });

  it('fills in the form to check from a pasted recipe', async () => {
    server.use(http.post('/api/dishes/read-source', () => HttpResponse.json(DRAFT)));
    const unmount = open('/dishes/new');

    fireEvent.click(screen.getByRole('button', { name: /Paste a recipe/ }));
    fireEvent.change(screen.getByLabelText('Paste a recipe'), { target: { value: 'Pancakes: flour, milk and eggs; fry them.' } });
    fireEvent.click(screen.getByRole('button', { name: 'Fill in from recipe' }));

    expect(await screen.findByDisplayValue('Pancakes')).toBeDefined();
    expect(screen.getByText('Filled in. Check it before you create the dish.')).toBeDefined();
    unmount();
  });
});
