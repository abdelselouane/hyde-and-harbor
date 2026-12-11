import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPost, getPosts } from '@/lib/content';

export async function generateStaticParams() {
  const posts = await getPosts();
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = await getPost(slug);
  if (!p) return {};
  return { title: p.title, description: p.excerpt };
}

export default async function PostPage({ params }) {
  const { slug } = await params;
  const p = await getPost(slug);
  if (!p) notFound();
  return (
    <>
      <section className="story-hero">
        <div className="place">
          Insights ·{' '}
          {new Date(p.date + 'T12:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
        </div>
        <h1>{p.title}</h1>
      </section>
      <article className="post-body">
        {p.image ? (
          <figure className="post-fig lead-fig">
            <img src={p.image} alt={p.title} />
          </figure>
        ) : null}
        {p.blocks.map(([kind, text, caption], i) =>
          kind === 'h2' ? (
            <h2 key={i}>{text}</h2>
          ) : kind === 'img' ? (
            <figure key={i} className="post-fig">
              <img src={text} alt={caption || ''} loading="lazy" />
              {caption ? <figcaption>{caption}</figcaption> : null}
            </figure>
          ) : (
            <p key={i}>{text}</p>
          )
        )}
      </article>
      <section className="cta-band">
        <h2>Wondering what your project would cost?</h2>
        <p>The design session is free, and the estimate comes in writing.</p>
        <Link className="btn-link" href="/contact">Book a free design session</Link>
      </section>
    </>
  );
}
