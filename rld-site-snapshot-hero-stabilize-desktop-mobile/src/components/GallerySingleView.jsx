import React, { useEffect, useMemo, useRef, useState } from "react";

export default function GallerySingleView({
  title = "",
  images = [],
  startIndex = 0,
}) {
  const list = useMemo(() => (Array.isArray(images) ? images : []), [images]);

  const safeStart = (() => {
    const n = parseInt(startIndex, 10);
    if (!Number.isFinite(n)) return 0;
    return Math.max(0, Math.min(n, Math.max(0, list.length - 1)));
  })();

  const [idx, setIdx] = useState(safeStart);

  const imageStageRef = useRef(null);

  // keep index in sync if route changes startIndex
  useEffect(() => {
    setIdx(safeStart);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [safeStart]);

  const cur = list[idx] || "";
  const canPrev = idx > 0;
  const canNext = idx < list.length - 1;

  const goPrev = () => {
    if (!canPrev) return;
    setIdx((v) => Math.max(0, v - 1));
  };

  const goNext = () => {
    if (!canNext) return;
    setIdx((v) => Math.min(list.length - 1, v + 1));
  };

  // Mobile swipe (pointer-based, no dependencies)
  const swipeRef = useRef({
    active: false,
    x0: 0,
    y0: 0,
    t0: 0,
    pointerId: null,
  });

  const onPointerDown = (e) => {
    // only primary touch/pen/mouse
    if (e.button !== undefined && e.button !== 0) return;
    swipeRef.current = {
      active: true,
      x0: e.clientX,
      y0: e.clientY,
      t0: Date.now(),
      pointerId: e.pointerId ?? null,
    };
  };

  const onPointerUp = (e) => {
    const s = swipeRef.current;
    if (!s.active) return;
    swipeRef.current.active = false;

    const dx = e.clientX - s.x0;
    const dy = e.clientY - s.y0;
    const dt = Date.now() - s.t0;

    // Require a mostly-horizontal gesture; avoid triggering on scroll.
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);
    const minX = 44; // px
    const maxY = 60; // px
    const maxTime = 650; // ms

    if (absX < minX) return;
    if (absY > maxY) return;
    if (dt > maxTime) return;

    if (dx > 0) goPrev();
    else goNext();
  };

  // Touch fallback for iOS Safari (some environments won't consistently fire pointer events)
  const onTouchStart = (e) => {
    const t = e.touches && e.touches[0];
    if (!t) return;
    swipeRef.current = {
      active: true,
      x0: t.clientX,
      y0: t.clientY,
      t0: Date.now(),
      pointerId: null,
    };
  };

  const onTouchEnd = (e) => {
    const s = swipeRef.current;
    if (!s.active) return;
    swipeRef.current.active = false;

    const t = e.changedTouches && e.changedTouches[0];
    if (!t) return;
    const dx = t.clientX - s.x0;
    const dy = t.clientY - s.y0;
    const dt = Date.now() - s.t0;

    const absX = Math.abs(dx);
    const absY = Math.abs(dy);
    const minX = 44;
    const maxY = 60;
    const maxTime = 650;

    if (absX < minX) return;
    if (absY > maxY) return;
    if (dt > maxTime) return;

    if (dx > 0) goPrev();
    else goNext();
  };

  // iOS Safari can treat horizontal swipes as scroll/back-gesture unless we prevent default
  // ONLY after we detect a horizontal intent. Use native listeners so we can set passive:false.
  useEffect(() => {
    const el = imageStageRef.current;
    if (!el) return;

    let active = false;
    let x0 = 0;
    let y0 = 0;
    let lock = null; // 'x' | 'y'

    const ts = (e) => {
      const t = e.touches && e.touches[0];
      if (!t) return;
      active = true;
      lock = null;
      x0 = t.clientX;
      y0 = t.clientY;
    };

    const tm = (e) => {
      if (!active) return;
      const t = e.touches && e.touches[0];
      if (!t) return;
      const dx = t.clientX - x0;
      const dy = t.clientY - y0;
      const absX = Math.abs(dx);
      const absY = Math.abs(dy);

      if (lock == null && (absX > 10 || absY > 10)) {
        lock = absX > absY * 1.2 ? "x" : "y";
      }

      if (lock === "x") e.preventDefault();
    };

    const te = () => {
      active = false;
      lock = null;
    };

    el.addEventListener("touchstart", ts, { passive: true });
    el.addEventListener("touchmove", tm, { passive: false });
    el.addEventListener("touchend", te, { passive: true });
    el.addEventListener("touchcancel", te, { passive: true });

    return () => {
      el.removeEventListener("touchstart", ts);
      el.removeEventListener("touchmove", tm);
      el.removeEventListener("touchend", te);
      el.removeEventListener("touchcancel", te);
    };
  }, []);

  // keyboard navigation
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "ArrowRight") goNext();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canPrev, canNext, list.length]);

  // action row helpers (download/open)
  const downloadCurrent = () => {
    try {
      if (!cur) return;
      const a = document.createElement("a");
      a.href = cur;
      a.download = "";
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch {
      // ignore
    }
  };

  const openInNewTab = () => {
    try {
      if (!cur) return;
      window.open(cur, "_blank", "noopener,noreferrer");
    } catch {
      // ignore
    }
  };

  return (
    <div id="gallerySingleRoot" className="gsv wrap">
      <div className="stage" aria-label={title ? `${title} image viewer` : "image viewer"}>
        <div
          className="imageStage"
          ref={imageStageRef}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => (swipeRef.current.active = false)}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
          onTouchCancel={() => (swipeRef.current.active = false)}
        >
          {/* image */}
          <img className="mainImg" src={cur} alt="" />

          {/* arrows */}
          <div className="gsvNav" aria-hidden="false">
            <button
              className="navBtn left"
              type="button"
              onClick={goPrev}
              aria-label="Previous image"
              title="Previous"
              disabled={!canPrev}
            >
              ‹
            </button>

            <button
              className="navBtn right"
              type="button"
              onClick={goNext}
              aria-label="Next image"
              title="Next"
              disabled={!canNext}
            >
              ›
            </button>
          </div>
        </div>

        {/* dots */}
        <div className="dotsRow" aria-label="Image navigation">
          {list.map((_, i) => (
            <button
              key={i}
              type="button"
              className={`dot ${i === idx ? "active" : ""}`}
              aria-label={`Go to image ${i + 1}`}
              onClick={() => setIdx(i)}
            />
          ))}
        </div>
      </div>

      {/* action row */}
      <div className="actions" aria-label="Image actions">
        <button className="actBtn" type="button" onClick={downloadCurrent}>
          download
        </button>
        <button className="actBtn" type="button" onClick={openInNewTab}>
          open
        </button>
        <div className="meta">
          <span className="count">
            {list.length ? `${idx + 1} / ${list.length}` : ""}
          </span>
        </div>
      </div>

      <style>{`
        #gallerySingleRoot.gsv {
          width: 100%;
        }

        /* ✅ Fullscreen: full-bleed within centered site wrapper (match HeroSlideshow) */
        :fullscreen #gallerySingleRoot.wrap {
          width: 100vw;
          max-width: none;
          position: relative;
          left: 50%;
          margin-left: -50vw;
          margin-right: -50vw;
        }

        #gallerySingleRoot .stage {
          position: relative;
          width: 100%;
          height: clamp(520px, 82vh, 820px);
          overflow: hidden;
          background: #000;

          --side-pad: 56px;
          --bottom-space: 56px;
          --arrow-pad: 56px;
          --arrow-pad: 56px;

          display: grid;
          grid-template-rows: 1fr var(--bottom-space);
          padding: 0 var(--side-pad);
          box-sizing: border-box;
        }

        

        #gallerySingleRoot .imageStage {
          grid-row: 1;
          min-height: 0;
          min-width: 0;
          position: relative;

          display: flex;
          align-items: flex-end;
          justify-content: center;

          /* Reserve a calm left/right gutter for arrows, so they don't sit on the image */
          padding-inline: var(--arrow-pad);

          /* iOS: capture horizontal swipes while still allowing vertical scroll */
          touch-action: pan-y;

          overflow: hidden;
          background: #000;
        }

        #gallerySingleRoot .dotsRow {
          grid-row: 2;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          z-index: 12;
          /* subtle lift so dots feel "under" the work, not attached to it */
          padding-bottom: 2px;
        }
#gallerySingleRoot .mainImg {
          width: auto;
          height: auto;
          max-width: 100%;
          max-height: 100%;
          object-fit: contain;
          object-position: center center;
          display: block;
        }

        /* Nav arrows — match HeroSlideshow exactly */
        #gallerySingleRoot .gsvNav {
          position: absolute;
          inset: 0;
          z-index: 150;
          pointer-events: none;
        }

        #gallerySingleRoot .navBtn {
          pointer-events: auto;
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          width: 44px;
          height: 44px;
          border-radius: 999px;
          border: 1px solid rgba(255,255,255,.14);
          background: rgba(0,0,0,.18);
          color: rgba(255,255,255,.70);
          font-size: 28px;
          line-height: 1;
          cursor: pointer;
          opacity: 0.28;
          transition: opacity 180ms ease, background 180ms ease, border-color 180ms ease, transform 180ms ease;
        }

        #gallerySingleRoot .navBtn:hover {
          opacity: 0.62;
          border-color: rgba(255,255,255,.26);
          background: rgba(0,0,0,.28);
          transform: translateY(-50%) scale(1.02);
        }

        #gallerySingleRoot .navBtn:disabled {
          opacity: 0.12;
          cursor: default;
        }

        /* Default position (regular) — sit inside the reserved arrow gutter */
        #gallerySingleRoot .navBtn.left { left: 12px; }
        #gallerySingleRoot .navBtn.right { right: 12px; }

        /* Fullscreen: nudge closer to viewport edge (match hero) */
        :fullscreen #gallerySingleRoot .navBtn.left { left: 16px; }
        :fullscreen #gallerySingleRoot .navBtn.right { right: 16px; }

        
        #gallerySingleRoot button.dot {
          all: unset;
          box-sizing: border-box;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: transparent;
          border: 1px solid rgba(255,255,255,0.38);
          opacity: 0.6;
          cursor: pointer;
          transition: opacity 180ms ease, transform 180ms ease, background 180ms ease, border-color 180ms ease;
        }

        #gallerySingleRoot button.dot:hover {
          opacity: 0.95;
          border-color: rgba(255,255,255,0.6);
          background: rgba(255,255,255,0.10);
          transform: scale(1.12);
        }

        #gallerySingleRoot button.dot.active {
          background: rgba(255,255,255,0.10);
          opacity: 0.75;
          transform: scale(1.08);
        }

        /* action row */
        #gallerySingleRoot .actions {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          padding-top: 14px;
        }

        #gallerySingleRoot .actBtn {
          appearance: none;
          border: 1px solid rgba(255,255,255,.14);
          background: rgba(255,255,255,.02);
          color: rgba(255,255,255,.72);
          font-size: 12px;
          letter-spacing: .06em;
          text-transform: lowercase;
          padding: 7px 10px;
          border-radius: 10px;
          cursor: pointer;
          transition: background 180ms ease, border-color 180ms ease, color 180ms ease, transform 180ms ease;
        }

        #gallerySingleRoot .actBtn:hover {
          background: rgba(255,255,255,.05);
          border-color: rgba(255,255,255,.22);
          color: rgba(255,255,255,.92);
          transform: translateY(-1px);
        }

        #gallerySingleRoot .meta {
          min-width: 84px;
          text-align: center;
        }

        #gallerySingleRoot .count {
          font-size: 12px;
          letter-spacing: .06em;
          color: rgba(255,255,255,.55);
        }

        /* Fullscreen: body is fullscreen element */
        :fullscreen #gallerySingleRoot .stage {
          height: calc(100vh - 140px);
          width: 100vw;
          --side-pad: 44px;
          --bottom-space: 44px;
          --arrow-pad: 52px;
          grid-template-rows: auto var(--bottom-space) 1fr;
        }

        :fullscreen #gallerySingleRoot .imageStage {
          align-items: flex-start;
        }

        :fullscreen #gallerySingleRoot .dotsRow {
          /* keep dot spacing consistent with regular view */
          padding-top: 0;
        }


        /* In fullscreen, keep the "75%" feel but never exceed the stage (prevents clipping) */
        :fullscreen #gallerySingleRoot .mainImg {
          max-width: min(75vw, 100%);
          max-height: min(75vh, 100%);
        }

        /* Fullscreen arrow offsets — match HeroSlideshow */
        :fullscreen #gallerySingleRoot .navBtn.left { left: 16px; }
        :fullscreen #gallerySingleRoot .navBtn.right { right: 16px; }

        @media (max-width: 900px) {
          #gallerySingleRoot .stage {
            height: clamp(480px, 78vh, 740px);
            --side-pad: 32px;
            --bottom-space: 72px;
            --arrow-pad: 52px;
          }

          :fullscreen #gallerySingleRoot .stage {
            --side-pad: 28px;
            --bottom-space: 72px;
            --arrow-pad: 52px;
          }

          #gallerySingleRoot .navBtn {
            width: 40px;
            height: 40px;
            font-size: 26px;
          }
        }

        @media (max-width: 520px) {
          /* Mobile contract (requested):
             - no fullscreen control
             - image sits directly under header
             - image uses full width
             - nav arrows live below the image
          */

          #gallerySingleRoot .stage {
            height: auto;
            padding: 0;
            --side-pad: 0px;
            --arrow-pad: 0px;
            --bottom-space: 0px;
            grid-template-rows: auto auto;
          }

          #gallerySingleRoot .imageStage {
            grid-row: 1;
            display: flex;
            flex-direction: column;
            align-items: stretch;
            justify-content: flex-start;
            padding-inline: 0;
            overflow: visible;
          }

          #gallerySingleRoot .mainImg {
            width: 100%;
            max-width: 100%;
            height: auto;
            max-height: 72vh;
            object-fit: contain;
          }

          /* Move arrows into the flow, directly under the image */
          #gallerySingleRoot .gsvNav {
            position: static;
            inset: auto;
            pointer-events: auto;
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 12px 14px 0;
          }

          #gallerySingleRoot .navBtn {
            position: static;
            transform: none;
            width: 44px;
            height: 36px;
            font-size: 24px;
            opacity: 0.60;
          }

          #gallerySingleRoot .navBtn:hover {
            transform: none;
          }

          /* Dots sit right under the arrow row */
          #gallerySingleRoot .dotsRow {
            grid-row: 2;
            padding: 10px 14px 0;
          }

          #gallerySingleRoot button.dot {
            width: 6px;
            height: 6px;
          }

          /* Fullscreen overrides are irrelevant on mobile (toggle hidden), but keep safe defaults */
          :fullscreen #gallerySingleRoot .stage {
            height: auto;
            grid-template-rows: auto auto;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          #gallerySingleRoot .navBtn,
          #gallerySingleRoot .actBtn,
          #gallerySingleRoot button.dot {
            transition: none;
          }
        }
      `}</style>
    </div>
  );
}