import { useState } from "react";

export default function PlaceholderMedia({ label, ratio = "16 / 10", className = "", src, alt }) {
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = Boolean(src) && !imageFailed;

  return (
    <div
      className={`placeholder-media ${showImage ? "has-image" : ""} ${className}`}
      style={{ "--media-ratio": ratio }}
      role="img"
      aria-label={alt || `${label} 占位区域`}
    >
      {showImage ? (
        <img src={src} alt={alt || label} onError={() => setImageFailed(true)} />
      ) : (
        <span>{label}</span>
      )}
    </div>
  );
}
