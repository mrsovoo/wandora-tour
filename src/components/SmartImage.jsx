import { useEffect, useRef, useState } from "react";

/**
 * Rasm: yuklanguncha yumshoq gradient turadi (kulrang bo‘sh quti emas),
 * `priority` — birinchi ekran (LCP) rasmi uchun: lazy emas, darhol yuklanadi.
 * Xato bo‘lsa — gradient qoladi, singan rasm ikonkasi chiqmaydi.
 */
export default function SmartImage({
  src,
  alt = "",
  className = "",
  imgClassName = "",
  position = "50% 50%",
  priority = false,
  sizes,
  ...rest
}) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const imgRef = useRef(null);

  // Keshdan darhol kelgan rasmlar uchun (onLoad o‘tkazib yuborilishi mumkin).
  useEffect(() => {
    setLoaded(false);
    setFailed(false);
    const img = imgRef.current;
    if (img?.complete && img.naturalWidth > 0) setLoaded(true);
  }, [src]);

  return (
    <div
      className={`relative overflow-hidden bg-[linear-gradient(135deg,#e8eef6_0%,#d7e3f1_55%,#e6edf6_100%)] ${className}`}
    >
      {!failed && (
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          sizes={sizes}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          fetchPriority={priority ? "high" : undefined}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          style={{ objectPosition: position }}
          className={`h-full w-full object-cover transition-opacity duration-700 ${
            loaded ? "opacity-100" : "opacity-0"
          } ${imgClassName}`}
          {...rest}
        />
      )}
    </div>
  );
}
