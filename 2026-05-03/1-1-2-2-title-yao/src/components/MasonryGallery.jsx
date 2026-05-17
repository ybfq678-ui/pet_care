import { useState } from "react";
import ImageLightbox from "./ImageLightbox.jsx";
import PlaceholderMedia from "./PlaceholderMedia.jsx";

export default function MasonryGallery({ items }) {
  const [previewItem, setPreviewItem] = useState(null);

  return (
    <>
      <div className="masonry-grid">
        {items.map((item) => (
          <button className="masonry-item" key={item.id} type="button" onClick={() => setPreviewItem(item)} aria-label={`放大预览 ${item.title}`}>
            <PlaceholderMedia label={item.title} ratio={`${item.aspect} / 1`} src={item.src} alt={item.alt} />
          </button>
        ))}
      </div>
      <ImageLightbox item={previewItem} onClose={() => setPreviewItem(null)} />
    </>
  );
}
