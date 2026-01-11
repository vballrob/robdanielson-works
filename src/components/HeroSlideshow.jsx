import { useEffect, useRef, useState } from "react";
import "swiper/css";
import "swiper/css/effect-fade";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, EffectFade, Keyboard, Pagination } from "swiper/modules";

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

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [uiVisible, setUiVisible] = useState(true);

  const idleTimerRef = useRef(null);

  useEffect(() => {
    const onChange = () => {
      const fsEl = document.fullscreenElement;
      const hero = heroRef.current;
      setIsFullscreen(!!fsEl && !!hero && (fsEl === hero || hero.contains(fsEl)));
    };

    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  // Fade UI in on activity; fade out after idle delay
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;

    const showUI = () => {
      setUiVisible(true);

      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);

      // Slightly longer delay in fullscreen so it feels calmer
      const delay = isFullscreen ? 1800 : 1400;

      idleTimerRef.current = window.setTimeout(() => {
        setUiVisible(false);
      }, delay);
    };

    // Start visible, then idle out
    showUI();

    // Mouse + touch + keyboard activity
    hero.addEventListener("mousemove", showUI, { passive: true });
    hero.addEventListener("mouseenter", showUI, { passive: true });
    hero.addEventListener("touchstart", showUI, { passive: true });
    hero.addEventListener("touchmove", showUI, { passive: true });
    window.addEventListener("keydown", showUI);

    return () => {
      hero.removeEventListener("mousemove", showUI);
      hero.removeEventListener("mouseenter", showUI);
      hero.removeEventListener("touchstart", showUI);
      hero.removeEventListener("touchmove", showUI);
      window.removeEventListener("keydown", showUI);
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
    };
  }, [isFullscreen]);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await heroRef.current?.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // ignore
    }
  };

  return (
    <div id="heroSlideshowRoot" className={`wrap ${isFullscreen ? "isFs" : ""}`}>
      <div className="hero" ref={heroRef}>
        <Swiper
          modules={[Autoplay, EffectFade, Keyboard, Pagination]}
          effect="fade"
          loop={true}
          keyboard={{ enabled: true }}
          autoplay={{ delay: 5200, disableOnInteraction: false }}
          speed={1200}
          pagination={{ clickable: true, el: ".heroPagination" }}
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
              </div>
            </SwiperSlide>
          ))}
        </Swiper>

        {/* Dots (NOW also visible in fullscreen; still fade on idle) */}
        <div
          className={`heroPagination uiChrome ${uiVisible ? "show" : "hide"}`}
          aria-label="Slide navigation"
        />

        {/* Header overlay */}
        <div className="overlay">
          <header className="topbar">
            <a className="brand" href="/">
              <span className="mark">rob danielson</span>
            </a>

            <nav className="nav" aria-label="Primary navigation">
              <a href="/works">Works</a>
              <a href="/about">About</a>
              <a href="/contact">Contact</a>
            </nav>
          </header>
        </div>

        {/* Fullscreen toggle (fade in/out) */}
        <button
          className={`fullscreenToggle uiChrome ${uiVisible ? "show" : "hide"}`}
          onClick={toggleFullscreen}
          aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
          title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
          type="button"
        >
          {isFullscreen ? "×" : "⤢"}
        </button>
      </div>

      {!isFullscreen && (
        <div className="belowHero" aria-label="Site descriptor">
          <div className="sub">photography &amp; works</div>
        </div>
      )}

      <style>{`
        /* Root */
        #heroSlideshowRoot.wrap {
          background: #000;
        }

        #heroSlideshowRoot .hero {
          position: relative;
          width: 100vw;
          height: clamp(520px, 82vh, 820px);
          overflow: hidden;
          background: #000;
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

        /* Layout: keep clear of header + dots */
        #heroSlideshowRoot .slide {
          flex: 1;
          height: 100%;
          min-height: 0;
          background: #000;

          --side-pad: 56px;
          --top-space: 70px;
          --bottom-space: 55px;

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
          align-items: center;
          justify-content: center;
        }

        /*
          Always show full image + hard override any global img rules.
          (This is the “fixed it” part—leave it alone.)
        */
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

        /* Overlay + subtle vignette */
        #heroSlideshowRoot .overlay {
          position: absolute;
          inset: 0;
          z-index: 5;
          pointer-events: none;
          background: radial-gradient(
            circle at center,
            rgba(0, 0, 0, 0) 0%,
            rgba(0, 0, 0, 0.35) 100%
          );
        }

        #heroSlideshowRoot .topbar {
          pointer-events: auto;
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 28px 36px;
        }

        #heroSlideshowRoot .brand {
          color: #fff;
          text-decoration: none;
          letter-spacing: 0.08em;
        }

        #heroSlideshowRoot .mark {
          display: block;
          font-size: 20px;
          line-height: 1.1;
        }

        #heroSlideshowRoot .nav a {
          color: #fff;
          text-decoration: none;
          margin-left: 18px;
          font-size: 12px;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          opacity: 0.9;
        }

        #heroSlideshowRoot .nav a:hover {
          opacity: 1;
        }

        /* Below hero */
        #heroSlideshowRoot .belowHero {
          padding: 18px 36px 28px;
          background: #000;
          display: flex;
          justify-content: center;
        }

        #heroSlideshowRoot .sub {
          display: block;
          font-size: 12px;
          letter-spacing: 0.03em;
          text-transform: lowercase;
          color: rgba(255, 255, 255, 0.78);
        }

        /* UI chrome fade behavior (dots + fullscreen) */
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

        /* Dots */
        #heroSlideshowRoot .heroPagination {
          position: absolute;
          left: 50%;
          bottom: 28px;
          transform: translateX(-50%);
          display: flex;
          gap: 10px;
          z-index: 6; /* above images */
        }

        #heroSlideshowRoot .heroPagination .swiper-pagination-bullet {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.35);
          opacity: 1;
          transition: transform 180ms ease, background 180ms ease;
          cursor: pointer;
        }

        #heroSlideshowRoot .heroPagination .swiper-pagination-bullet:hover {
          background: rgba(255, 255, 255, 0.6);
        }

        #heroSlideshowRoot .heroPagination .swiper-pagination-bullet-active {
          background: rgba(255, 255, 255, 0.9);
          transform: scale(1.15);
        }

        /* Fullscreen toggle */
        #heroSlideshowRoot .fullscreenToggle {
          position: fixed;
          right: 34px;
          top: 36vh;
          width: 28px;
          height: 28px;
          display: flex;
          align-items: center;
          justify-content: center;

          background: rgba(0, 0, 0, 0);
          border: 1px solid rgba(255, 255, 255, 0.28);
          border-radius: 2px;

          color: rgba(255, 255, 255, 0.7);
          opacity: 0.34; /* base; fade wrapper will animate overall */
          font-size: 16px;
          line-height: 1;

          cursor: pointer;
          z-index: 9999;

          transition: opacity 180ms ease, border-color 180ms ease,
            background 180ms ease, transform 180ms ease;
        }

        #heroSlideshowRoot .fullscreenToggle:hover {
          opacity: 0.7;
          border-color: rgba(255, 255, 255, 0.42);
          background: rgba(0, 0, 0, 0.2);
          transform: translateY(-1px);
        }

        /* Fullscreen */
        #heroSlideshowRoot.isFs .hero {
          height: 100vh;
          width: 100vw;
        }

        /*
          ✅ Keep dots in fullscreen:
          we DO NOT hide .heroPagination anymore.
          We DO reserve extra bottom space so dots don't overlap the image.
        */
        #heroSlideshowRoot.isFs .slide {
          --side-pad: 44px;
          --top-space: 80px;
          --bottom-space: 78px; /* room for dots in fullscreen */
        }

        /* Responsive */
        @media (max-width: 900px) {
          #heroSlideshowRoot .hero {
            height: clamp(480px, 78vh, 740px);
          }
          #heroSlideshowRoot .slide {
            --side-pad: 28px;
            --top-space: 84px; /* was 100px */
            --bottom-space: 72px; /* was 90px */
          }
          #heroSlideshowRoot .topbar {
            padding: 22px 20px;
          }
          #heroSlideshowRoot .belowHero {
            padding: 16px 20px 24px;
          }
          #heroSlideshowRoot .fullscreenToggle {
            right: 18px;
          }
          #heroSlideshowRoot .heroPagination {
            bottom: 22px;
            gap: 9px;
          }

          #heroSlideshowRoot.isFs .slide {
            --side-pad: 24px;
            --top-space: 72px;
            --bottom-space: 72px; /* room for dots in fullscreen */
          }
        }

        @media (max-width: 520px) {
          #heroSlideshowRoot .hero {
            height: clamp(420px, 72vh, 620px);
          }
          #heroSlideshowRoot .slide {
            --side-pad: 18px;
            --top-space: 76px; /* was 88px */
            --bottom-space: 66px; /* was 80px */
          }
          #heroSlideshowRoot .nav a {
            font-size: 11px;
            letter-spacing: 0.1em;
          }
          #heroSlideshowRoot .belowHero {
            padding: 14px 18px 22px;
          }
          #heroSlideshowRoot .fullscreenToggle {
            display: none;
          }
          #heroSlideshowRoot .heroPagination {
            bottom: 18px;
            gap: 8px;
          }
          #heroSlideshowRoot .heroPagination .swiper-pagination-bullet {
            width: 6px;
            height: 6px;
          }

          #heroSlideshowRoot.isFs .slide {
            --side-pad: 14px;
            --top-space: 66px;
            --bottom-space: 66px; /* room for dots in fullscreen */
          }
        }

        /* Respect reduced motion */
        @media (prefers-reduced-motion: reduce) {
          #heroSlideshowRoot .uiChrome {
            transition: none;
          }
          #heroSlideshowRoot .fullscreenToggle,
          #heroSlideshowRoot .heroPagination .swiper-pagination-bullet {
            transition: none;
          }
        }
      `}</style>
    </div>
  );
}