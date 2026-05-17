import { useMemo, useRef, useState } from "react";
import ImageLightbox from "./ImageLightbox.jsx";
import PlaceholderMedia from "./PlaceholderMedia.jsx";

const wrapIndex = (value, length) => ((value % length) + length) % length;

export default function CircularGallery({ items, bend = 2, borderRadius = 0.14, scrollSpeed = 2.6, scrollEase = 0.05 }) {
  const [offset, setOffset] = useState(0);
  const [previewItem, setPreviewItem] = useState(null);
  const dragRef = useRef({ active: false, startX: 0, startOffset: 0 });
  const length = items.length;

  const visibleItems = useMemo(
    () =>
      items.map((item, index) => {
        let position = index - offset;
        if (position > length / 2) position -= length;
        if (position < -length / 2) position += length;
        return { item, index, position };
      }),
    [items, length, offset],
  );

  const moveTo = (value) => setOffset(wrapIndex(value, length));
  const nudge = (direction) => moveTo(Math.round(offset + direction));

  const handleWheel = (event) => {
    event.preventDefault();
    const direction = event.deltaY > 0 || event.deltaX > 0 ? 1 : -1;
    moveTo(offset + direction * scrollSpeed * scrollEase * 4);
  };

  const handlePointerDown = (event) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { active: true, startX: event.clientX, startOffset: offset };
  };

  const handlePointerMove = (event) => {
    if (!dragRef.current.active) return;
    const distance = (dragRef.current.startX - event.clientX) / 160;
    moveTo(dragRef.current.startOffset + distance * scrollSpeed);
  };

  const handlePointerUp = (event) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    dragRef.current.active = false;
    moveTo(Math.round(offset));
  };

  return (
    <>
      <div className="circular-gallery-shell" style={{ "--gallery-radius": borderRadius }} onWheel={handleWheel}>
        <div
          className="circular-gallery"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          {visibleItems.map(({ item, position }) => {
            const distance = Math.min(Math.abs(position), 3);
            const y = Math.pow(distance, 1.7) * bend * 14;
            const scale = 1 - distance * 0.12;
            const opacity = Math.max(0.25, 1 - distance * 0.22);

            return (
              <button
                className="circular-card"
                key={item.id}
                type="button"
                style={{
                  "--x": `${position * 34}%`,
                  "--y": `${y}px`,
                  "--z": `${-distance * 70}px`,
                  "--r": `${position * bend * -4}deg`,
                  "--scale": scale,
                  "--opacity": opacity,
                }}
                onClick={() => setPreviewItem({ ...item, aspect: 16 / 10 })}
                aria-label={`放大预览 ${item.title}`}
              >
                <PlaceholderMedia label={item.title} ratio="16 / 10" src={item.src} alt={item.alt} />
                <span className="circular-card-title">{item.title}</span>
              </button>
            );
          })}
        </div>

        <div className="circular-gallery-controls" aria-label="项目概览切换">
          <button className="icon-button" type="button" onClick={() => nudge(-1)} aria-label="上一个项目">
            <span aria-hidden="true">←</span>
          </button>
          <div className="carousel-dots" role="tablist" aria-label="选择项目概览">
            {items.map((item, index) => (
              <button
                className={Math.round(offset) % length === index ? "dot active" : "dot"}
                key={item.id}
                type="button"
                onClick={() => moveTo(index)}
                aria-label={`查看 ${item.title}`}
                aria-selected={Math.round(offset) % length === index}
              />
            ))}
          </div>
          <button className="icon-button" type="button" onClick={() => nudge(1)} aria-label="下一个项目">
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
      <ImageLightbox item={previewItem} onClose={() => setPreviewItem(null)} />
    </>
  );
}
