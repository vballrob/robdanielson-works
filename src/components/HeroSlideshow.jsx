import { useEffect, useRef, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, EffectFade, Keyboard } from "swiper/modules";

import "swiper/css";
import "swiper/css/effect-fade";

// Hero images remain owned here (original pattern)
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

  const isCoarse =
    typeof window !== "undefined" &&
    window.matchMedia("(hover: none) and (pointer: coarse)").matches;

  const prev = () => swiperRef.current?.slidePrev?.();
  const next = () => swiperRef.current?.slideNext?.();

  const goTo = (idx) => {
    const s = swiperRef.current;
    if (!s) return;
    if (typeof s.slideToLoop === "function") s.slideToLoop(idx);
    else s.slideTo?.(idx);
  };

  // Keep UI responsive on desktop (no complex idle hiding for now: stability > cleverness)
  useEffect(() => {
    // no-op: reserved if we reintroduce fade-on-idle later
  }, []);

  return (
    <div id="heroSlideshowRoot" className="wrap">
      <div className="hero" ref={heroRef} data-fs-target>
        <Swiper
          modules={[Autoplay, EffectFade, Keyboard]}
          effect={isCoarse ? "slide" : "fade"}
          loop={true}
          keyboard={{ enabled: true }}
          autoplay={{ delay: 5200, disableOnInteraction: false }}
          speed={isCoarse ? 320 : 1200}
          allowTouchMove={true}
          simulateTouch={true}
          touchStartPreventDefault={false}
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
                    loading={i === 0 ? "eager" : "lazy"}
                  />
                </div>

                {/* Dots below image (desktop + mobile) */}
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

                {/* Mobile arrows below image */}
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
              </div>
            </SwiperSlide>
          ))}
        </Swiper>

        {/* Desktop overlay arrows */}
        <div className="heroNav" aria-label="Desktop navigation">
          <button
            type="button"
            className="navBtn left"
            onClick={prev}
            aria-label="Previous"
            title="Previous"
          >
            ‹
          </button>
          <button
            type="button"
            className="navBtn right"
            onClick={next}
            aria-label="Next"
            title="Next"
          >
            ›
          </button>
        </div>

        <style>{`
          /* HERO container */
          #heroSlideshowRoot .hero {
            position: relative;
            width: 100%;
            height: clamp(520px, 82vh, 820px);
            background: #000;
            overflow: hidden;
          }

          /* Swiper fills hero on desktop */
          #heroSlideshowRoot .swiper,
          #heroSlideshowRoot .swiper-wrapper,
          #heroSlideshowRoot .swiper-slide {
            width: 100%;
            height: 100%;
            background: #000;
            overflow: hidden;
          }

          /* Slide layout: image stage + dots row + mobile arrow row */
          #heroSlideshowRoot .slide {
            height: 100%;
            width: 100%;
            display: grid;
            grid-template-rows: 1fr auto auto;
            padding: 0 56px;
            box-sizing: border-box;
          }

          #heroSlideshowRoot .stage {
            min-height: 0;
            display: flex;
            align-items: center;
            justify-content: center;
          }

          /* Prevent global img rules from cropping */
          #heroSlideshowRoot img.heroImg {
            width: auto !important;
            height: auto !important;
            max-width: 100% !important;
            max-height: 100% !important;
            object-fit: contain !important;
            object-position: center center !important;
            display: block !important;
          }

          /* Dots below image */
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
            border: 1px solid rgba(255, 255, 255, 0.38);
            background: transparent;
            opacity: 0.6;
            cursor: pointer;
            display: block;
            transition: opacity 160ms ease, transform 160ms ease, background 160ms ease, border-color 160ms ease;
          }


          @media (hover: hover) and (pointer: fine) {
            #heroSlideshowRoot button.heroDot:hover {
              opacity: 0.96 !important;
              transform: scale(1.22) !important;
              border-color: rgba(255, 255, 255, 0.68) !important;
              background: rgba(255, 255, 255, 0.10) !important;
            }
          }

          #heroSlideshowRoot button.heroDot:focus-visible {
            outline: 2px solid rgba(255,255,255,0.22);
            outline-offset: 4px;
            transform: scale(1.18);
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
            z-index: 20;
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
            border: 1px solid rgba(255, 255, 255, 0.14);
            background: rgba(0, 0, 0, 0.18);
            color: rgba(255, 255, 255, 0.7);
            font-size: 28px;
            line-height: 1;
            cursor: pointer;
            opacity: 0.28;
            transition: opacity 180ms ease, background 180ms ease, border-color 180ms ease, transform 180ms ease;
          }

          #heroSlideshowRoot .navBtn:hover {
            opacity: 0.62;
            border-color: rgba(255, 255, 255, 0.26);
            background: rgba(0, 0, 0, 0.28);
            transform: translateY(-50%) scale(1.02);
          }

          #heroSlideshowRoot .navBtn.left { left: 18px; }
          #heroSlideshowRoot .navBtn.right { right: 18px; }

          /* Mobile arrows row (hidden on desktop) */
          #heroSlideshowRoot .heroMobileArrows {
            display: none;
            justify-content: center;
            gap: 24px;
            padding-top: 14px;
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

          /* Fullscreen: FullscreenToggle may fullscreen BODY or HTML depending on browser.
             Increase hero image presence while keeping breathing room + contain (no crop). */
          body:fullscreen #heroSlideshowRoot .hero,
          html:fullscreen #heroSlideshowRoot .hero,
          :fullscreen #heroSlideshowRoot .hero,
          body:-webkit-full-screen #heroSlideshowRoot .hero,
          html:-webkit-full-screen #heroSlideshowRoot .hero,
          :-webkit-full-screen #heroSlideshowRoot .hero {
            height: clamp(620px, 75vh, 980px);
          }

          body:fullscreen #heroSlideshowRoot .slide,
          html:fullscreen #heroSlideshowRoot .slide,
          :fullscreen #heroSlideshowRoot .slide,
          body:-webkit-full-screen #heroSlideshowRoot .slide,
          html:-webkit-full-screen #heroSlideshowRoot .slide,
          :-webkit-full-screen #heroSlideshowRoot .slide {
            padding: 0 24px;
          }

          body:fullscreen #heroSlideshowRoot img.heroImg,
          html:fullscreen #heroSlideshowRoot img.heroImg,
          :fullscreen #heroSlideshowRoot img.heroImg,
          body:-webkit-full-screen #heroSlideshowRoot img.heroImg,
          html:-webkit-full-screen #heroSlideshowRoot img.heroImg,
          :-webkit-full-screen #heroSlideshowRoot img.heroImg {
            max-width: min(90vw, 100%) !important;
            max-height: min(78vh, 100%) !important;
          }

          body:fullscreen #heroSlideshowRoot .stage,
          html:fullscreen #heroSlideshowRoot .stage,
          :fullscreen #heroSlideshowRoot .stage,
          body:-webkit-full-screen #heroSlideshowRoot .stage,
          html:-webkit-full-screen #heroSlideshowRoot .stage,
          :-webkit-full-screen #heroSlideshowRoot .stage {
            align-items: flex-start;
          }

          /* MOBILE CONTRACT */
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
              padding: 0;
              height: auto;
            }

            #heroSlideshowRoot .stage {
              align-items: flex-start;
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

            #heroSlideshowRoot .heroMobileArrows {
              display: flex;
            }

            #heroSlideshowRoot .heroDotsBelow {
              padding-top: 14px;
            }
          }

          @media (prefers-reduced-motion: reduce) {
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
