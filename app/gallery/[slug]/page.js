import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getProject, getProjects } from '@/lib/content';

export async function generateStaticParams() {
  const projects = await getProjects();
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = await getProject(slug);
  if (!p) return {};
  return { title: p.name, description: `${p.summary} ${p.neighborhood}.` };
}

export default async function ProjectPage({ params }) {
  const { slug } = await params;
  const p = await getProject(slug);
  if (!p) notFound();
  return (
    <>
      <section className="story-hero">
        <div className="place">{p.neighborhood}{p.year ? ` · ${p.year}` : ''}</div>
        <h1>{p.name}</h1>
        <p className="sum">{p.summary}</p>
      </section>
      <img className="story-cover" src={p.cover} alt={p.name} />
      <div className="story-grid">
        <div className="story-text">
          {p.story.map((para, i) => (
            <p key={i}>{para}</p>
          ))}
          <div className="story-photos">
            {p.photos.map((src) => (
              <img key={src} src={src} alt={`${p.name} photograph`} loading="lazy" />
            ))}
          </div>
        </div>
        <aside className="story-aside">
          <div className="card">
            <div className="lbl">Palette</div>
            <div className="swatches">
              {p.palette.map((c) => (
                <i key={c} style={{ background: c, width: 24, height: 24 }} />
              ))}
            </div>
            <p style={{ fontSize: 13, color: 'var(--ink2)', marginTop: 12, marginBottom: 0 }}>{p.materials}</p>
          </div>
          <div className="card">
            <div className="lbl">Project facts</div>
            {p.facts.map(([k, v]) => (
              <div key={k} className="fact">
                <span style={{ color: 'var(--slate)' }}>{k}</span>
                <span style={{ textAlign: 'right' }}>{v}</span>
              </div>
            ))}
          </div>
          <div className="card">
            <div className="lbl">Love this room?</div>
            <p style={{ fontSize: 13.5, color: 'var(--ink2)', margin: '0 0 12px' }}>
              The design session is free, and we bring the samples.
            </p>
            <Link className="btn-link" style={{ width: '100%' }} href="/contact">Book a session</Link>
          </div>
        </aside>
      </div>
    </>
  );
}
