/** Tracks viewport width for responsive component behavior. */
import { useEffect, useRef, useState } from 'react';

/**
 * Measures an element's width, so SVG charts can be drawn at their real size
 * (text stays readable on phones instead of being shrunk).
 */
export function useWidth<T extends HTMLElement>(fallback = 640) {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(fallback);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Read the current element width so the layout can adapt.
    const measure = () => setWidth(Math.max(260, Math.round(el.getBoundingClientRect().width)));
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}
