'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import ThemeToggle from '@/components/ThemeToggle';

const NAV = [
  { href: '/', label: 'Home' },
  { href: '/services', label: 'Services' },
  { href: '/gallery', label: 'Gallery' },
  { href: '/insights', label: 'Insights' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];

export default function SiteHeader() {
  const path = usePathname();
  const current = (href) => (href === '/' ? path === '/' : path.startsWith(href));

  // Floating nav: when the sentinel (placed just above the nav) scrolls out of
  // view, the nav detaches and fixes itself to the top of the viewport. A
  // spacer of the nav's height keeps the page from jumping.
  const sentinelRef = useRef(null);
  const navRef = useRef(null);
  const [floating, setFloating] = useState(false);
  const [navH, setNavH] = useState(0);
  useEffect(() => {
    const nav = navRef.current;
    if (nav) setNavH(nav.offsetHeight);
    const io = new IntersectionObserver(([e]) => setFloating(!e.isIntersecting));
    if (sentinelRef.current) io.observe(sentinelRef.current);
    return () => io.disconnect();
  }, []);

  return (
    <header>
      <div className="utility">
        <span>Luxury, made affordable · Interior design &amp; finish studio · Greater Tampa Bay</span>
        <span className="utility-actions">
          <Link href="/contact">Book a free design session →</Link>
          <ThemeToggle />
        </span>
      </div>
      <div className="masthead">
        <Link className="mark" href="/" aria-label="Hyde &amp; Harbor — home">
          <img className="logo-on-light" src="/images/brand/logo-horizontal-gold.png" alt="Hyde & Harbor" />
          <img className="logo-on-dark" src="/images/brand/logo-horizontal-cream.png" alt="" aria-hidden="true" />
        </Link>
        <div className="tag">Rooms finished the way they were imagined</div>
      </div>
      <div ref={sentinelRef} aria-hidden="true" />
      {floating ? <div style={{ height: navH }} aria-hidden="true" /> : null}
      <nav ref={navRef} className={floating ? 'site-nav floating' : 'site-nav'} aria-label="Main">
        <Link className="nav-mini" href="/" aria-label="Hyde &amp; Harbor — home">
          <img src="/images/brand/logo-mark.png" alt="" aria-hidden="true" />
        </Link>
        <div className="nav-links">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} aria-current={current(item.href) ? 'page' : undefined}>
              {item.label}
            </Link>
          ))}
        </div>
        <Link className="nav-cta" href="/contact">Design session</Link>
      </nav>
    </header>
  );
}
