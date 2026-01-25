import React, { useMemo, useRef, useState, useEffect } from "react";

const UI_KEY = "rld_works_ui_v2";
// shape: { openSlug: string|null, scrollLeftBySlug: { [slug]: number } }

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function animateScrollTo(el, targetLeft, duration = 420) {
  if (!el) return;

  const prefersReduced =
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const maxLeft = el.scrollWidth - el.clientWidth;
  const target = Math.max(0, Math.min(targetLeft, maxLeft));

  if (prefersReduced || duration <= 0) {
    el.scrollLeft = target;
    return;
  }

  const startLeft = el.scrollLeft;
  const start = performance.now();

  function frame(now) {
    const t = Math.min(1, (now - start) / duration);
    const eased = easeInOutCubic(t);
    el.scrollLeft = startLeft + (target - startLeft) * eased;
    if (t < 1) requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

/** Robust slug extraction (supports Astro collection entries or flattened objects) */
function safeSlug(g) {
  const s = g?.slug ?? g?.data?.slug ?? g?.id ?? null;
  if (typeof s !== "string") return null;
  const trimmed = s.trim();
  return trimmed.length ? trimmed : null;
}

/** Make a safe DOM id fragment */
function slugToId(slug) {
  return String(slug).replace(/[^a-zA-Z0-9_-]/g, "-");
}

export default function WorksGalleries({ galleries = [] }) {
  const [openSlug, setOpenSlug] = useState(null);

  // Arrow enabled states (for currently open strip)
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);

  const stripRefs = useRef({}); // slug -> element

  // Persisted scroll positions
  const [scrollLeftBySlug, setScrollLeftBySlug] = useState({});
  const scrollLeftRef = useRef({}); // live values

  // RAF + idle-save timer (avoid rerender spam)
  const rafPending = useRef(false);
  const saveTimer = useRef(null);

  const items = useMemo(() => {
    const arr = Array.isArray(galleries) ? galleries : [];

    return arr
      .map((g) => {
        const slug = safeSlug(g);
        if (!slug) return null;

        const data = g?.data ?? g ?? {};
        const title = data.title ?? g?.title ?? slug;
        const date = data.date ?? g?.date ?? "";
        const images = Array.isArray(data.images)
          ? data.images
          : Array.isArray(g?.images)
          ? g.images
          : [];

        const cover = data.cover ?? g?.cover ?? images[0] ?? "";
        return { slug, title, date, cover, images };
      })
      .filter(Boolean);
  }, [galleries]);

  // ---------- persistence: load (reset on browser refresh) ----------
  useEffect(() => {
    try {
      const nav = performance.getEntriesByType("navigation")[0];
      if (nav && nav.type === "reload") {
        window.sessionStorage.removeItem(UI_KEY);
        scrollLeftRef.current = {};
        setScrollLeftBySlug({});
        setOpenSlug(null);
        return;
      }
    } catch {
      // ignore; fall through
    }

    try {
      const raw = window.sessionStorage.getItem(UI_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return;

      const os = typeof parsed.openSlug === "string" ? parsed.openSlug : null;
      const sl =
        parsed.scrollLeftBySlug && typeof parsed.scrollLeftBySlug === "object"
          ? parsed.scrollLeftBySlug
          : {};

      const cleaned = {};
      for (const [k, v] of Object.entries(sl)) {
        const n = typeof v === "number" ? v : parseFloat(String(v));
        if (Number.isFinite(n) && n >= 0) cleaned[k] = n;
      }

      scrollLeftRef.current = cleaned;
      setScrollLeftBySlug(cleaned);
      setOpenSlug(os);
    } catch {
      // ignore
    }
  }, []);

  // ---------- persistence: save ----------
  useEffect(() => {
    try {
      window.sessionStorage.setItem(
        UI_KEY,
        JSON.stringify({ openSlug, scrollLeftBySlug })
      );
    } catch {
      // ignore
    }
  }, [openSlug, scrollLeftBySlug]);

  function computeCanScroll(el) {
    if (!el) return { left: false, right: false };
    const left = el.scrollLeft;
    const max = el.scrollWidth - el.clientWidth;
    const eps = 2;
    return { left: left > eps, right: max - left > eps };
  }

  function updateArrowsForSlug(slug) {
    const el = stripRefs.current[slug];
    const { left, right } = computeCanScroll(el);
    setCanLeft(left);
    setCanRight(right);
  }

  function toggle(slug) {
    setOpenSlug((cur) => (cur === slug ? null : slug));
  }

  // When open gallery changes, restore scrollLeft and update arrows
  useEffect(() => {
    if (!openSlug) return;

    const t = window.setTimeout(() => {
      const el = stripRefs.current[openSlug];
      if (el) {
        const saved = scrollLeftRef.current[openSlug];
        if (Number.isFinite(saved)) el.scrollLeft = saved;
      }
      updateArrowsForSlug(openSlug);
    }, 0);

    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openSlug]);

  // Resize affects clientWidth/max scroll
  useEffect(() => {
    const onResize = () => {
      if (openSlug) updateArrowsForSlug(openSlug);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openSlug]);

  function scrollStrip(slug, dir) {
    const el = stripRefs.current[slug];
    if (!el) return;

    const { left, right } = computeCanScroll(el);
    if ((dir < 0 && !left) || (dir > 0 && !right)) return;

    const delta = Math.round(el.clientWidth * 0.7) * dir;
    const target = el.scrollLeft + delta;

    animateScrollTo(el, target, 420);

    window.setTimeout(() => updateArrowsForSlug(slug), 120);
    window.setTimeout(() => {
      updateArrowsForSlug(slug);
      const finalLeft = el.scrollLeft;
      scrollLeftRef.current[slug] = finalLeft;
      setScrollLeftBySlug((prev) => ({ ...prev, [slug]: finalLeft }));
    }, 460);
  }

  // Called before leaving /works to open an image page
  function rememberBeforeNavigate(slug) {
    const el = stripRefs.current[slug];
    const left = el ? el.scrollLeft : 0;
    scrollLeftRef.current = { ...scrollLeftRef.current, [slug]: left };
    setOpenSlug(slug);
    setScrollLeftBySlug((prev) => ({ ...prev, [slug]: left }));
  }

  function onStripScroll(slug, e) {
    if (openSlug !== slug) return;

    const el = e.currentTarget;
    const left = el.scrollLeft;
    scrollLeftRef.current[slug] = left;

    if (!rafPending.current) {
      rafPending.current = true;
      requestAnimationFrame(() => {
        rafPending.current = false;
        updateArrowsForSlug(slug);
      });
    }

    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => {
      setScrollLeftBySlug((prev) => ({
        ...prev,
        [slug]: scrollLeftRef.current[slug] || 0,
      }));
    }, 220);
  }

  return (
    <div className="wg">
      {items.map((g) => {
        const isOpen = openSlug === g.slug;
        const domId = `thumbs-${slugToId(g.slug)}`;

        return (
          <section key={g.slug} className="row">
            {/* Left: cover preview */}
            <button
              className="coverBtn"
              type="button"
              onClick={() => toggle(g.slug)}
              aria-expanded={isOpen}
              aria-controls={domId}
              title={isOpen ? "Hide thumbnails" : "Show thumbnails"}
            >
              <div className="coverFrame">
                {g.cover ? (
                  <img className="coverImg" src={g.cover} alt="" loading="lazy" />
                ) : (
                  <div className="coverEmpty" />
                )}
              </div>
            </button>

            {/* Right: meta + thumbnail panel */}
            <div className="right">
              <div className="meta">
                <div className="title">{g.title}</div>
                <div className="date">{g.date}</div>
              </div>

              <div id={domId} className={`thumbPanel ${isOpen ? "show" : ""}`}>
                <div className="thumbNav">
                  <button
                    type="button"
                    className="arrow"
                    onClick={() => scrollStrip(g.slug, -1)}
                    aria-label="Scroll thumbnails left"
                    title="Scroll left"
                    disabled={!isOpen || !canLeft}
                  >
                    ‹
                  </button>

                  <div className="stripMask">
                    <div
                      className="thumbStrip"
                      role="list"
                      aria-label={`${g.title} thumbnails`}
                      ref={(el) => {
                        if (el) stripRefs.current[g.slug] = el;
                      }}
                      onScroll={(e) => onStripScroll(g.slug, e)}
                    >
                      {g.images.map((src, idx) => (
                        <a
                          key={`${src}-${idx}`}
                          className="thumb"
                          // ✅ FIX: route is /works/<slug>/<i>
                          href={`/works/${g.slug}/${idx}`}
                          role="listitem"
                          aria-label={`Open ${g.title}, image ${idx + 1}`}
                          title="Open single-image view"
                          onClick={() => rememberBeforeNavigate(g.slug)}
                        >
                          <img src={src} alt="" loading="lazy" />
                        </a>
                      ))}
                    </div>

                    <div className={`fadeLeft ${isOpen && canLeft ? "on" : ""}`} />
                    <div className={`fadeRight ${isOpen && canRight ? "on" : ""}`} />
                  </div>

                  <button
                    type="button"
                    className="arrow"
                    onClick={() => scrollStrip(g.slug, 1)}
                    aria-label="Scroll thumbnails right"
                    title="Scroll right"
                    disabled={!isOpen || !canRight}
                  >
                    ›
                  </button>
                </div>

                <div className="hint">Click a thumbnail to open the image viewer.</div>
              </div>
            </div>
          </section>
        );
      })}

      <style>{`
        .wg { width: 100%; }

        .row {
          display: grid;
          grid-template-columns: minmax(240px, 460px) 1fr;
          gap: 22px;
          padding: 18px 0;
          border-bottom: 1px solid rgba(255,255,255,.08);
          align-items: start;
        }

        .coverBtn {
          appearance: none;
          border: 0;
          padding: 0;
          margin: 0;
          background: transparent;
          cursor: pointer;
          text-align: left;
        }

        .coverBtn:focus { outline: none; }
        .coverBtn:focus-visible {
          outline: 1px solid rgba(255,255,255,.25);
          outline-offset: 6px;
          border-radius: 10px;
        }

        .coverFrame {
          width: 100%;
          aspect-ratio: 16 / 9;
          overflow: hidden;
          background: #000;
          border-radius: 8px;
        }

        .coverImg {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          background: #000;
        }

        .coverEmpty {
          width: 100%;
          height: 100%;
          background: rgba(255,255,255,.03);
        }

        .right {
          display: flex;
          flex-direction: column;
          gap: 10px;
          min-width: 0;
        }

        .meta {
          display: flex;
          flex-direction: column;
          gap: 6px;
          padding-top: 2px;
        }

        .title {
          font-size: 13px;
          letter-spacing: .04em;
          color: rgba(255,255,255,.92);
        }

        .date {
          font-size: 11px;
          letter-spacing: .06em;
          color: rgba(255,255,255,.55);
        }

        .thumbPanel {
          max-height: 0;
          opacity: 0;
          overflow: hidden;
          transition: max-height 220ms ease, opacity 180ms ease;
          border: 1px solid rgba(255,255,255,.10);
          background: rgba(255,255,255,.02);
          padding: 0;
          border-radius: 10px;
        }

        .thumbPanel.show {
          max-height: 320px;
          opacity: 1;
          padding: 10px 10px 10px;
        }

        .thumbNav {
          display: grid;
          grid-template-columns: 40px 1fr 40px;
          align-items: center;
          gap: 8px;
        }

        .arrow {
          width: 40px;
          height: 40px;
          border-radius: 999px;
          border: 1px solid rgba(255,255,255,.16);
          background: rgba(0,0,0,.28);
          color: rgba(255,255,255,.85);
          font-size: 24px;
          line-height: 1;
          cursor: pointer;
          transition: background 160ms ease, border-color 160ms ease, opacity 160ms ease;
        }

        .arrow:hover:enabled {
          background: rgba(0,0,0,.5);
          border-color: rgba(255,255,255,.28);
        }

        .arrow:disabled {
          opacity: .22;
          cursor: default;
        }

        .stripMask {
          position: relative;
          min-width: 0;
        }

        .thumbStrip {
          display: flex;
          gap: 12px;
          overflow-x: auto;
          overflow-y: hidden;
          padding: 6px 0 12px;

          scroll-snap-type: none;
          -webkit-overflow-scrolling: touch;
          overscroll-behavior-x: contain;
        }

        .thumb {
          flex: 0 0 auto;
          width: 120px;
          height: 80px;

          border-radius: 10px;
          overflow: hidden;
          border: 1px solid rgba(255,255,255,.14);
          background: rgba(0,0,0,.2);

          opacity: .86;
          transform: translateZ(0);
          transition: opacity 180ms ease, border-color 180ms ease, transform 180ms ease;
        }

        .thumb:hover {
          opacity: 1;
          border-color: rgba(255,255,255,.30);
          transform: translateY(-1px);
        }

        .thumb img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          background: #000;
        }

        .fadeLeft, .fadeRight {
          position: absolute;
          top: 0;
          bottom: 0;
          width: 28px;
          pointer-events: none;
          opacity: 0;
          transition: opacity 180ms ease;
        }

        .fadeLeft {
          left: 0;
          background: linear-gradient(to right, rgba(0,0,0,.85), rgba(0,0,0,0));
        }

        .fadeRight {
          right: 0;
          background: linear-gradient(to left, rgba(0,0,0,.85), rgba(0,0,0,0));
        }

        .fadeLeft.on, .fadeRight.on {
          opacity: 0.55;
        }

        .hint {
          margin-top: 2px;
          font-size: 11px;
          letter-spacing: .05em;
          color: rgba(255,255,255,.50);
        }

        @media (max-width: 900px) {
          .row { grid-template-columns: 1fr; gap: 14px; }
          .thumbPanel.show { max-height: 380px; }
          .thumb { width: 110px; height: 72px; }
        }
      `}</style>
    </div>
  );
}