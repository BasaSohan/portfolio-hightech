"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

/**
 * Gallery figure with a slow Ken Burns drift. The loop runs only while the
 * figure is on screen; CSS removes it under reduced motion.
 */
export function KenBurnsImage({ src, alt, sizes }: { src: string; alt: string; sizes: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setPlaying(entry.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className="gallery-ken" data-playing={playing}>
      <Image src={src} alt={alt} fill sizes={sizes} className="object-contain p-2" />
    </div>
  );
}
