/** The public link of a shared recipe. */
export const sharedRecipeUrl = (slug: string, origin: string = window.location.origin): string => `${origin}/r/${slug}`;
