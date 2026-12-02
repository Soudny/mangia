let counter = 0;

export const newDraftKey = (): string => {
  counter += 1;
  return `draft-${String(counter)}`;
};
