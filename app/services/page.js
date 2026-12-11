import Link from 'next/link';
import { getServices } from '@/lib/content';

export const metadata = {
  title: 'Services',
  description: 'Tile, cabinets and countertops, trim and millwork, flooring, closets, feature walls and paint — designed and installed across Tampa Bay with transparent pricing.',
};

export default async function ServicesPage() {
  const services = await getServices();
  return (
    <>
      <section className="page-hero">
        <h1>Finish work, designed and installed.</h1>
        <p>
          One studio for the surfaces you live with. Electrical, plumbing and anything permitted is completed
          by our licensed partners — we coordinate, so it feels like one project.
        </p>
      </section>
      <section className="card-grid">
        {services.map((s) => (
          <Link key={s.slug} className="card-link" href={`/services/${s.slug}`}>
            <img src={s.image} alt={s.title} />
            <h3>{s.title}</h3>
            <p>{s.hero}</p>
            <span className="from">{s.priceLine.split('·')[0].trim()}</span>
          </Link>
        ))}
      </section>
    </>
  );
}
