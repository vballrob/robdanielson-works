import { useEffect, useRef, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, EffectFade, Keyboard } from "swiper/modules";

import "swiper/css";
import "swiper/css/effect-fade";

/**
 * Desktop baseline is LOCKED:
 * - fade effect, centered contain image, dots below image, overlay arrows, fullscreen scaling (78vh)
 *
 * Mobile branch:
 * - slide effect (no fade stacking), NO loop (prevents iOS forward-blank w/ duplicated slides),
 * - controls docked fixed to bottom, safe-area aware,
 * - stage uses available viewport space above dock.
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

  // Compute coarse pointer after mount to avoid hydration mismatch.
  const [isCoarse, setIsCoarse] = useState(false);

  const [activeIdx, setActiveIdx] = useState(0);
  const [uiVisible, setUiVisible] = useState(true);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const mq = window.matchMedia("(hover: none) and (pointer: coarse)");
    const update = () => setIsCoarse(!!mq.matches);
    update();

    if (mq.addEventListener) mq.addEventListener("change", update);
    else mq.addListener(update);

    return () => {
      if (mq.removeEventListener) mq.removeEventListener("change", update);
      else mq.removeListener(update);
    };
  }, []);

  const prev = () => swiperRef.current?.slidePrev?.();
  const next = () => swiperRef.current?.slideNext?.();
  const goTo = (i) => {
    const s = swiperRef.current;
    if (!s) return;
    if (typeof s.slideToLoop === "function") s.slideToLoop(i);
    else s.slideTo(i);
  };

  // Desktop-only UI fade behavior (mobile keeps UI always visible)
  useEffect(() => {
    if (isCoarse) {
      setUiVisible(true);
      return;
    }

    let timer;
    const showUI = () => {
      setUiVisible(true);
      clearTimeout(timer);
      timer = setTimeout(() => setUiVisible(false), 1600);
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
      <div className={`hero ${isCoarse ? "isCoarse" : "isFine"}`} ref={heroRef}>
        <Swiper
          modules={[Autoplay, EffectFade, Keyboard]}
          effect={isCoarse ? "slide" : "fade"}
          loop={!isCoarse}
          keyboard={{ enabled: true }}
          autoplay={isCoarse ? false : { delay: 5200, disableOnInteraction: false }}
          speed={isCoarse ? 320 : 1200}
          allowTouchMove
          simulateTouch
          touchStartPreventDefault={false}
          preloadImages={true}
          updateOnImagesReady={true}
          watchSlidesProgress={true}
          observer={true}
          observeParents={true}
          onSwiper={(s) => (swiperRef.current = s)}
          onSlideChange={(s) =>
            setActiveIdx(typeof s?.realIndex === "number" ? s.realIndex : 0)
          }
        >
          {slides.map((s, i) => (
            <SwiperSlide key={s.src}>
              <div className="slide">
                <div className="stage">
                  <img
                    className="heroImg"
                    src={s.src}
                    alt={s.alt}
                    draggable={false}
                    loading={isCoarse ? "eager" : i === 0 ? "eager" : "lazy"}
                  />
                </div>

                {/* Desktop dots below image (locked) */}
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
              </div>
            </SwiperSlide>
          ))}
        </Swiper>

        {/* Desktop overlay arrows only (locked) */}
        <div className={`heroNav ${uiVisible ? "show" : "hide"}`}>
          <button className="navBtn left" onClick={prev} aria-label="Previous">
            ‹
          </button>
          <button className="navBtn right" onClick={next} aria-label="Next">
            ›
          </button>
        </div>

        {/* Mobile fixed dock (arrows + dots) */}
        <div className="heroMobileDock" role="navigation" aria-label="Hero navigation">
          <button type="button" className="dockBtn" onClick={prev} aria-label="Previous">
            ‹
          </button>

          <div className="dockDots" aria-label="Slide navigation">
            {slides.map((_, idx) => (
              <button
                key={idx}
                type="button"
                className={`dockDot ${idx === activeIdx ? "active" : ""}`}
                aria-label={`Go to slide ${idx + 1}`}
                onClick={() => goTo(idx)}
              />
            ))}
          </div>

          <button type="button" className="dockBtn" onClick={next} aria-label="Next">
            ›
          </button>
        </div>

        <style>{`
          #heroSlideshowRoot .hero {
            position: relative;
            width: 100%;
            background: #000;
          }

          #heroSlideshowRoot .hero.isFine {
            height: clamp(520px, 82vh, 820px);
            overflow: hidden;
          }

          #heroSlideshowRoot .hero.isFine .swiper,
          #heroSlideshowRoot .hero.isFine .swiper-wrapper,
          #heroSlideshowRoot .hero.isFine .swiper-slide {
            width: 100%;
            height: 100%;
            background: #000;
            overflow: hidden;
          }

          #heroSlideshowRoot .hero.isFine .slide {
            height: 100%;
            width: 100%;
            display: grid;
            grid-template-rows: 1fr auto;
            padding: 0 56px;
            box-sizing: border-box;
          }

          #heroSlideshowRoot .stage {
            min-height: 0;
            display: flex;
            align-items: center;
            justify-content: center;
          }

          #heroSlideshowRoot img.heroImg {
            width: auto !important;
            height: auto !important;
            max-width: 100% !important;
            max-height: 100% !important;
            object-fit: contain !important;
            object-position: center center !important;
            display: block !important;
          }

          #heroSlideshowRoot .heroDotsBelow {
            display: flex;
            justify-content: center;
            gap: 10px;
            padding-top: 18px;
            pointer-events: auto;
          }

          #heroSlideshowRoot button.heroDot {
            all: unset;
            box-sizing: border-box;
            width: 8px;
            height: 8px;
            border-radius: 50%;
            border: 1px solid rgba(255,255,255,0.38);
            background: transparent;
            opacity: 0.6;
            cursor: pointer;
            transition: opacity 160ms ease, transform 160ms ease, background 160ms ease,
              border-color 160ms ease;
          }

          #heroSlideshowRoot button.heroDot:hover {
            opacity: 0.92;
            transform: scale(1.2);
            border-color: rgba(255,255,255,0.6);
            background: rgba(255,255,255,0.08);
          }

          #heroSlideshowRoot button.heroDot.active {
            opacity: 0.82;
            transform: scale(1.12);
            background: rgba(255,255,255,0.08);
          }

          #heroSlideshowRoot .heroNav {
            position: absolute;
            inset: 0;
            pointer-events: none;
            transition: opacity 240ms ease;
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
            border: 1px solid rgba(255,255,255,0.14);
            background: rgba(0,0,0,0.18);
            color: rgba(255,255,255,0.7);
            font-size: 28px;
            opacity: 0.28;
            cursor: pointer;
            transition: opacity 180ms ease, background 180ms ease, border-color 180ms ease,
              transform 180ms ease;
          }
          #heroSlideshowRoot .navBtn:hover {
            opacity: 0.62;
            border-color: rgba(255,255,255,0.26);
            background: rgba(0,0,0,0.28);
            transform: translateY(-50%) scale(1.02);
          }
          #heroSlideshowRoot .navBtn.left { left: 18px; }
          #heroSlideshowRoot .navBtn.right { right: 18px; }

          :fullscreen #heroSlideshowRoot img.heroImg,
          body:fullscreen #heroSlideshowRoot img.heroImg,
          html:fullscreen #heroSlideshowRoot img.heroImg,
          body:-webkit-full-screen #heroSlideshowRoot img.heroImg,
          html:-webkit-full-screen #heroSlideshowRoot img.heroImg {
            max-height: 78vh !important;
            max-width: 90vw !important;
          }

          #heroSlideshowRoot .heroMobileDock {
            display: none;
          }

          @media (hover: none) and (pointer: coarse) {
            #heroSlideshowRoot .hero.isCoarse {
              overflow: visible;
              padding-bottom: calc(72px + env(safe-area-inset-bottom, 0px));
            }

            #heroSlideshowRoot .hero.isCoarse .swiper,
            #heroSlideshowRoot .hero.isCoarse .swiper-wrapper,
            #heroSlideshowRoot .hero.isCoarse .swiper-slide {
              height: auto !important;
              overflow: hidden;
            }

            #heroSlideshowRoot .hero.isCoarse .slide {
              height: auto;
              width: 100%;
              display: block;
              padding: 0;
            }

            #heroSlideshowRoot .hero.isCoarse .stage {
              align-items: flex-start;
            }

            #heroSlideshowRoot .hero.isCoarse img.heroImg {
              width: 100% !important;
              max-width: 100% !important;
              height: auto !important;
              max-height: none !important;
            }

            #heroSlideshowRoot .heroNav {
              display: none;
            }
            #heroSlideshowRoot .heroDotsBelow {
              display: none;
            }

            #heroSlideshowRoot .heroMobileDock {
              display: flex;
              position: fixed;
              left: 0;
              right: 0;
              bottom: 0;
              z-index: 9999;
              align-items: center;
              justify-content: center;
              gap: 18px;
              padding: 12px 14px calc(12px + env(safe-area-inset-bottom, 0px));
              background: rgba(0,0,0,0.62);
              backdrop-filter: blur(8px);
              -webkit-backdrop-filter: blur(8px);
              border-top: 1px solid rgba(255,255,255,0.08);
            }

            #heroSlideshowRoot .dockBtn {
              all: unset;
              width: 44px;
              height: 44px;
              border-radius: 999px;
              border: 1px solid rgba(255,255,255,0.14);
              background: rgba(0,0,0,0.18);
              color: rgba(255,255,255,0.75);
              font-size: 28px;
              line-height: 44px;
              text-align: center;
              opacity: 0.55;
              cursor: pointer;
            }

            #heroSlideshowRoot .dockDots {
              display: flex;
              gap: 10px;
              align-items: center;
              justify-content: center;
            }

            #heroSlideshowRoot .dockDot {
              all: unset;
              width: 8px;
              height: 8px;
              border-radius: 50%;
              border: 1px solid rgba(255,255,255,0.42);
              opacity: 0.7;
              background: transparent;
              cursor: pointer;
            }

            #heroSlideshowRoot .dockDot.active {
              background: rgba(255,255,255,0.12);
              opacity: 0.9;
              transform: scale(1.12);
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
