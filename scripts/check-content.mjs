// Validates content/*.js against the Zod schemas. Runs in `npm run check` and before `npm run build`.
import { contentSchema } from '../lib/validation/content.js';
import posts from '../content/posts.js';
import projects from '../content/projects.js';
import services from '../content/services.js';

const result = contentSchema.safeParse({ posts, projects, services });
if (result.success) {
  console.log(`content ok — ${posts.length} posts, ${projects.length} projects, ${services.length} services`);
  process.exit(0);
}
for (const issue of result.error.issues) {
  const [type, index, ...rest] = issue.path;
  const list = { posts, projects, services }[type] ?? [];
  const id = list[index]?.slug ?? index;
  console.error(`✗ ${type}[${id}] ${rest.join('.') || '(record)'}: ${issue.message}`);
}
process.exit(1);
