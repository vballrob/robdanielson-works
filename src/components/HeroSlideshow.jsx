import { useEffect, useMemo, useRef, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, EffectFade, Keyboard } from "swiper/modules";

import "swiper/css";
import "swiper/css/effect-fade";

/**
 * HERO (LOCKED DESKTOP BASELINE)
 * - Desktop: fade, centered contain, dots below, overlay arrows, fullscreen scales (body/html fullscreen).
 * - Mobile: slide + autoHeight, full-width images, controls below; no overlay arrows.
 *
 * Single source of truth with responsive branches (no duplicate components).
 */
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
  const swiperRef = useRef(null);
  const heroRef = useRef(null);

  const [activeIdx, setActiveIdx] = useState(0);
  const [uiVisible, setUiVisible] = useState(true);

  const isCoarse =
    typeof window !== "undefined" &&
    window.matchMedia("(hover: none) and (pointer: coarse)").matches;

  const prev = () => swiperRef.current?.slidePrev?.();
  const next = () => swiperRef.current?.slideNext?.();
  const goTo = (i) => {
    const s = swiperRef.current;
    if (!s) return;
    if (typeof s.slideToLoop === "function") s.slideToLoop(i);
    else if (typeof s.slideTo === "function") s.slideTo(i);
  };

  // Desktop-only UI fade (do not affect mobile)
  useEffect(() => {
    if (isCoarse) return;

    let timer;
    const showUI = () => {
      setUiVisible(true);
      clearTimeout(timer);
      timer = window.setTimeout(() => setUiVisible(false), 1600);
    };

    showUI();
    const el = heroRef.current;
    el?.addEventListener("mousemove", showUI, { passive: true });
    el?.addEventListener("mouseenter", showUI, { passive: true });
    window.addEventListener("keydown", showUI);

    return () => {
      el?.removeEventListener("mousemove", showUI);
      el?.removeEventListener("mouseenter", showUI);
      window.removeEventListener("keydown", showUI);
      clearTimeout(timer);
    };
  }, [isCoarse]);

  return (
    <div id="heroSlideshowRoot" className="wrap">
      <div className="hero" ref={heroRef}>
        <Swiper
          modules={[Autoplay, EffectFade, Keyboard]}
          effect={isCoarse ? "slide" : "fade"}
          loop
          keyboard={{ enabled: true }}
          autoplay={{ delay: 5200, disableOnInteraction: false }}
          speed={isCoarse ? 320 : 1200}
          allowTouchMove
          simulateTouch
          touchStartPreventDefault={false}
          autoHeight={isCoarse}
          onSwiper={(s) => (swiperRef.current = s)}
          onSlideChange={(s) =>
            setActiveIdx(typeof s?.realIndex === "number" ? s.realIndex : 0)
          }
        >
          {slides.map((s, i) => (
            <SwiperSlide key={s.src}>
              <div className="slideInner">
                <img
                  className="heroImg"
                  src={s.src}
                  alt={s.alt}
                  draggable={false}
                  loading={i === 0 ? "eager" : "lazy"}
                />
              </div>
            </SwiperSlide>
          ))}
        </Swiper>

        {/* Dots BELOW the image (desktop + mobile) */}
        <div className="heroDotsBelow" aria-label="Slide navigation">
          {slides.map((_, idx) => (
            <button
              key={idx}
              type="button"
              className={`heroDot ${idx === activeIdx ? "active" : ""}`}
              aria-label={`Go to slide ${idx + 1}`}
              onClick={() => goTo(idx)}
            />
          ))}
        </div>

        {/* Mobile arrows BELOW the image */}
        <div className="heroMobileArrows" aria-label="Mobile navigation">
          <button
            type="button"
            className="heroRowBtn"
            onClick={prev}
            aria-label="Previous"
            title="Previous"
          >
            ‹
          </button>
          <button
            type="button"
            className="heroRowBtn"
            onClick={next}
            aria-label="Next"
            title="Next"
          >
            ›
          </button>
        </div>

        {/* Desktop overlay arrows only */}
        <div className={`heroNav ${uiVisible ? "show" : "hide"}`}>
          <button className="navBtn left" onClick={prev} aria-label="Previous">
            ‹
          </button>
          <button className="navBtn right" onClick={next} aria-label="Next">
            ›
          </button>
        </div>

        <style>{`
          /* --- Base / Desktop (LOCKED) --- */
          #heroSlideshowRoot .hero {
            position: relative;
            width: 100%;
            height: clamp(520px, 82vh, 820px);
            background: #000;
            overflow: hidden;
            display: grid;
            grid-template-rows: 1fr auto;
          }

          /* Swiper fills the hero stage on desktop */
          #heroSlideshowRoot .swiper {
            width: 100%;
            height: 100%;
            background: #000;
          }
          #heroSlideshowRoot .swiper,
          #heroSlideshowRoot .swiper-wrapper,
          #heroSlideshowRoot .swiper-slide {
            height: 100%;
            overflow: hidden;
            background: #000;
          }

          #heroSlideshowRoot .swiper-slide {
            display: flex;
            align-items: center;
            justify-content: center;
          }

          #heroSlideshowRoot .slideInner {
            width: 100%;
            height: 100%;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 0 56px;
            box-sizing: border-box;
          }

          /* Critical: contain, no crop (override global img rules) */
          #heroSlideshowRoot img.heroImg {
            width: auto !important;
            height: auto !important;
            max-width: 100% !important;
            max-height: 100% !important;
            object-fit: contain !important;
            object-position: center center !important;
            display: block !important;
          }

          /* Dots below (desktop) */
          #heroSlideshowRoot .heroDotsBelow {
            display: flex;
            justify-content: center;
            gap: 10px;
            padding: 18px 0 0;
            pointer-events: auto;
            z-index: 5;
          }

          #heroSlideshowRoot button.heroDot {
            all: unset;
            box-sizing: border-box;
            width: 8px;
            height: 8px;
            border-radius: 50%;
            border: 1px solid rgba(255, 255, 255, 0.38);
            background: transparent;
            opacity: 0.6;
            cursor: pointer;
            transition: opacity 160ms ease, transform 160ms ease,
              background 160ms ease, border-color 160ms ease;
          }

          #heroSlideshowRoot button.heroDot:hover {
            opacity: 0.92;
            transform: scale(1.2);
            border-color: rgba(255, 255, 255, 0.6);
            background: rgba(255, 255, 255, 0.08);
          }

          #heroSlideshowRoot button.heroDot:focus-visible {
            outline: 2px solid rgba(255, 255, 255, 0.55);
            outline-offset: 4px;
          }

          #heroSlideshowRoot button.heroDot.active {
            opacity: 0.82;
            transform: scale(1.12);
            background: rgba(255, 255, 255, 0.08);
          }

          /* Desktop overlay arrows */
          #heroSlideshowRoot .heroNav {
            position: absolute;
            inset: 0;
            pointer-events: none;
            transition: opacity 240ms ease;
            z-index: 20;
          }
          #heroSlideshowRoot .heroNav.show { opacity: 1; }
          #heroSlideshowRoot .heroNav.hide { opacity: 0; }

          #heroSlideshowRoot .navBtn {
            pointer-events: auto;
            position: absolute;
            top: 50%;
            transform: translateY(-50%);
            width: 44px;
            height: 44px;
            border-radius: 999px;
            border: 1px solid rgba(255, 255, 255, 0.14);
            background: rgba(0, 0, 0, 0.18);
            color: rgba(255, 255, 255, 0.7);
            font-size: 28px;
            opacity: 0.28;
            cursor: pointer;
            transition: opacity 180ms ease, background 180ms ease,
              border-color 180ms ease, transform 180ms ease;
          }
          #heroSlideshowRoot .navBtn:hover {
            opacity: 0.62;
            border-color: rgba(255, 255, 255, 0.26);
            background: rgba(0, 0, 0, 0.28);
            transform: translateY(-50%) scale(1.02);
          }
          #heroSlideshowRoot .navBtn.left { left: 18px; }
          #heroSlideshowRoot .navBtn.right { right: 18px; }

          /* Mobile arrows hidden on desktop */
          #heroSlideshowRoot .heroMobileArrows {
            display: none;
            justify-content: center;
            gap: 24px;
            padding: 14px 0 0;
          }
          #heroSlideshowRoot .heroRowBtn {
            all: unset;
            width: 44px;
            height: 44px;
            border-radius: 999px;
            border: 1px solid rgba(255, 255, 255, 0.14);
            background: rgba(0, 0, 0, 0.18);
            color: rgba(255, 255, 255, 0.7);
            font-size: 28px;
            line-height: 44px;
            text-align: center;
            opacity: 0.4;
            cursor: pointer;
          }

          /* --- Fullscreen scaling (desktop baseline) --- */
          /* Your toggle fullscreens body OR html; include both + webkit */
          body:fullscreen #heroSlideshowRoot img.heroImg,
          html:fullscreen #heroSlideshowRoot img.heroImg,
          :fullscreen #heroSlideshowRoot img.heroImg,
          body:-webkit-full-screen #heroSlideshowRoot img.heroImg,
          html:-webkit-full-screen #heroSlideshowRoot img.heroImg {
            max-height: 78vh !important;
            max-width: 90vw !important;
          }

          body:fullscreen #heroSlideshowRoot .slideInner,
          html:fullscreen #heroSlideshowRoot .slideInner,
          :fullscreen #heroSlideshowRoot .slideInner,
          body:-webkit-full-screen #heroSlideshowRoot .slideInner,
          html:-webkit-full-screen #heroSlideshowRoot .slideInner {
            padding: 0 28px;
          }

          body:fullscreen #heroSlideshowRoot .hero,
          html:fullscreen #heroSlideshowRoot .hero,
          :fullscreen #heroSlideshowRoot .hero,
          body:-webkit-full-screen #heroSlideshowRoot .hero,
          html:-webkit-full-screen #heroSlideshowRoot .hero {
            height: clamp(620px, 90vh, 980px);
          }

          /* --- Mobile contract (stabilize: no blank slides) --- */
          @media (hover: none) and (pointer: coarse) {
            /* Avoid height: auto on swiper containers; rely on autoHeight for active slide
               but keep slide visibility stable with non-zero padding and hidden overflow. */
            #heroSlideshowRoot .hero {
              height: auto;
              overflow: visible;
              grid-template-rows: auto auto auto;
            }

            #heroSlideshowRoot .swiper {
              height: auto;
            }
            #heroSlideshowRoot .swiper-wrapper {
              height: auto;
            }
            #heroSlideshowRoot .swiper-slide {
              height: auto !important;
              overflow: hidden;
            }

            #heroSlideshowRoot .slideInner {
              height: auto;
              padding: 0;
              align-items: flex-start;
              justify-content: center;
            }

            #heroSlideshowRoot img.heroImg {
              width: 100% !important;
              max-width: 100% !important;
              height: auto !important;
              max-height: none !important;
            }

            /* No overlay arrows on mobile */
            #heroSlideshowRoot .heroNav {
              display: none;
            }

            /* Bring dots closer + show mobile arrows */
            #heroSlideshowRoot .heroDotsBelow {
              padding-top: 14px;
            }
            #heroSlideshowRoot .heroMobileArrows {
              display: flex;
            }
          }

          @media (prefers-reduced-motion: reduce) {
            #heroSlideshowRoot .heroNav,
            #heroSlideshowRoot button.heroDot,
            #heroSlideshowRoot .navBtn {
              transition: none;
            }
          }
        `}</style>
      </div>
    </div>
  );
}
