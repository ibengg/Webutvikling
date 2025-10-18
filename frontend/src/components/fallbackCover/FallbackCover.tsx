import { useState, useMemo } from "react";

type CoverImageProps = {
  src?: string | null;
  alt: string;
  className?: string;
  width?: number;
  height?: number;
};

const FALLBACK_POSTER = "/fallback_cover.png";
const TMDB_IMG = "https://image.tmdb.org/t/p/w500";

export default function PosterImage({
  src,
  alt,
  className,
  width,
  height,
}: CoverImageProps) {
  // Støtt både full URL og TMDB path
  const initialSrc = useMemo(() => {
    if (!src || src.trim() === "") return FALLBACK_POSTER;
    return src.startsWith("http") ? src : `${TMDB_IMG}${src}`;
  }, [src]);

  const [imgSrc, setImgSrc] = useState<string>(initialSrc);
  const [failedOnce, setFailedOnce] = useState(false);

  return (
    <img
      src={imgSrc}
      alt={alt}
      className={className}
      width={width}
      height={height}
      loading="lazy"
      onError={() => {
        if (!failedOnce) {
          setFailedOnce(true);
          setImgSrc(FALLBACK_POSTER);
        }
      }}
      style={{ objectFit: "cover" }}
    />
  );
}
