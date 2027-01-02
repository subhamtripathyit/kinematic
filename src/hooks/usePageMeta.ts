/** Sets the browser tab title and meta description for a public page, restoring the defaults on leaving. */
import { useEffect } from 'react';

export function usePageMeta(title: string, description: string): void {
  useEffect(() => {
    const meta = document.querySelector('meta[name="description"]');
    const before = { title: document.title, description: meta?.getAttribute('content') ?? '' };
    document.title = `${title} · Kinematic`;
    meta?.setAttribute('content', description);
    return () => {
      document.title = before.title;
      meta?.setAttribute('content', before.description);
    };
  }, [title, description]);
}
