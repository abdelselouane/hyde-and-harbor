// Single data-access layer for site content.
//
// CONTENT_SOURCE=files  → the local files in /content (no CMS needed; the default when unset)
// CONTENT_SOURCE=strapi → the Strapi API (lib/strapi.js). Same record shapes either way,
// so nothing outside this file changes when the source does.

import services from '@/content/services';
import projects from '@/content/projects';
import posts from '@/content/posts';
import * as strapi from '@/lib/strapi';

const useStrapi = process.env.CONTENT_SOURCE === 'strapi';
const today = () => new Date().toISOString().slice(0, 10);

export async function getServices() { return useStrapi ? strapi.fetchServices() : services; }
export async function getService(slug) { return useStrapi ? strapi.fetchService(slug) : services.find((s) => s.slug === slug) || null; }
export async function getProjects() { return useStrapi ? strapi.fetchProjects() : projects; }
export async function getProject(slug) { return useStrapi ? strapi.fetchProject(slug) : projects.find((p) => p.slug === slug) || null; }
export async function getPosts() {
  if (useStrapi) return strapi.fetchPosts();
  // files mode: future-dated posts stay hidden until their day (pairs with the daily revalidate cron)
  return [...posts].filter((p) => p.date <= today()).sort((a, b) => (a.date < b.date ? 1 : -1));
}
export async function getPost(slug) { return useStrapi ? strapi.fetchPost(slug) : posts.find((p) => p.slug === slug) || null; }
