import Link from 'next/link';
import { getProjects } from '@/lib/content';

export const metadata = {
  title: 'Gallery',
  description: 'Finished Hyde & Harbor projects across Tampa Bay — each with its palette, materials, and the story of the room.',
};

export default async function GalleryPage() {
  const projects = await getProjects();
  return (
    <>
      <section className="page-hero">
        <h1>Every project has a name and a story.</h1>
        <p>The palette, the materials, and why we chose them — room by room.</p>
      </section>
      <section className="projects-row" style={{ paddingBottom: 40 }}>
        {projects.map((p) => (
          <Link key={p.slug} className="project-card" href={`/gallery/${p.slug}`}>
            <img src={p.cover} alt={p.name} />
            <div className="meta">
              <h3>{p.name}</h3>
              <div className="place">{p.neighborhood}{p.year ? ` · ${p.year}` : ''}</div>
              <p className="sum">{p.summary}</p>
              <div className="swatches" aria-hidden="true">
                {p.palette.map((c) => (
                  <i key={c} style={{ background: c }} />
                ))}
              </div>
            </div>
          </Link>
        ))}
      </section>
    </>
  );
}
