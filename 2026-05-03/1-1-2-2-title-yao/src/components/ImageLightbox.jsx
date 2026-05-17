import { useEffect, useState } from "react";
import PlaceholderMedia from "./PlaceholderMedia.jsx";

export default function ImageLightbox({ item, onClose }) {
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    if (!item) return undefined;

    setZoom(1);
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
      if (event.key === "+" || event.key === "=") setZoom((value) => Math.min(value + 0.15, 2));
      if (event.key === "-") setZoom((value) => Math.max(value - 0.15, 0.75));
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={`${item.title} 预览`}>
      <button className="lightbox-backdrop" type="button" aria-label="关闭预览" onClick={onClose} />
      <div className="lightbox-panel">
        <div className="lightbox-toolbar">
          <p>{item.title}</p>
          <div className="lightbox-actions">
            <button type="button" className="icon-button" onClick={() => setZoom((value) => Math.max(value - 0.15, 0.75))} aria-label="缩小">
              <span aria-hidden="true">−</span>
            </button>
            <span className="zoom-value">{Math.round(zoom * 100)}%</span>
            <button type="button" className="icon-button" onClick={() => setZoom((value) => Math.min(value + 0.15, 2))} aria-label="放大">
              <span aria-hidden="true">+</span>
            </button>
            <button type="button" className="icon-button" onClick={onClose} aria-label="关闭">
              <span aria-hidden="true">×</span>
            </button>
          </div>
        </div>
        <div className="lightbox-viewport">
          <div className="lightbox-media" style={{ transform: `scale(${zoom})` }}>
            <PlaceholderMedia label={item.title} ratio={`${Math.max(item.aspect || 1.2, 0.55)} / 1`} src={item.src} alt={item.alt} />
          </div>
        </div>
      </div>
    </div>
  );
}
