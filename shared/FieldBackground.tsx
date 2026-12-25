import { useEffect, useRef, type CSSProperties } from "react";

const FIELD_IMAGES = ["/media/field-1.webp", "/media/field-2.webp", "/media/field-3.webp", "/media/field-4.webp", "/media/field-5.webp"];

type FieldBackgroundProps = { mode?: "scroll" | "auto" };

// One field layer shared by the landing and auth routes. The strip stays sharp;
// only its small frosted card/nav overlays use backdrop-filter.
export default function FieldBackground({ mode = "scroll" }: FieldBackgroundProps) {
  const strip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = strip.current;
    if (!el) return;
    const n = FIELD_IMAGES.length;
    let frame = 0;
    if (mode === "scroll") {
      const update = () => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
          const progress = Math.min(1, Math.max(0, window.scrollY / max));
          el.style.setProperty("--scroll-x", (-(progress * (n - 1) * 100 / n)).toFixed(3) + "%");
        });
      };
      update();
      window.addEventListener("scroll", update, { passive: true });
      window.addEventListener("resize", update);
      return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", update); window.removeEventListener("resize", update); };
    }
    let i = 0;
    el.style.transition = "transform 1.8s cubic-bezier(.2,.85,.25,1)";
    const timer = window.setInterval(() => {
      i = (i + 1) % n;
      el.style.setProperty("--scroll-x", (-i * 100 / n) + "%");
    }, 8000);
    return () => window.clearInterval(timer);
  }, [mode]);
  return <div className="sinopia-field-background" aria-hidden="true">
    <div className="sinopia-field-background__strip" ref={strip} style={{ "--n": FIELD_IMAGES.length } as CSSProperties}>
      {FIELD_IMAGES.map((src, index) => <img key={src} src={src} alt="" decoding="async" loading={index === 0 ? "eager" : "lazy"} />)}
    </div>
    <div className="sinopia-field-background__shade" />
  </div>;
}
