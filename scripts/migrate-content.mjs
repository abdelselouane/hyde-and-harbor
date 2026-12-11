#!/usr/bin/env node
// One-time migration: content/*.js + public/images → Strapi (published).
// Needs a FULL-ACCESS API token (admin → Settings → API Tokens → Create, type "Full access"):
//   STRAPI_URL=http://localhost:1337 STRAPI_MIGRATE_TOKEN=... npm run migrate:content
// Idempotent: entries that already exist (by slug) and files already uploaded (by name) are skipped.
import fs from 'node:fs';
import path from 'node:path';
import posts from '../content/posts.js';
import projects from '../content/projects.js';
import services from '../content/services.js';

const BASE = process.env.STRAPI_URL || 'http://localhost:1337';
const TOKEN = process.env.STRAPI_MIGRATE_TOKEN;
if (!TOKEN) { console.error('Set STRAPI_MIGRATE_TOKEN (a Full access token).'); process.exit(1); }
const H = { Authorization: `Bearer ${TOKEN}` };
const PUBLIC = path.resolve('public');

async function api(method, p, body, isForm = false) {
  const res = await fetch(`${BASE}/api${p}`, { method, headers: isForm ? H : { ...H, 'Content-Type': 'application/json' }, body: isForm ? body : body && JSON.stringify(body) });
  if (!res.ok) throw new Error(`${method} ${p} → ${res.status} ${await res.text()}`);
  return res.status === 204 ? null : res.json();
}

const fileCache = new Map();
async function upload(sitePath) {
  if (!sitePath) return null;
  if (fileCache.has(sitePath)) return fileCache.get(sitePath);
  const abs = path.join(PUBLIC, sitePath);
  if (!fs.existsSync(abs)) { console.warn('  missing image', sitePath); return null; }
  const name = sitePath.replace(/^\/images\//, '').replace(/\//g, '__');
  const found = await api('GET', `/upload/files?filters[name][$eq]=${encodeURIComponent(name)}`);
  if (found?.length) { fileCache.set(sitePath, found[0].id); return found[0].id; }
  const form = new FormData();
  form.append('files', new Blob([fs.readFileSync(abs)]), name);
  const [file] = await api('POST', '/upload', form, true);
  fileCache.set(sitePath, file.id);
  process.stdout.write('.');
  return file.id;
}

async function exists(type, slug) {
  const r = await api('GET', `/${type}?filters[slug][$eq]=${encodeURIComponent(slug)}&status=published`);
  return r.data.length > 0;
}

async function run() {
  console.log(`Migrating to ${BASE}`);
  let n = 0;
  for (const [i, s] of services.entries()) {
    if (await exists('services', s.slug)) { console.log('skip service', s.slug); continue; }
    await api('POST', '/services?status=published', { data: {
      title: s.title, slug: s.slug, menu: s.menu, hero: s.hero, priceLine: s.priceLine, order: i,
      image: await upload(s.image),
      body: s.body.map(([label, text]) => ({ label, text })),
      faqs: (s.faqs || []).map(([label, text]) => ({ label, text })),
    } });
    console.log('\nservice', s.slug); n++;
  }
  for (const [i, p] of projects.entries()) {
    if (await exists('projects', p.slug)) { console.log('skip project', p.slug); continue; }
    const photos = [];
    for (const ph of p.photos) { const id = await upload(ph); if (id) photos.push(id); }
    await api('POST', '/projects?status=published', { data: {
      name: p.name, slug: p.slug, neighborhood: p.neighborhood, year: p.year || null, order: i, featured: i < 3,
      cover: await upload(p.cover), photos, palette: p.palette, materials: p.materials, summary: p.summary,
      story: p.story.join('\n\n'),
      facts: (p.facts || []).map(([label, text]) => ({ label, text })),
    } });
    console.log('\nproject', p.slug); n++;
  }
  for (const p of posts) {
    if (await exists('posts', p.slug)) { console.log('skip post', p.slug); continue; }
    const blocks = [];
    for (const b of p.blocks) {
      if (b[0] === 'p') blocks.push({ __component: 'blocks.paragraph', text: b[1] });
      else if (b[0] === 'h2') blocks.push({ __component: 'blocks.heading', text: b[1] });
      else if (b[0] === 'img') { const id = await upload(b[1]); if (id) blocks.push({ __component: 'blocks.image', image: id, caption: b[2] || '' }); }
    }
    await api('POST', '/posts?status=published', { data: {
      title: p.title, slug: p.slug, category: p.category, date: p.date, excerpt: p.excerpt, keyword: p.keyword || '',
      cover: await upload(p.image), blocks,
    } });
    console.log('\npost', p.slug); n++;
  }
  console.log(`\nDone — ${n} entries created, ${fileCache.size} files referenced.`);
}
run().catch((e) => { console.error('\nFAILED:', e.message); process.exit(1); });
