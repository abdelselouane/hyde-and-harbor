'use client';

// Full-bleed, auto-advancing photography carousel. Image-led, no text overlay —
// one quiet caption chip naming the project, in the Marc-Michaels tradition.
// Slides: [{ src, name, caption, href }]
import Link from 'next/link';
import { useEffect, useState } from 'react';

export default function HeroCarousel({ slides }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % slides.length), 5000);
    return () => clearInterval(t);
  }, [slides.length]);
  return (
    <section className="hero-carousel full-bleed" aria-label="Featured projects">
      {slides.map((s, n) => (
        <img key={s.src} src={s.src} alt={s.name} className={n === i ? 'on' : ''} />
      ))}
      <Link className="hero-chip" href={slides[i].href}>
        {slides[i].caption} →
      </Link>
      <div className="hero-dots" role="tablist" aria-label="Slides">
        {slides.map((s, n) => (
          <button
            key={s.src}
            role="tab"
            aria-selected={n === i}
            aria-label={s.name}
            className={n === i ? 'on' : ''}
            onClick={() => setI(n)}
          />
        ))}
      </div>
    </section>
  );
}
