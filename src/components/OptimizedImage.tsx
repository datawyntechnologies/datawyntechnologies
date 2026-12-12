import type { ImgHTMLAttributes } from 'react';

/**
 * Renders an <img> with a WebP <source> when the src points at a build-time
 * asset under /src/assets/images/ that has a generated .webp sibling.
 * Uploaded (/uploads/) and external images fall back to the plain <img>.
 */
function webpVariant(src?: string): string | undefined {
  if (!src) return undefined;
  if (src.includes('/src/assets/images/') && /\.jpe?g(\?|#|$)/i.test(src)) {
    return src.replace(/\.jpe?g(?=(\?|#|$))/i, '.webp');
  }
  return undefined;
}

export interface OptimizedImageProps extends ImgHTMLAttributes<HTMLImageElement> {
  src?: string;
  alt: string;
}

export function OptimizedImage({ src, alt, ...rest }: OptimizedImageProps) {
  const webp = webpVariant(src);
  const img = <img src={src} alt={alt} {...rest} />;
  if (!webp) return img;
  return (
    <picture>
      <source srcSet={webp} type="image/webp" />
      {img}
    </picture>
  );
}
