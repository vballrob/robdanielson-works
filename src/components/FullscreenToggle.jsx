import { useEffect, useState } from "react";

function findFsTarget() {
  if (typeof document === "undefined") return null;

  // ✅ Deterministic: fullscreen the whole page so header/menu remain visible.
  // (This also avoids Hero/Gallery trying to fullscreen only their own container.)
  return document.body || document.documentElement;
}

function IconEnter() {
  // four outward corners
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="M6 2H2v4M10 2h4v4M6 14H2v-4M10 14h4v-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="square"
      />
    </svg>
  );
}

function IconExit() {
  // inverted corners (each corner points inward)
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="M2 6h4V2M14 6h-4V2M2 10h4v4M14 10h-4v4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="square"
      />
    </svg>
  );
}

export default function FullscreenToggle({ variant = "nav" }) {
  const [isFs, setIsFs] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [isMobileLike, setIsMobileLike] = useState(false);

  // Deterministic: never show fullscreen controls on touch-first / mobile-like devices.
  // This protects the "mobile contract" even if CSS media queries behave differently
  // across Safari variants (e.g., iPhone landscape).
  useEffect(() => {
    if (typeof window === "undefined") return;

    const mqCoarse = window.matchMedia("(hover: none) and (pointer: coarse)");
    const mqNarrow = window.matchMedia("(max-width: 900px)");

    const compute = () => setIsMobileLike(!!(mqCoarse.matches || mqNarrow.matches));
    compute();

    // Safari < 14 uses addListener/removeListener
    const add = (mq) => (mq.addEventListener ? mq.addEventListener("change", compute) : mq.addListener(compute));
    const remove = (mq) => (mq.removeEventListener ? mq.removeEventListener("change", compute) : mq.removeListener(compute));

    add(mqCoarse);
    add(mqNarrow);
    return () => {
      remove(mqCoarse);
      remove(mqNarrow);
    };
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;

    const onChange = () => setIsFs(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onChange);
    onChange();

    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const toggle = async () => {
    try {
      if (typeof document === "undefined") return;

      if (!document.fullscreenElement) {
        const el = findFsTarget();
        await el?.requestFullscreen?.();
      } else {
        await document.exitFullscreen?.();
      }
    } catch {
      // ignore
    }
  };

  if (isMobileLike) return null;

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isFs ? "Exit fullscreen" : "Enter fullscreen"}
      title={isFs ? "Exit fullscreen" : "Fullscreen"}
      className={`fsBtn ${variant}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <span className={`icon ${hovered ? "hover" : ""}`}>
        {isFs ? <IconExit /> : <IconEnter />}
      </span>

      <style>{`
        .fsBtn {
          width: 28px;
          height: 28px;
          display: inline-flex;
          align-items: center;
          justify-content: center;

          background: rgba(0,0,0,0);
          border: 1px solid rgba(255,255,255,.28);
          border-radius: 2px;

          color: rgba(255,255,255,.7);
          opacity: .34;

          cursor: pointer;
          transition:
            opacity 180ms ease,
            transform 180ms ease,
            border-color 180ms ease,
            background 180ms ease;
        }

        .fsBtn:hover {
          opacity: .70;
          border-color: rgba(255,255,255,.42);
          background: rgba(0,0,0,.18);
          transform: translateY(-1px);
        }

        .icon {
          display: inline-flex;
          transform: translateZ(0);
          transition: transform 180ms ease;
        }

        /* tiny optional improvement you said yes to */
        .icon.hover {
          transform: scale(1.04);
        }

        @media (prefers-reduced-motion: reduce) {
          .fsBtn, .icon { transition: none; }
        }

        /* Mobile: hide fullscreen control entirely */
        @media (max-width: 900px) {
          .fsBtn { display: none; }
        }
      `}</style>
    </button>
  );
}