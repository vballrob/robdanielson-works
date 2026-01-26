import { useEffect, useRef, useState } from "react";
import "swiper/css";
import "swiper/css/effect-fade";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, EffectFade, Keyboard } from "swiper/modules";

// ✅ Single source of truth for hero slide ordering.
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
  const stageRef = useRef(null);
  const swiperRef = useRef(null);

  const [uiVisible, setUiVisible] = useState(true);
  const [activeIdx, setActiveIdx] = useState(0);

  const idleTimerRef = useRef(null);
  const swipeRef = useRef({ x0: 0, y0: 0, t0: 0, active: false, lock: null });

  const prev = () => swiperRef.current?.slidePrev?.();
  const next = () => swiperRef.current?.slideNext?.();

  const goTo = (idx) => {
    const s = swiperRef.current;
    if (!s) return;
    s.slideToLoop?.(idx);
  };

  // Fade UI in on activity; fade out after idle delay (desktop only; mobile hides overlay UI).
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;

    const showUI = () => {
      setUiVisible(true);
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = window.setTimeout(() => setUiVisible(false), 1600);
    };

    showUI();

    hero.addEventListener("mousemove", showUI, { passive: true });
    hero.addEventListener("mouseenter", showUI, { passive: true });
    hero.addEventListener("pointerdown", showUI, { passive: true });
    hero.addEventListener("touchstart", showUI, { passive: true });
    window.addEventListener("keydown", showUI);

    return () => {
      hero.removeEventListener("mousemove", showUI);
      hero.removeEventListener("mouseenter", showUI);
      hero.removeEventListener("pointerdown", showUI);
      hero.removeEventListener("touchstart", showUI);
      window.removeEventListener("keydown", showUI);
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
    };
  }, []);

  // iPhone Safari: ensure a deterministic swipe path even if Swiper touch handling is flaky.
  // We attach in *capture* phase so Swiper cannot stopPropagation() before we see events.
  useEffect(() => {
    const stage = stageRef.current || heroRef.current;
    if (!stage) return;

    const onTs = (e) => {
      const t = e.touches && e.touches[0];
      if (!t) return;
      swipeRef.current = {
        x0: t.clientX,
        y0: t.clientY,
        t0: Date.now(),
        active: true,
        lock: null,
      };
    };

    const onTm = (e) => {
      const s = swipeRef.current;
      if (!s.active) return;
      const t = e.touches && e.touches[0];
      if (!t) return;

      const dx = t.clientX - s.x0;
      const dy = t.clientY - s.y0;
      const absX = Math.abs(dx);
      const absY = Math.abs(dy);

      if (s.lock == null && (absX > 10 || absY > 10)) {
        s.lock = absX > absY * 1.2 ? "x" : "y";
      }

      // If we've committed to a horizontal gesture, prevent the browser from turning
      // it into a scroll/back-swipe. This dramatically increases iOS reliability.
      if (s.lock === "x") {
        e.preventDefault();
      }
    };

    const onTe = (e) => {
      const s = swipeRef.current;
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
      if (absY > 80) return;
      if (dt > 650) return;

      if (dx > 0) prev();
      else next();
    };

    const onTc = () => {
      swipeRef.current.active = false;
    };

    stage.addEventListener("touchstart", onTs, { passive: true, capture: true });
    stage.addEventListener("touchmove", onTm, { passive: false, capture: true });
    stage.addEventListener("touchend", onTe, { passive: true, capture: true });
    stage.addEventListener("touchcancel", onTc, { passive: true, capture: true });

    return () => {
      stage.removeEventListener("touchstart", onTs, { capture: true });
      stage.removeEventListener("touchmove", onTm, { capture: true });
      stage.removeEventListener("touchend", onTe, { capture: true });
      stage.removeEventListener("touchcancel", onTc, { capture: true });
    };
  }, []);

  return (
    <div id="heroSlideshowRoot" className="wrap">
      <div className="hero" ref={heroRef} data-fs-target>
        <Swiper
          modules={[Autoplay, EffectFade, Keyboard]}
          effect="fade"
          loop={true}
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
                <div className="stage" ref={stageRef}>
                  <img className="heroImg" src={s.src} alt={s.alt} loading={i === 0 ? "eager" : "lazy"} draggable={false} />
                </div>

                {/* Mobile controls (below image). Desktop hides this and uses overlays. */}
                <div className="heroControlsMobile" aria-label="Slide navigation">
                  <button type="button" className="mNavBtn" onClick={prev} aria-label="Previous image" title="Previous">
                    ‹
                  </button>

                  <div className="dotCluster">
                    {slides.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        className={`dot ${idx === activeIdx ? "active" : ""}`}
                        aria-label={`Go to slide ${idx + 1}`}
                        onClick={() => goTo(idx)}
                      />
                    ))}
                  </div>

                  <button type="button" className="mNavBtn" onClick={next} aria-label="Next image" title="Next">
                    ›
                  </button>
                </div>

                {/* Desktop dots (fade on idle) */}
                <div className={`heroDots uiChrome ${uiVisible ? "show" : "hide"}`} aria-label="Slide navigation">
                  {slides.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      className={`dot ${idx === activeIdx ? "active" : ""}`}
                      aria-label={`Go to slide ${idx + 1}`}
                      onClick={() => goTo(idx)}
                    />
                  ))}
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>

        {/* Desktop prev/next arrows */}
        <div className={`heroNav uiChrome ${uiVisible ? "show" : "hide"}`}>
          <button type="button" className="navBtn left" onClick={prev} aria-label="Previous image" title="Previous">
            ‹
          </button>
          <button type="button" className="navBtn right" onClick={next} aria-label="Next image" title="Next">
            ›
          </button>
        </div>
      </div>

      <style>{`
        /* Root */
        #heroSlideshowRoot.wrap { background: #000; }

        #heroSlideshowRoot .hero {
          position: relative;
          width: 100%;
          height: clamp(520px, 82vh, 820px);
          overflow: hidden;
          background: #000;
          touch-action: pan-y;
          --side-pad: 56px;
        }

        /* Swiper sits under UI */
        #heroSlideshowRoot .hero .swiper {
          position: relative;
          z-index: 1;
          touch-action: pan-y pinch-zoom;
        }

        #heroSlideshowRoot .hero .swiper,
        #heroSlideshowRoot .hero .swiper-wrapper,
        #heroSlideshowRoot .hero .swiper-slide {
          width: 100%;
          height: 100%;
          background: #000;
          overflow: hidden;
        }

        #heroSlideshowRoot .hero .swiper-slide {
          height: 100% !important;
          display: flex;
          align-items: stretch;
        }

        /* Layout: reserve bottom band for dots */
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

        #heroSlideshowRoot img.heroImg.heroImg {
          width: auto !important;
          height: auto !important;
          max-width: 100% !important;
          max-height: 100% !important;
          object-fit: contain !important;
          object-position: center center !important;
          flex: 0 0 auto !important;
          display: block !important;
        }

        /* UI chrome fade */
        #heroSlideshowRoot .uiChrome { transition: opacity 240ms ease; }
        #heroSlideshowRoot .uiChrome.hide { opacity: 0; pointer-events: none; }
        #heroSlideshowRoot .uiChrome.show { opacity: 1; pointer-events: auto; }

        /* Desktop dots in reserved band */
        #heroSlideshowRoot .heroDots {
          grid-row: 3;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          z-index: 200;
          pointer-events: auto;
          padding-bottom: 2px;
        }

        /* Dot buttons */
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

        /* Desktop arrow overlay */
        #heroSlideshowRoot .heroNav {
          position: absolute;
          inset: 0;
          z-index: 150;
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
        #heroSlideshowRoot .navBtn.left { left: 18px; }
        #heroSlideshowRoot .navBtn.right { right: 18px; }

        /* Fullscreen: keep existing desktop behavior */
        :fullscreen #heroSlideshowRoot.wrap {
          width: 100vw;
          max-width: none;
          position: relative;
          left: 50%;
          margin-left: -50vw;
          margin-right: -50vw;
        }

        :fullscreen #heroSlideshowRoot .hero {
          height: calc(100vh - 140px);
          width: 100vw;
          --side-pad: 44px;
        }
        :fullscreen #heroSlideshowRoot .stage { align-items: flex-start; }
        :fullscreen #heroSlideshowRoot .slide {
          --bottom-space: 44px;
          grid-template-rows: var(--top-space) auto var(--bottom-space) 1fr;
        }
        :fullscreen #heroSlideshowRoot img.heroImg.heroImg {
          max-width: min(75vw, 100%) !important;
          max-height: min(75vh, 100%) !important;
        }
        :fullscreen #heroSlideshowRoot .navBtn.left { left: 16px; }
        :fullscreen #heroSlideshowRoot .navBtn.right { right: 16px; }

        /* Responsive */
        @media (max-width: 900px) {
          #heroSlideshowRoot .hero {
            height: clamp(480px, 78vh, 740px);
            --side-pad: 44px;
          }
          #heroSlideshowRoot .slide { --bottom-space: 72px; }
          :fullscreen #heroSlideshowRoot .slide { --bottom-space: 72px; }
        }

        /* Mobile contract: full-width image, controls below, no overlays */
        @media (hover: none) and (pointer: coarse) {
          #heroSlideshowRoot .hero { height: auto; --side-pad: 0px; overflow: visible; }
          #heroSlideshowRoot .hero .swiper,
          #heroSlideshowRoot .hero .swiper-wrapper,
          #heroSlideshowRoot .hero .swiper-slide { height: auto; overflow: visible; }

          #heroSlideshowRoot .slide {
            grid-template-rows: auto auto;
            padding: 0;
            --bottom-space: 0px;
          }

          #heroSlideshowRoot .stage { align-items: flex-start; padding: 0; }

          #heroSlideshowRoot img.heroImg.heroImg {
            width: 100% !important;
            max-width: 100% !important;
            height: auto !important;
            max-height: 70vh !important;
          }

          /* Hide desktop overlays */
          #heroSlideshowRoot .heroNav,
          #heroSlideshowRoot .heroDots { display: none; }

          /* Show mobile controls row */
          #heroSlideshowRoot .heroControlsMobile {
            display: grid;
            grid-template-columns: 44px 1fr 44px;
            align-items: center;
            padding: 12px 14px 0;
            gap: 0;
          }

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

          #heroSlideshowRoot .mNavBtn:active { opacity: 0.82; }

          #heroSlideshowRoot .dotCluster {
            display: flex;
            justify-content: center;
            gap: 10px;
          }

          #heroSlideshowRoot button.dot { width: 6px; height: 6px; }
        }

        @media (prefers-reduced-motion: reduce) {
          #heroSlideshowRoot .uiChrome,
          #heroSlideshowRoot button.dot,
          #heroSlideshowRoot .navBtn { transition: none; }
        }
      `}</style>
    </div>
  );
}
