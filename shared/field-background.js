export const FIELD_IMAGES = ["/media/field-1.webp", "/media/field-2.webp", "/media/field-3.webp", "/media/field-4.webp", "/media/field-5.webp"];

export function getScrollProgress() {
  const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  return Math.min(1, Math.max(0, window.scrollY / max));
}

export function setStripProgress(strip, progress) {
  const n = FIELD_IMAGES.length;
  strip.style.setProperty("--scroll-x", (-(progress * (n - 1) * 100 / n)).toFixed(3) + "%");
}
