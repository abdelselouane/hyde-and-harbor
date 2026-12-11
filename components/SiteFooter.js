import Link from 'next/link';

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="foot-grid">
        <div>
          <div className="foot-brand">
            <img className="logo-on-light" src="/images/brand/logo-horizontal-gold.png" alt="Hyde & Harbor" />
            <img className="logo-on-dark" src="/images/brand/logo-horizontal-cream.png" alt="" aria-hidden="true" />
          </div>
          <p className="foot-note">
            Luxury, made affordable. A design-led finish studio for Tampa Bay homes — transparent pricing, one
            accountable crew, and licensed partners for every wire and pipe.
          </p>
        </div>
        <div className="foot-col">
          <div className="lbl">Studio</div>
          <Link href="/gallery">Gallery</Link>
          <Link href="/insights">Insights</Link>
          <Link href="/about">About</Link>
          <Link href="/contact">Contact</Link>
        </div>
        <div className="foot-col">
          <div className="lbl">Services</div>
          <Link href="/services/tile">Tile</Link>
          <Link href="/services/cabinets-countertops">Cabinets</Link>
          <Link href="/services/trim-millwork">Millwork</Link>
          <Link href="/services/flooring">Flooring</Link>
          <Link href="/services/closets-shelving">Closets</Link>
          <Link href="/services/feature-walls-paint">Walls &amp; Paint</Link>
        </div>
        <div className="foot-col">
          <div className="lbl">Visit with us</div>
          <a href="mailto:hello@hydeandharbor.com">hello@hydeandharbor.com</a>
          <p className="foot-note">
            Serving Tampa, St. Petersburg, Clearwater, Lakeland, Bradenton and Sarasota — and communities
            across Pinellas, Hillsborough, Pasco and Manatee counties, from Tarpon Springs to Longboat Key.
          </p>
        </div>
      </div>
      <div className="foot-legal">
        <span>© {new Date().getFullYear()} Hyde &amp; Harbor · Tampa Bay, Florida</span>
        <span>Electrical, plumbing and permitted work by licensed partners. Estimates confirmed with a free site visit, valid 30 days.</span>
      </div>
    </footer>
  );
}
