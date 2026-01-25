import { useEffect, useRef, useState } from "react";
import "swiper/css";
import "swiper/css/effect-fade";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, EffectFade, Keyboard } from "swiper/modules";

const slides = [
  { src: "/hero/01.jpg", alt: "Hero image 1" },
  { src: "/hero/02.jpg", alt: "Hero image 2" },
  { src: "/hero/03.jpg", alt: "Hero image 3" },
  { src: "/hero/04.jpg", alt: "Hero image 4" },
  { src: "/hero/05.jpg", alt: "Hero image 5" },
  { src: "/hero/06.jpg", alt: "Hero image 6" },
  { src: "/hero/07.jpg", alt: "Hero image 7" },
];

export default function HeroSlideshow() {
  const heroRef = useRef(null);
  const swiperRef = useRef(null);

  const [uiVisible, setUiVisible] = useState(true);
  const [activeIdx, setActiveIdx] = useState(0);

  const idleTimerRef = useRef(null);

  // iOS Safari can be finicky with Swiper touch in certain layouts.
  // Add a small, deterministic touch-swipe fallback (mobile only via CSS/layout).
  const touchSwipeRef = useRef({ x0: 0, y0: 0, t0: 0, active: false, lock: null });

  // Fade UI in on activity; fade out after idle delay
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;

    const showUI = () => {
      setUiVisible(true);

      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);

      const delay = 1600;
      idleTimerRef.current = window.setTimeout(() => {
        setUiVisible(false);
      }, delay);
    };

    showUI();

    hero.addEventListener("mousemove", showUI, { passive: true });
    hero.addEventListener("mouseenter", showUI, { passive: true });
    // Touch: use a single "touchstart"/pointerdown to avoid canceling taps on UI controls.
    hero.addEventListener("touchstart", showUI, { passive: true });
    hero.addEventListener("pointerdown", showUI, { passive: true });

    // Touch-swipe fallback: only interpret mostly-horizontal, quick gestures.
    const onTs = (e) => {
      const t = e.touches && e.touches[0];
      if (!t) return;
      touchSwipeRef.current = { x0: t.clientX, y0: t.clientY, t0: Date.now(), active: true, lock: null };
    };

    // IMPORTANT: iOS Safari may cancel "click"/"touchend" behaviors when it thinks a scroll is happening.
    // Use a non-passive touchmove listener to prevent vertical scroll ONLY once we detect a horizontal swipe.
    const onTm = (e) => {
      const s = touchSwipeRef.current;
      if (!s.active) return;
      const t = e.touches && e.touches[0];
      if (!t) return;

      const dx = t.clientX - s.x0;
      const dy = t.clientY - s.y0;
      const absX = Math.abs(dx);
      const absY = Math.abs(dy);

      // Decide lock direction after a small movement.
      if (s.lock == null && (absX > 10 || absY > 10)) {
        s.lock = absX > absY * 1.2 ? "x" : "y";
      }

      // If we're horizontally swiping, stop the page from interpreting it as scroll.
      if (s.lock === "x") {
        e.preventDefault();
      }
    };
    const onTe = (e) => {
      const s = touchSwipeRef.current;
      if (!s.active) return;
      s.active = false;

      const t = e.changedTouches && e.changedTouches[0];
      if (!t) return;
      const dx = t.clientX - s.x0;
      const dy = t.clientY - s.y0;
      const dt = Date.now() - s.t0;

      const absX = Math.abs(dx);
      const absY = Math.abs(dy);
      if (absX < 44) return;
      if (absY > 60) return;
      if (dt > 650) return;

      if (dx > 0) prev();
      else next();
    };

    hero.addEventListener("touchstart", onTs, { passive: true });
    hero.addEventListener("touchmove", onTm, { passive: false });
    hero.addEventListener("touchend", onTe, { passive: true });
    hero.addEventListener("touchcancel", () => (touchSwipeRef.current.active = false), { passive: true });
    window.addEventListener("keydown", showUI);

    return () => {
      hero.removeEventListener("mousemove", showUI);
      hero.removeEventListener("mouseenter", showUI);
      hero.removeEventListener("touchstart", showUI);
      hero.removeEventListener("pointerdown", showUI);
      hero.removeEventListener("touchstart", onTs);
      hero.removeEventListener("touchmove", onTm);
      hero.removeEventListener("touchend", onTe);
      window.removeEventListener("keydown", showUI);
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
    };
  }, []);

  const prev = () => swiperRef.current?.slidePrev?.();
  const next = () => swiperRef.current?.slideNext?.();

  const goTo = (idx) => {
    const s = swiperRef.current;
    if (!s) return;
    // loop-safe
    s.slideToLoop?.(idx);
  };

  return (
    <div id="heroSlideshowRoot" className="wrap">
      <div className="hero" ref={heroRef} data-fs-target>
        <Swiper
          modules={[Autoplay, EffectFade, Keyboard]}
          effect="fade"
          loop={true}
          autoHeight={true}
          allowTouchMove={true}
          touchEventsTarget="container"
          simulateTouch={true}
          touchStartPreventDefault={false}
          keyboard={{ enabled: true }}
          autoplay={{ delay: 5200, disableOnInteraction: false }}
          speed={1200}
          onSwiper={(s) => (swiperRef.current = s)}
          onSlideChange={(s) => {
            const idx = typeof s?.realIndex === "number" ? s.realIndex : 0;
            setActiveIdx(idx);
          }}
        >
          {slides.map((s, i) => (
            <SwiperSlide key={s.src}>
              <div className="slide">
                <div className="stage">
                  <img
                    className="heroImg"
                    src={s.src}
                    alt={s.alt}
                    loading={i === 0 ? "eager" : "lazy"}
                  />
                </div>

                {/* Dots (fade on idle) */}
        <div
          className={`heroDots uiChrome ${uiVisible ? "show" : "hide"}`}
          aria-label="Slide navigation"
        >
          {/* Mobile-only arrows (below image) */}
          <button
            type="button"
            className="mNavBtn mLeft"
            onClick={prev}
            aria-label="Previous image"
            title="Previous"
          >
            ‹
          </button>

          {slides.map((_, idx) => (
            <button
              key={idx}
              type="button"
              className={`dot ${idx === activeIdx ? "active" : ""}`}
              aria-label={`Go to slide ${idx + 1}`}
              onClick={() => goTo(idx)}
            />
          ))}

          <button
            type="button"
            className="mNavBtn mRight"
            onClick={next}
            aria-label="Next image"
            title="Next"
          >
            ›
          </button>
        </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>

                {/* Prev/Next arrows */}
        <div className={`heroNav uiChrome ${uiVisible ? "show" : "hide"}`}>
          <button
            type="button"
            className="navBtn left"
            onClick={prev}
            aria-label="Previous image"
            title="Previous"
          >
            ‹
          </button>

          <button
            type="button"
            className="navBtn right"
            onClick={next}
            aria-label="Next image"
            title="Next"
          >
            ›
          </button>
        </div>
      </div>

      <style>{`
        /* Root */
        #heroSlideshowRoot.wrap {
          background: #000;
        }

        #heroSlideshowRoot .hero {
          position: relative;
          width: 100%;
          height: clamp(520px, 82vh, 820px);
          overflow: hidden;
          background: #000;

          /* Mobile Safari: allow vertical scroll while we capture horizontal swipes */
          touch-action: pan-y;

          /* Expose layout vars to all child layers (including the arrow overlay) */
          --side-pad: 56px;
        }

        /* Ensure Swiper sits "under" UI layers */
        #heroSlideshowRoot .hero .swiper {
          position: relative;
          z-index: 1;

          /* Help iOS Safari recognize horizontal swipe gestures reliably */
          touch-action: pan-y pinch-zoom;
        }

        /* Swiper fills hero */
        #heroSlideshowRoot .hero .swiper,
        #heroSlideshowRoot .hero .swiper-wrapper,
        #heroSlideshowRoot .hero .swiper-slide {
          width: 100%;
          height: 100%;
          background: #000;
          overflow: hidden;
        }

        /* Height-chain fix */
        #heroSlideshowRoot .hero .swiper-slide {
          height: 100% !important;
          display: flex;
          align-items: stretch;
        }

        /* Layout: reserve bottom space for dots */
        #heroSlideshowRoot .slide {
          flex: 1;
          height: 100%;
          min-height: 0;
          background: #000;

          --top-space: 0px;
          --bottom-space: 56px;

          display: grid;
          grid-template-rows: var(--top-space) 1fr var(--bottom-space);
          padding: 0 var(--side-pad);
          box-sizing: border-box;
        }

        #heroSlideshowRoot .stage {
          grid-row: 2;
          min-height: 0;
          min-width: 0;
          display: flex;
          align-items: flex-end;
          justify-content: center;
        }

        /* Always show full image */
        #heroSlideshowRoot img.heroImg.heroImg {
          width: auto !important;
          height: auto !important;
          max-width: 100% !important;
          max-height: 100% !important;
          object-fit: contain !important;
          object-position: center center !important;
          flex: 0 0 auto !important;

          position: static !important;
          inset: auto !important;
          transform: none !important;
          animation: none !important;

          display: block !important;
        }

        /* UI chrome fade behavior */
        #heroSlideshowRoot .uiChrome {
          transition: opacity 240ms ease;
        }

        #heroSlideshowRoot .uiChrome.hide {
          opacity: 0;
          pointer-events: none;
        }

        #heroSlideshowRoot .uiChrome.show {
          opacity: 1;
          pointer-events: auto;
        }

        /* Dots (force above swiper + clickable) */
        #heroSlideshowRoot .heroDots {
          grid-row: 3;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          z-index: 200;             /* above swiper + any overlays */
          pointer-events: auto;     /* ensure clicks */
          padding-bottom: 2px;
        }

        /* Reset button defaults so hover/click work deterministically */
        #heroSlideshowRoot button.dot {
          all: unset;
          box-sizing: border-box;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: transparent;
          border: 1px solid rgba(255,255,255,0.38);
          opacity: 0.6;
          cursor: pointer;
          display: block;
          transition: opacity 180ms ease, transform 180ms ease, background 180ms ease, border-color 180ms ease;
        }

        #heroSlideshowRoot button.dot:hover {
          opacity: 0.95;
          border-color: rgba(255,255,255,0.6);
          background: rgba(255,255,255,0.10);
          transform: scale(1.12);
        }

        #heroSlideshowRoot button.dot.active {
          background: rgba(255,255,255,0.10);
          opacity: 0.75;
          transform: scale(1.08);
        }

        /* Nav arrows */
        #heroSlideshowRoot .heroNav {
          position: absolute;
          inset: 0;
          z-index: 150;           /* <- above swiper */
          pointer-events: none;
        }

        #heroSlideshowRoot .navBtn {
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

        #heroSlideshowRoot .navBtn:hover {
          opacity: 0.62;
          border-color: rgba(255,255,255,.26);
          background: rgba(0,0,0,.28);
          transform: translateY(-50%) scale(1.02);
        }

        /* Default position (regular) */
        #heroSlideshowRoot .navBtn.left { left: 18px; }
        #heroSlideshowRoot .navBtn.right { right: 18px; }

        /* ✅ Fullscreen: Full-bleed within centered site wrapper so arrows sit near viewport boundary */
        :fullscreen #heroSlideshowRoot.wrap {
          width: 100vw;
          max-width: none;
          position: relative;
          left: 50%;
          margin-left: -50vw;
          margin-right: -50vw;
        }

        /* Keep dots visible under header/menu in fullscreen */
        :fullscreen #heroSlideshowRoot .hero {
          height: calc(100vh - 140px);
          width: 100vw;
          --side-pad: 44px;
        }

        :fullscreen #heroSlideshowRoot .stage {
          align-items: flex-start;
        }

        /* ✅ The “75%” fullscreen behavior */
        :fullscreen #heroSlideshowRoot .slide {
          --top-space: 0px;
          --bottom-space: 44px;

          /* Keep dots close to the image in fullscreen by letting the stage size to content,
             then placing the dots in a fixed band directly under it (remaining space goes below). */
          grid-template-rows: var(--top-space) auto var(--bottom-space) 1fr;
        }

        /* In fullscreen, keep the "75%" feel but never exceed the stage (prevents clipping when stage is shorter) */
        :fullscreen #heroSlideshowRoot img.heroImg.heroImg {
          max-width: min(75vw, 100%) !important;
          max-height: min(75vh, 100%) !important;
        }

        /* In fullscreen, tuck arrows closer to true viewport edge */
        :fullscreen #heroSlideshowRoot .navBtn.left { left: 16px; }
        :fullscreen #heroSlideshowRoot .navBtn.right { right: 16px; }

        /* Responsive */
        @media (max-width: 900px) {
          #heroSlideshowRoot .hero {
            height: clamp(480px, 78vh, 740px);
            --side-pad: 44px;
          }
          #heroSlideshowRoot .slide {
            --bottom-space: 72px;
          }
          #heroSlideshowRoot .heroDots {
            gap: 9px;
          }

          :fullscreen #heroSlideshowRoot .slide {
            --bottom-space: 72px;
          }
        }

        @media (max-width: 520px) {
          /* Mobile: different interaction contract
             - no fullscreen control
             - image sits directly under header
             - image uses full width
             - nav arrows live below the image
          */
          #heroSlideshowRoot .hero {
            height: auto;
            --side-pad: 0px;
          }

          #heroSlideshowRoot .slide {
            grid-template-rows: auto auto;
            --bottom-space: 0px;
            padding: 0;
          }

          #heroSlideshowRoot .stage {
            align-items: flex-start;
            padding: 0;
          }

          :fullscreen #heroSlideshowRoot .hero,
          :fullscreen #heroSlideshowRoot .slide,
          :fullscreen #heroSlideshowRoot .stage {
            height: auto;
          }

          #heroSlideshowRoot img.heroImg.heroImg {
            width: 100% !important;
            max-width: 100% !important;
            height: auto !important;
            max-height: 70vh !important;
          }

          #heroSlideshowRoot .heroDots {
            grid-row: 2;
            gap: 10px;
            padding: 12px 14px 0;
            justify-content: space-between;
          }

          #heroSlideshowRoot button.dot {
            width: 6px;
            height: 6px;
          }

          /* Hide overlay arrows on mobile; use below-image arrows instead */
          #heroSlideshowRoot .heroNav { display: none; }

          #heroSlideshowRoot .mNavBtn {
            all: unset;
            width: 44px;
            height: 36px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            border: 1px solid rgba(255,255,255,.14);
            border-radius: 999px;
            background: rgba(0,0,0,.18);
            color: rgba(255,255,255,.75);
            font-size: 24px;
            line-height: 1;
            opacity: 0.60;
            cursor: pointer;
          }

          #heroSlideshowRoot .mNavBtn:active {
            opacity: 0.82;
          }

          /* Keep dots centered between arrows */
          #heroSlideshowRoot .heroDots {
            display: grid;
            grid-template-columns: 44px 1fr 44px;
            align-items: center;
          }

          #heroSlideshowRoot .heroDots .mLeft { justify-self: start; }
          #heroSlideshowRoot .heroDots .mRight { justify-self: end; }

          #heroSlideshowRoot .heroDots button.dot {
            justify-self: center;
          }

          /* Center the dot cluster */
          #heroSlideshowRoot .heroDots {
            column-gap: 0;
          }

          #heroSlideshowRoot .heroDots button.dot {
            margin: 0 4px;
          }
        }

        /* Respect reduced motion */
        @media (prefers-reduced-motion: reduce) {
          #heroSlideshowRoot .uiChrome,
          #heroSlideshowRoot .heroNav,
          #heroSlideshowRoot button.dot{
            transition: none;
          }
        }
      `}</style>
    </div>
  );
}