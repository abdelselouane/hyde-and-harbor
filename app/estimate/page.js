import Link from 'next/link';

export const metadata = { title: 'Free Estimate — Hyde & Harbor' };

const CATEGORIES = [
  { href: '/estimate/tile', title: 'Tile', from: 'from $6.50 / sq ft', desc: 'Floors, showers, backsplashes, fireplaces. Any size, any pattern.', live: true },
  { title: 'Cabinets', desc: 'Installation, refacing, hardware, islands.', live: false },
  { title: 'Trim & Millwork', desc: 'Baseboard, casing, crown, wainscoting, box beams.', live: false },
  { title: 'Flooring', desc: 'LVP, engineered and solid hardwood, laminate.', live: false },
  { title: 'Closets & Shelving', desc: 'Reach-in, walk-in, pantry, floating shelves, built-ins.', live: false },
  { title: 'Paint', desc: 'Walls, ceilings, trim, cabinet refinishing.', live: false },
  { title: 'Feature Walls', desc: 'Shiplap, board-and-batten, slat walls, wallpaper.', live: false },
];

export default function EstimatePage() {
  return (
    <>
      <section className="page-hero">
        <h1>Free estimate, one area at a time.</h1>
        <p>
          Pick a category, answer a few questions, and watch the price and the picture move together. Add as
          many areas as you like; they all land in one project.
        </p>
      </section>
      <section className="card-grid">
        {CATEGORIES.map((c) =>
          c.live ? (
            <Link key={c.title} className="card-link" href={c.href}>
              <h3>{c.title}</h3>
              <p>{c.desc}</p>
              <span className="from">{c.from}</span>
            </Link>
          ) : (
            <div key={c.title} className="card-link soon" aria-disabled="true">
              <h3>{c.title}</h3>
              <p>{c.desc}</p>
              <span className="from">Coming soon — ask us for a quote today</span>
            </div>
          )
        )}
      </section>
    </>
  );
}
