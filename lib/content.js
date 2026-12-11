// Single data-access layer for site content.
//
// TODAY: reads the local files in /content.
// LATER (Sanity): create a Sanity project, `npm install next-sanity`, define the
// schemas from /sanity/schemas, migrate these records, and replace the bodies of
// these functions with GROQ queries (e.g. client.fetch(`*[_type == "project"]`)).
// Nothing outside this file needs to change.

import services from '@/content/services';
import projects from '@/content/projects';
import posts from '@/content/posts';

export async function getServices() { return services; }
export async function getService(slug) { return services.find((s) => s.slug === slug) || null; }
export async function getProjects() { return projects; }
export async function getProject(slug) { return projects.find((p) => p.slug === slug) || null; }
export async function getPosts() { return [...posts].sort((a, b) => (a.date < b.date ? 1 : -1)); }
export async function getPost(slug) { return posts.find((p) => p.slug === slug) || null; }
