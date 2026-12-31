/* eslint-disable @next/next/no-img-element -- images déjà dimensionnées, ou servies par Cloudinary à la bonne largeur */
import type { CSSProperties, ImgHTMLAttributes } from 'react';

import type { Photo as TPhoto } from '@/content/nouveau-contenu';
import { imageSrcSet, imageUrl } from '@/lib/cloudinary';

/** Photo du contenu modifiable. `sizes` : place occupée à l'écran, pour ne charger que la largeur utile. */
export function Photo({
  photo,
  sizes = '100vw',
  style,
  ...reste
}: { photo: TPhoto; style?: CSSProperties } & Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt' | 'style'>) {
  // Photo pas encore choisie : l'emplacement reste vide pendant la modification.
  if (!photo.url) return null;
  const srcSet = imageSrcSet(photo.url);
  return (
    <img
      {...reste}
      src={imageUrl(photo.url, 1920)}
      srcSet={srcSet}
      sizes={srcSet && sizes}
      alt={photo.alt ?? ''}
      style={photo.cadrage ? { ...style, objectPosition: photo.cadrage } : style}
    />
  );
}
