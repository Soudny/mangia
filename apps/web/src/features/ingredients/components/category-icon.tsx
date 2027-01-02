import { CATEGORY_ICONS } from '../model/category-icons';

type Props = { category: keyof typeof CATEGORY_ICONS; className: string };

/** A category's icon; its name is always beside it, so it is not read out. */
export function CategoryIcon({ category, className }: Props) {
  return (
    <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true" className={`shrink-0 ${className}`}>
      <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        {CATEGORY_ICONS[category].map((path) => (
          <path key={path} d={path} />
        ))}
      </g>
    </svg>
  );
}
