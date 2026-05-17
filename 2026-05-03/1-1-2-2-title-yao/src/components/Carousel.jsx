import { useEffect, useMemo, useState } from "react";
import PlaceholderMedia from "./PlaceholderMedia.jsx";

export default function Carousel({ slides }) {
  const [current, setCurrent] = useState(0);

  const activeSlide = useMemo(() => slides[current], [current, slides]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCurrent((value) => (value + 1) % slides.length);
    }, 4200);

    return () => window.clearInterval(timer);
  }, [slides.length]);

  const goTo = (index) => setCurrent(index);
  const previous = () => setCurrent((value) => (value - 1 + slides.length) % slides.length);
  const next = () => setCurrent((value) => (value + 1) % slides.length);

  return (
    <div className="carousel" aria-roledescription="carousel" aria-label="核心内容轮播">
      <div className="carousel-stage">
        <PlaceholderMedia label={activeSlide.title} ratio="16 / 9" src={activeSlide.src} alt={activeSlide.alt} />
        <div className="carousel-glow" aria-hidden="true" />
      </div>

      <div className="carousel-controls">
        <button className="icon-button" type="button" onClick={previous} aria-label="上一张">
          <span aria-hidden="true">‹</span>
        </button>
        <div className="carousel-dots" role="tablist" aria-label="选择轮播图">
          {slides.map((slide, index) => (
            <button
              className={index === current ? "dot active" : "dot"}
              key={slide.id}
              type="button"
              onClick={() => goTo(index)}
              aria-label={`查看${slide.title}`}
              aria-selected={index === current}
            />
          ))}
        </div>
        <button className="icon-button" type="button" onClick={next} aria-label="下一张">
          <span aria-hidden="true">›</span>
        </button>
      </div>
    </div>
  );
}
