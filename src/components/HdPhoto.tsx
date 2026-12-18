/** Client site photos and 3D illustrations shipped at 560 and 1080 px wide (public/assets/hd). */
export function HdPhoto({
  name,
  alt,
  sizes,
  className = '',
  width = 1080,
  height = 1440,
}: {
  name: string;
  alt: string;
  sizes: string;
  className?: string;
  width?: number;
  height?: number;
}) {
  const url = (w: number) => `/assets/hd/${name}-${w}.webp`;
  return (
    <img
      src={url(1080)}
      srcSet={`${url(560)} 560w, ${url(1080)} 1080w`}
      sizes={sizes}
      alt={alt}
      width={width}
      height={height}
      loading="lazy"
      decoding="async"
      className={className}
    />
  );
}
