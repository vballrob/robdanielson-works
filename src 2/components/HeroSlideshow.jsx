import { useEffect, useRef, useState } from "react";
import "swiper/css";
import "swiper/css/effect-fade";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, EffectFade, Keyboard } from "swiper/modules";

/**
 * Keep slide ownership here (as it was originally),
 * so index.astro stays <HeroSlideshow client:load /> with no props.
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
  const heroRef = useRef(null);
  const swiperRef = useRef(null);

  const [activeIdx, setActiveIdx] = useState(0);
  const [uiVisible, setUiVisible] = useState(true);
  const idleTimerRef = useRef(null);

  const [isCoarse, setIsCoarse] = useState(false);

  const prev = () => swiperRef.current?.slidePrev?.();
  const next = () => swiperRef.current?.slideNext?.();

  const goTo = (idx) => {
    const s = swiperRef.current;
    if (!s) return;
    if (typeof s.slideToLoop === "function") s.slideToLoop(idx);
    else if (typeof s.slideTo === "function") s.slideTo(idx);
  };

  // Determine coarse pointer (mobile/tablet touch) for responsive behavior.
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(hover: none) and (pointer: coarse)");
    const apply = () => setIsCoarse(!!mq.matches);
    apply();
    // Safari < 14 uses addListener/removeListener
    if (mq.addEventListener) mq.addEventListener("change", apply);
    else mq.addListener(apply);
    return () => {
      if (mq.removeEventListener) mq.removeEventListener("change", apply);
      else mq.removeListener(apply);
    };
  }, []);

  // Subtle UI fade (desktop mainly). No touchmove listeners (they break taps).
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

  return (
    <div id="heroSlideshowRoot" className="wrap">
      <div className="hero" ref={heroRef}>
        <Swiper
          modules={[Autoplay, EffectFade, Keyboard]}
          effect={isCoarse ? "slide" : "fade"}
          loop={true}
          keyboard={{ enabled: true }}
          autoplay={{ delay: 5200, disableOnInteraction: false }}
          speed={isCoarse ? 520 : 1200}
          onSwiper={(s) => (swiperRef.current = s)}
          onSlideChange={(s) =>
            setActiveIdx(typeof s?.realIndex === "number" ? s.realIndex : 0)
          }
          allowTouchMove={true}
          simulateTouch={true}
          touchStartPreventDefault={false}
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
                    draggable={false}
                  />
                </div>

                {/* Dots BELOW image (desktop + mobile). Clickable. */}
                <div className="dotsBelow" aria-label="Slide navigation">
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

                {/* Mobile-only arrows BELOW image (no overlay). */}
                <div className="mobileArrowsBelow" aria-label="Mobile navigation">
                  <button
                    type="button"
                    className="navBtnRow"
                    onClick={prev}
                    aria-label="Previous image"
                    title="Previous"
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    className="navBtnRow"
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

        {/* Desktop overlay arrows only (single set). */}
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

        <style>{`
          #heroSlideshowRoot.wrap { background: #000; }
          #heroSlideshowRoot .hero {
            position: relative;
            width: 100%;
            height: clamp(520px, 82vh, 820px);
            overflow: hidden;
            background: #000;
          }

          #heroSlideshowRoot .swiper { position: relative; z-index: 1; }
          #heroSlideshowRoot .swiper,
          #heroSlideshowRoot .swiper-wrapper,
          #heroSlideshowRoot .swiper-slide {
            width: 100%;
            height: 100%;
            background: #000;
            overflow: hidden;
          }
          #heroSlideshowRoot .swiper-slide {
            height: 100% !important;
            display: flex;
            align-items: stretch;
          }

          #heroSlideshowRoot .slide {
            width: 100%;
            height: 100%;
            display: grid;
            grid-template-rows: 1fr auto auto;
            padding: 0 56px;
            box-sizing: border-box;
            background: #000;
          }

          #heroSlideshowRoot .stage {
            min-height: 0;
            display: flex;
            align-items: center;
            justify-content: center;
          }

          #heroSlideshowRoot img.heroImg {
            width: auto;
            height: auto;
            max-width: 100%;
            max-height: 100%;
            object-fit: contain;
            display: block;
          }

          #heroSlideshowRoot .dotsBelow {
            display: flex;
            justify-content: center;
            gap: 10px;
            padding: 18px 0 0;
            z-index: 5;
            pointer-events: auto;
          }

          #heroSlideshowRoot button.dot {
            all: unset;
            box-sizing: border-box;
            width: 8px;
            height: 8px;
            border-radius: 50%;
            border: 1px solid rgba(255,255,255,0.38);
            background: transparent;
            opacity: 0.6;
            cursor: pointer;
            transition: opacity 180ms ease, transform 180ms ease, background 180ms ease, border-color 180ms ease;
          }
          #heroSlideshowRoot button.dot:hover {
            opacity: 0.95;
            border-color: rgba(255,255,255,0.6);
            background: rgba(255,255,255,0.1);
            transform: scale(1.12);
          }
          #heroSlideshowRoot button.dot.active {
            background: rgba(255,255,255,0.1);
            opacity: 0.75;
            transform: scale(1.08);
          }

          /*
            IMPORTANT:
            The heroNav layer spans the entire hero (inset: 0). If we allow the
            generic uiChrome helper to enable pointer-events on that layer, it
            will steal hover/clicks from the dots row below the image.

            So uiChrome only manages opacity. Pointer-events for heroNav are
            controlled explicitly (wrapper none, buttons auto).
          */
          #heroSlideshowRoot .uiChrome { transition: opacity 240ms ease; }
          #heroSlideshowRoot .uiChrome.hide { opacity: 0; }
          #heroSlideshowRoot .uiChrome.show { opacity: 1; }

          #heroSlideshowRoot .heroNav {
            position: absolute;
            inset: 0;
            z-index: 20;
            pointer-events: none;
          }

          /* When UI is hidden, also disable hit-testing for the arrow buttons. */
          #heroSlideshowRoot .heroNav.hide .navBtn {
            pointer-events: none;
          }
          #heroSlideshowRoot .heroNav.show .navBtn {
            pointer-events: auto;
          }

          #heroSlideshowRoot .navBtn {
            /* pointer-events are toggled via .heroNav.show/.hide above */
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
            line-height: 1;
            cursor: pointer;
            opacity: 0.28;
            transition: opacity 180ms ease, background 180ms ease, border-color 180ms ease, transform 180ms ease;
          }

          #heroSlideshowRoot .navBtn:hover {
            opacity: 0.62;
            border-color: rgba(255,255,255,0.26);
            background: rgba(0,0,0,0.28);
            transform: translateY(-50%) scale(1.02);
          }

          #heroSlideshowRoot .navBtn.left { left: 18px; }
          #heroSlideshowRoot .navBtn.right { right: 18px; }

          #heroSlideshowRoot .mobileArrowsBelow {
            display: none;
            justify-content: center;
            gap: 22px;
            padding: 14px 0 0;
          }
          #heroSlideshowRoot .navBtnRow {
            all: unset;
            width: 44px;
            height: 44px;
            border-radius: 999px;
            border: 1px solid rgba(255,255,255,0.14);
            background: rgba(0,0,0,0.18);
            color: rgba(255,255,255,0.7);
            font-size: 28px;
            line-height: 1;
            text-align: center;
            cursor: pointer;
            opacity: 0.4;
          }

          @media (hover: none) and (pointer: coarse) {
            #heroSlideshowRoot .hero {
              height: auto;
              overflow: visible;
            }

            #heroSlideshowRoot .swiper,
            #heroSlideshowRoot .swiper-wrapper,
            #heroSlideshowRoot .swiper-slide {
              height: auto;
              overflow: hidden;
            }

            #heroSlideshowRoot .slide {
              grid-template-rows: auto auto auto;
              padding: 0;
            }

            #heroSlideshowRoot .stage {
              align-items: flex-start;
            }

            #heroSlideshowRoot img.heroImg {
              width: 100%;
              max-width: 100%;
              height: auto;
              max-height: none;
            }

            /* Remove overlay arrows on mobile so nothing can appear on the right. */
            #heroSlideshowRoot .heroNav {
              display: none;
            }

            #heroSlideshowRoot .mobileArrowsBelow {
              display: flex;
            }

            #heroSlideshowRoot .dotsBelow {
              padding-top: 14px;
            }
          }

          @media (prefers-reduced-motion: reduce) {
            #heroSlideshowRoot .uiChrome,
            #heroSlideshowRoot button.dot,
            #heroSlideshowRoot .navBtn {
              transition: none;
            }
          }
        `}</style>
      </div>
    </div>
  );
}
