/**
 * The columns every ingredient row and the headings share, so they line up: icon, photo, name, category, staple,
 * product, delete. In a narrow list the category and the product go below the name, with staple and delete at the end.
 */
export const INGREDIENT_GRID =
  'grid grid-cols-[2.25rem_3.5rem_minmax(0,1fr)_5.5rem] items-center gap-x-3 gap-y-2 px-4 ' +
  '@4xl:grid-cols-[2.25rem_3.5rem_minmax(0,1fr)_13.5rem_4.5rem_12rem_4.5rem]';
