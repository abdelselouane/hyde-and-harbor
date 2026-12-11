// Sanity schema: gallery project story. Matches content/projects.js.
export default {
  name: 'project', title: 'Project', type: 'document',
  fields: [
    { name: 'slug', type: 'slug', options: { source: 'name' } },
    { name: 'name', type: 'string' },
    { name: 'neighborhood', type: 'string' },
    { name: 'year', type: 'string' },
    { name: 'cover', type: 'image' },
    { name: 'photos', type: 'array', of: [{ type: 'image' }] },
    { name: 'palette', type: 'array', of: [{ type: 'string' }], description: 'Hex colors' },
    { name: 'materials', type: 'string' },
    { name: 'summary', type: 'string' },
    { name: 'story', type: 'array', of: [{ type: 'text' }] },
    { name: 'facts', type: 'array', of: [{ type: 'object', fields: [ { name: 'label', type: 'string' }, { name: 'value', type: 'string' } ] }] },
  ],
};
