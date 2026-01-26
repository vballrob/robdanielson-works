import React, { useEffect, useMemo, useRef, useState } from "react";

export default function GalleryViewer({ title, date, images }) {
  const initial = (() => {
    try {
      const u = new URL(window.location.href);
      const i = parseInt(u.searchParams.get("i") || "0", 10);
      return Number.isFinite(i) ? i : 0;
    } catch {
      return 0;
    }
  })();
  const [activeIndex, setActiveIndex] = useState(initial);
  const stripRef = useRef(null);
  const thumbRefs = useRef([]);

  const safeImages = useMemo(() => (Array.isArray(images) ? images : []), [images]);

  const clamp = (n) => Math.max(0, Math.min(n, safeImages.length - 1));
  const go = (idx) => setActiveIndex(clamp(idx));
  const prev = () => setActiveIndex((i) => clamp(i - 1));
  const next = () => setActiveIndex((i) => clamp(i + 1));

  // Keyboard nav (desktop)
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
      if (e.key === "Home") go(0);
      if (e.key === "End") go(safeImages.length - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [safeImages.length]);

  // When active changes, keep the corresponding thumbnail visible.
  useEffect(() => {
    const el = thumbRefs.current[activeIndex];
    if (el && typeof el.scrollIntoView === "function") {
      el.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
  }, [activeIndex]);

  if (!safeImages.length) {
    return (
      <div style={{ color: "rgba(255,255,255,.7)", letterSpacing: ".03em" }}>
        No images found for this gallery.
      </div>
    );
  }

  const activeSrc = safeImages[activeIndex];

  return (
    <div className="gv">
      <header className="gvHead">
        <div className="gvTitle">{title}</div>
        <div className="gvMeta">{date}</div>
      </header>

      <section className="gvStage" aria-label={`${title} image viewer`}>
        <button className="gvNav gvPrev" onClick={prev} aria-label="Previous image">
          ‹
        </button>

        <figure className="gvFigure">
          {/* Key: forces clean swap on image change */}
          <img key={activeSrc} src={activeSrc} alt="" className="gvImg" />
        </figure>

        <button className="gvNav gvNext" onClick={next} aria-label="Next image">
          ›
        </button>
      </section>

      <section className="gvStripWrap" aria-label="Thumbnail strip">
        <div className="gvStrip" ref={stripRef}>
          {safeImages.map((src, idx) => (
            <button
              key={src}
              className={`gvThumb ${idx === activeIndex ? "isActive" : ""}`}
              onClick={() => go(idx)}
              aria-label={`View image ${idx + 1} of ${safeImages.length}`}
              ref={(el) => (thumbRefs.current[idx] = el)}
              type="button"
            >
              <img src={src} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      </section>

      <div className="gvCount" aria-label="Image count">
        {activeIndex + 1} / {safeImages.length}
      </div>

      <style>{`
        .gv { width: 100%; }

        .gvHead {
          margin: 10px 0 14px;
        }
        .gvTitle {
          font-size: 18px;
          font-weight: 500;
          letter-spacing: .06em;
          text-transform: uppercase;
          color: rgba(255,255,255,.92);
        }
        .gvMeta {
          margin-top: 6px;
          font-size: 11px;
          letter-spacing: .06em;
          color: rgba(255,255,255,.55);
        }

        /* Full image stage */
        .gvStage {
          position: relative;
          width: 100%;
          height: min(72vh, 760px);
          margin: 10px 0 14px;
          background: #000;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .gvFigure {
          margin: 0;
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          pointer-events: none; /* keep clicks for nav buttons */
        }

        /* Always show full image: contain */
        .gvImg {
          max-width: 100%;
          max-height: 100%;
          width: auto;
          height: auto;
          object-fit: contain;
          display: block;
        }

        .gvNav {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          width: 44px;
          height: 44px;
          border-radius: 999px;
          border: 1px solid rgba(255,255,255,.18);
          background: rgba(0,0,0,.35);
          color: rgba(255,255,255,.85);
          font-size: 26px;
          line-height: 1;
          display: grid;
          place-items: center;
          cursor: pointer;
          user-select: none;
          transition: opacity 160ms ease, background 160ms ease, border-color 160ms ease;
        }
        .gvNav:hover {
          background: rgba(0,0,0,.55);
          border-color: rgba(255,255,255,.28);
        }
        .gvPrev { left: 10px; }
        .gvNext { right: 10px; }

        /* Thumbnail strip */
        .gvStripWrap {
          width: 100%;
          padding: 8px 0 0;
        }
        .gvStrip {
          display: flex;
          gap: 10px;
          overflow-x: auto;
          overflow-y: hidden;
          padding: 8px 0 12px;
          scroll-snap-type: x mandatory;
          -webkit-overflow-scrolling: touch;
        }

        .gvThumb {
          flex: 0 0 auto;
          width: 88px;
          height: 58px;
          padding: 0;
          border-radius: 8px;
          border: 1px solid rgba(255,255,255,.14);
          background: rgba(0,0,0,.2);
          cursor: pointer;
          overflow: hidden;
          scroll-snap-align: center;
          transition: border-color 160ms ease, opacity 160ms ease, transform 160ms ease;
          opacity: .78;
        }
        .gvThumb:hover { opacity: .98; }
        .gvThumb.isActive {
          opacity: 1;
          border-color: rgba(255,255,255,.38);
          transform: translateY(-1px);
        }
        .gvThumb img {
          width: 100%;
          height: 100%;
          object-fit: cover; /* thumbs can be cropped */
          display: block;
        }

        .gvCount {
          margin-top: 2px;
          font-size: 11px;
          letter-spacing: .06em;
          color: rgba(255,255,255,.5);
        }

        @media (max-width: 640px) {
          .gvStage { height: min(62vh, 620px); }
          .gvThumb { width: 76px; height: 50px; }
          .gvNav { width: 40px; height: 40px; font-size: 24px; }
        }
      `}</style>
    </div>
  );
}