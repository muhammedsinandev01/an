import type { ImageAsset } from '../data/content';

interface ImgProps {
  asset: ImageAsset;
  alt: string;
  /** `sizes` attribute — describe the rendered width at each breakpoint */
  sizes: string;
  className?: string;
  priority?: boolean;
  /** CSS object-position, e.g. "50% 70%" */
  position?: string;
}

/** Responsive <picture> with AVIF + WebP sources and explicit dimensions (no CLS). */
export function Img({ asset, alt, sizes, className = '', priority = false, position }: ImgProps) {
  const set = (ext: string) => asset.widths.map((w) => `${asset.base}-${w}.${ext} ${w}w`).join(', ');
  const fallback = `${asset.base}-${asset.widths[asset.widths.length - 1]}.webp`;
  return (
    <picture>
      <source type="image/avif" srcSet={set('avif')} sizes={sizes} />
      <source type="image/webp" srcSet={set('webp')} sizes={sizes} />
      <img
        src={fallback}
        alt={alt}
        width={asset.w}
        height={asset.h}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        {...(priority ? { fetchPriority: 'high' as const } : {})}
        className={className}
        style={position ? { objectPosition: position } : undefined}
        draggable={false}
      />
    </picture>
  );
}
