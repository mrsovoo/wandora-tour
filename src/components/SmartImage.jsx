import { useState } from "react";

export default function SmartImage({
  src,
  alt = "",
  className = "",
  imgClassName = "",
  position = "50% 50%",
  priority = false,
  ...rest
}) {
  const [loaded, setLoaded] = useState(false);

  return (
    <div className={`overflow-hidden bg-ink/[0.06] ${className}`}>
      <img
        src={src}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        onLoad={() => setLoaded(true)}
        style={{ objectPosition: position }}
        className={`h-full w-full object-cover transition-opacity duration-700 ${
          loaded ? "opacity-100" : "opacity-0"
        } ${imgClassName}`}
        {...rest}
      />
    </div>
  );
}
