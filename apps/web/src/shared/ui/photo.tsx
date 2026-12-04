import { imagePath } from '@mangia/contracts/images';

type Props = {
  /** A stored image's id, or the web address of a photo a recipe page shows. */
  image: { id: string } | { url: string };
  alt: string;
  className?: string;
};

/** A photo, loaded when it comes into view. A page's photo is fetched without telling the page where it is shown. */
export function Photo({ image, alt, className = '' }: Props) {
  return (
    <img
      src={'id' in image ? imagePath(image.id) : image.url}
      alt={alt}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      className={`bg-line/40 object-cover ${className}`}
    />
  );
}
