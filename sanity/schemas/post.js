// Sanity schema: Insights post. Matches content/posts.js.
export default {
  name: 'post', title: 'Post', type: 'document',
  fields: [
    { name: 'slug', type: 'slug', options: { source: 'title' } },
    { name: 'title', type: 'string' },
    { name: 'date', type: 'date' },
    { name: 'excerpt', type: 'text', rows: 3 },
    { name: 'keyword', type: 'string', title: 'Target search phrase' },
    { name: 'body', type: 'array', of: [{ type: 'block' }] },
  ],
};
