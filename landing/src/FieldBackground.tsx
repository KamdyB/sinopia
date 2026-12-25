import { useEffect, useRef, type CSSProperties } from "react";
import { FIELD_IMAGES, getScrollProgress, setStripProgress } from "../../shared/field-background";

type FieldBackgroundProps = { mode?: "scroll" | "auto" };

// Same field strip and assets on landing and auth; scrolls with the story or rotates on auth.
export default function FieldBackground({ mode = "scroll" }: FieldBackgroundProps) {
  const strip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = strip.current;
    if (!el) return;
    if (mode === "scroll") {
      let frame = 0;
      const update = () => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => setStripProgress(el, getScrollProgress()));
      };
      update();
      window.addEventListener("scroll", update, { passive: true });
      window.addEventListener("resize", update);
      return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", update); window.removeEventListener("resize", update); };
    }
    let i = 0;
    el.style.transition = "transform 1.8s cubic-bezier(.2,.85,.25,1)";
    const timer = window.setInterval(() => {
      i = (i + 1) % FIELD_IMAGES.length;
      el.style.setProperty("--scroll-x", (-i * 100 / FIELD_IMAGES.length) + "%");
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
