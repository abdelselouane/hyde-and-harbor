import Link from 'next/link';
import HeroCarousel from '@/components/HeroCarousel';
import { getProjects, getPosts, getServices } from '@/lib/content';

// Curated hero set — five kitchens, chosen by hand from the portfolio.
const heroSlides = [
  { src: '/images/hero/01-beige-dove.jpg', name: 'Beige Dove', caption: 'Beige Dove · Tampa Bay', href: '/gallery/beige-dove' },
  { src: '/images/hero/02-black-and-white.jpg', name: 'Black & White', caption: 'Black & White · Tampa Bay', href: '/gallery/black-and-white' },
  { src: '/images/hero/03-chevy-chase.jpg', name: 'Chevy Chase', caption: 'Chevy Chase · Tampa Bay', href: '/gallery' },
  { src: '/images/hero/04-copenhagen.jpg', name: 'Copenhagen', caption: 'Copenhagen · Tampa Bay', href: '/gallery/copenhagen' },
  { src: '/images/hero/05-griffith.jpg', name: 'Griffith', caption: 'Griffith · Tampa Bay', href: '/gallery' },
];

export default async function HomePage() {
  const [projects, posts, services] = await Promise.all([getProjects(), getPosts(), getServices()]);
  const [lead, second, third] = projects;
  const latest = posts.slice(0, 4);
  return (
    <>
      <HeroCarousel slides={heroSlides} />

      {/* lead features */}
      <section className="lead-grid">
        <Link className="feature" href={`/gallery/${lead.slug}`}>
          <img src={lead.photos[1]} alt={lead.name} />
          <div className="cap">
            <span className="eyebrow">{lead.neighborhood}</span>
            <h2>{lead.name}: {lead.summary}</h2>
            <p>{lead.story[0]}</p>
          </div>
        </Link>
        <div className="lead-side">
          <Link className="mini" href={`/gallery/${second.slug}`}>
            <img src={second.cover} alt={second.name} />
            <div className="k eyebrow">{second.neighborhood}</div>
            <h3>{second.name}: {second.summary}</h3>
          </Link>
          <Link className="mini" href={`/insights/${latest[0].slug}`}>
            <img src={latest[0].image} alt="" />
            <div className="k eyebrow">{latest[0].category}</div>
            <h3>{latest[0].title}</h3>
          </Link>
        </div>
      </section>

      {/* craft */}
      <div className="rule-head"><span>The Craft</span></div>
      <section className="craft-grid">
        {services.map((s) => (
          <Link key={s.slug} className="craft" href={`/services/${s.slug}`}>
            <img src={s.image} alt={s.title} />
            <h3>{s.title}</h3>
            <div className="pr num">{s.priceLine.split('·')[0].trim()}</div>
          </Link>
        ))}
      </section>

      {/* founder pull quote */}
      <div className="pull-band">
        <div className="wrap">
          <blockquote>
            “For ten years I finished Tampa homes on nights and weekends, and every referral came from the
            same two things: the work was right, and it was done when we said it would be.”
          </blockquote>
          <cite>Abdel Selouane · Founder, Hyde &amp; Harbor</cite>
        </div>
      </div>

      {/* latest insights */}
      <div className="rule-head"><span>The Latest</span></div>
      <section className="latest-grid">
        {latest.map((p) => (
          <Link key={p.slug} className="latest" href={`/insights/${p.slug}`}>
            <img src={p.image} alt="" />
            <div className="k eyebrow">{p.category}</div>
            <h3>{p.title}</h3>
            <time dateTime={p.date}>
              {new Date(p.date + 'T12:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </time>
          </Link>
        ))}
      </section>

      {/* portfolio teaser */}
      <div className="rule-head"><span>From the Portfolio</span></div>
      <section className="mixed-grid breakout">
        <Link className="feature" href={`/gallery/${third.slug}`}>
          <img src={third.cover} alt={third.name} />
          <div className="cap">
            <span className="eyebrow">{third.neighborhood}</span>
            <h2>{third.name}</h2>
            <p>{third.summary}</p>
          </div>
        </Link>
        <Link className="mini" href={`/gallery/${lead.slug}`}>
          <img src={lead.photos[0]} alt={lead.name} />
          <div className="k eyebrow">{lead.materials.split(',')[0]}</div>
          <h3>Inside {lead.name}</h3>
        </Link>
        <Link className="mini" href="/gallery">
          <img src={second.photos[0]} alt={second.name} />
          <div className="k eyebrow">The Gallery</div>
          <h3>Every project, told room by room →</h3>
        </Link>
      </section>

      {/* promises */}
      <section className="stat-band">
        <div><div className="v">10 yrs</div><div className="l">Finishing Tampa Bay homes</div></div>
        <div><div className="v num">100%</div><div className="l">Pricing published in the open</div></div>
        <div><div className="v">1 crew</div><div className="l">Accountable start to reveal</div></div>
        <div><div className="v">30 days</div><div className="l">Every written estimate stands</div></div>
      </section>

      <div className="rule-head"><span>Follow Along</span></div>
      <section className="insta-strip">
        {['/images/strip/01.jpg', '/images/strip/02.jpg', '/images/strip/03.jpg', '/images/strip/04.jpg', '/images/strip/05.jpg', '/images/strip/06.jpg'].map((src) => (
          <a key={src} href="https://instagram.com/hydeandharbor" target="_blank" rel="noreferrer">
            <img src={src} alt="Hyde & Harbor project detail" loading="lazy" />
          </a>
        ))}
      </section>
      <p className="insta-cap">@hydeandharbor — process, reveals, and the occasional very good tile delivery.</p>

      <section className="cta-band">
        <h2>Luxury, made affordable.</h2>
        <p>The finishes you have been saving on Pinterest, priced in the open and installed by one accountable crew. It starts with a free design session — a designer in your home for ninety minutes, samples in hand, an honest written range before we leave.</p>
        <Link className="btn-link" href="/contact">Book a free design session</Link>
      </section>
    </>
  );
}
