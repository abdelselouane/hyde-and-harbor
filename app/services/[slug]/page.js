import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getService, getServices } from '@/lib/content';

export async function generateStaticParams() {
  const services = await getServices();
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const s = await getService(slug);
  if (!s) return {};
  return { title: `${s.title} in Tampa Bay`, description: `${s.hero} ${s.priceLine}.` };
}

export default async function ServicePage({ params }) {
  const { slug } = await params;
  const s = await getService(slug);
  if (!s) notFound();
  return (
    <>
      <section className="svc-hero">
        <div>
          <h1>{s.title}</h1>
          <p style={{ color: 'var(--ink2)', fontSize: 17, marginTop: 12 }}>{s.hero}</p>
          <span className="price-line num">{s.priceLine}</span>
        </div>
        <img src={s.image} alt={s.title} />
      </section>
      <section className="svc-body">
        {s.body.map(([h, t]) => (
          <div key={h}>
            <h2>{h}</h2>
            <p>{t}</p>
          </div>
        ))}
        <div className="faq">
          {s.faqs.map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>
      <section className="cta-band">
        <h2>Ready to see it in your home?</h2>
        <p>The design session is free, and the estimate comes in writing.</p>
        <Link className="btn-link" href="/contact">Book a free design session</Link>
      </section>
    </>
  );
}
