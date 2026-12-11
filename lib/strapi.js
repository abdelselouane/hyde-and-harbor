// Strapi client for the site. Server-only: STRAPI_API_TOKEN must never reach the browser.
// Every function returns records in the SAME shape content/*.js uses, so pages do not change.

const BASE = process.env.STRAPI_URL || 'http://localhost:1337';          // reachable from the server (docker network)
const PUBLIC = process.env.STRAPI_PUBLIC_URL || BASE;                    // reachable from browsers (media URLs)
const TOKEN = process.env.STRAPI_API_TOKEN;
const PREVIEW = process.env.STRAPI_PREVIEW === 'true';                   // show drafts (staging/qa)

export async function strapiFetch(path, { query = {}, revalidate = 3600, tags = [] } = {}) {
  const url = new URL(`/api${path}`, BASE);
  const q = { ...query };
  if (PREVIEW) q.status = 'draft';
  for (const [k, v] of Object.entries(flatten(q))) url.searchParams.set(k, v);
  const res = await fetch(url, {
    headers: TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {},
    next: { revalidate, tags: ['strapi', ...tags] },
  });
  if (!res.ok) throw new Error(`Strapi ${res.status} on ${path}: ${await res.text()}`);
  return res.json();
}

// {populate:{cover:true}, filters:{slug:{$eq:'x'}}} → "populate[cover]=true&filters[slug][$eq]=x"
function flatten(obj, prefix = '', out = {}) {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}[${k}]` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) flatten(v, key, out);
    else if (Array.isArray(v)) v.forEach((x, i) => (typeof x === 'object' ? flatten(x, `${key}[${i}]`, out) : (out[`${key}[${i}]`] = x)));
    else out[key] = v;
  }
  return out;
}

export const mediaUrl = (m) => {
  const u = m?.url ?? m?.data?.attributes?.url ?? null;
  if (!u) return null;
  return u.startsWith('http') ? u : `${PUBLIC}${u}`;
};

// ---- mappers: Strapi record → site record (shape of content/*.js) ----
export function mapPost(p) {
  return {
    slug: p.slug,
    category: p.category,
    image: mediaUrl(p.cover),
    title: p.title,
    date: p.date,
    excerpt: p.excerpt,
    keyword: p.keyword ?? '',
    city: p.city ?? '',
    room: p.room ?? '',
    blocks: (p.blocks ?? []).map((b) => {
      if (b.__component === 'blocks.paragraph') return ['p', b.text];
      if (b.__component === 'blocks.heading') return ['h2', b.text];
      if (b.__component === 'blocks.image') return ['img', mediaUrl(b.image), b.caption ?? ''];
      return null;
    }).filter(Boolean),
  };
}

export function mapProject(p) {
  return {
    slug: p.slug,
    name: p.name,
    neighborhood: p.neighborhood,
    year: p.year ?? '',
    cover: mediaUrl(p.cover),
    photos: (p.photos ?? []).map(mediaUrl).filter(Boolean),
    palette: Array.isArray(p.palette) ? p.palette : [],
    materials: p.materials ?? '',
    summary: p.summary,
    story: String(p.story ?? '').split(/\n{2,}/).map((s) => s.trim()).filter(Boolean),
    facts: (p.facts ?? []).map((f) => [f.label, f.text]),
  };
}

export function mapService(s) {
  return {
    slug: s.slug,
    title: s.title,
    menu: s.menu,
    hero: s.hero,
    image: mediaUrl(s.image),
    priceLine: s.priceLine,
    body: (s.body ?? []).map((f) => [f.label, f.text]),
    faqs: (s.faqs ?? []).map((f) => [f.label, f.text]),
  };
}

const POST_POP = { populate: { cover: true, blocks: { populate: '*' } } };
const PROJECT_POP = { populate: { cover: true, photos: true, facts: true } };
const SERVICE_POP = { populate: { image: true, body: true, faqs: true } };

export async function fetchPosts() {
  const { data } = await strapiFetch('/posts', { query: { ...POST_POP, sort: 'date:desc', pagination: { pageSize: 100 } }, tags: ['posts'] });
  return data.map(mapPost);
}
export async function fetchPost(slug) {
  const { data } = await strapiFetch('/posts', { query: { ...POST_POP, filters: { slug: { $eq: slug } } }, tags: ['posts', `post:${slug}`] });
  return data[0] ? mapPost(data[0]) : null;
}
export async function fetchProjects() {
  const { data } = await strapiFetch('/projects', { query: { ...PROJECT_POP, sort: ['order:asc', 'name:asc'], pagination: { pageSize: 100 } }, tags: ['projects'] });
  return data.map(mapProject);
}
export async function fetchProject(slug) {
  const { data } = await strapiFetch('/projects', { query: { ...PROJECT_POP, filters: { slug: { $eq: slug } } }, tags: ['projects', `project:${slug}`] });
  return data[0] ? mapProject(data[0]) : null;
}
export async function fetchServices() {
  const { data } = await strapiFetch('/services', { query: { ...SERVICE_POP, sort: ['order:asc'] }, tags: ['services'] });
  return data.map(mapService);
}
export async function fetchService(slug) {
  const { data } = await strapiFetch('/services', { query: { ...SERVICE_POP, filters: { slug: { $eq: slug } } }, tags: ['services', `service:${slug}`] });
  return data[0] ? mapService(data[0]) : null;
}

// Write: the contact form → Lead. Needs a token with api::lead.lead.create.
export async function createLead(lead) {
  const res = await fetch(new URL('/api/leads', BASE), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}) },
    body: JSON.stringify({ data: lead }),
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`Strapi lead create failed: ${res.status} ${await res.text()}`);
  return res.json();
}
