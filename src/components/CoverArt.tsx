import { useEffect, useState } from "react";
import { Disc3 } from "lucide-react";

interface CoverArtProps {
  src?: string;
  alt: string;
  className?: string;
}

export function CoverArt({ src, alt, className = "" }: CoverArtProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center bg-gradient-to-br from-[#191625] via-[#111315] to-[#231b35] text-[var(--luma-lime)] ${className}`}
      >
        <Disc3 className="h-1/3 w-1/3 opacity-80" strokeWidth={1.6} />
      </div>
    );
  }

  const isYoutubeThumb = src.includes("ytimg.com");

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`block object-cover ${isYoutubeThumb ? "scale-[1.36]" : ""} ${className}`}
    />
  );
}
