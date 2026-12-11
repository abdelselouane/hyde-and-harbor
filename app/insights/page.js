import Link from 'next/link';
import { getPosts } from '@/lib/content';

export const metadata = {
  title: 'Insights',
  description: 'Notes from the Hyde & Harbor studio: what finishes really cost in Tampa Bay, materials that survive Florida, and how to choose well.',
};

export default async function InsightsPage() {
  const posts = await getPosts();
  return (
    <>
      <section className="page-hero">
        <h1>Notes from the studio.</h1>
        <p>What things really cost, which materials survive Florida, and how to choose well — from people who install it all week.</p>
      </section>
      <div className="post-list">
        {posts.map((p) => (
          <Link key={p.slug} className="post-card" href={`/insights/${p.slug}`}>
            <img src={p.image} alt="" />
            <div className="k eyebrow">{p.category}</div>
            <h3>{p.title}</h3>
            <p>{p.excerpt}</p>
            <time dateTime={p.date}>
              {new Date(p.date + 'T12:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </time>
          </Link>
        ))}
      </div>
    </>
  );
}
