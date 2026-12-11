// Sanity schema: service page. Matches content/services.js.
export default {
  name: 'service', title: 'Service', type: 'document',
  fields: [
    { name: 'slug', type: 'slug', options: { source: 'title' } },
    { name: 'title', type: 'string' },
    { name: 'menu', type: 'string', title: 'Short menu label' },
    { name: 'hero', type: 'text', rows: 2 },
    { name: 'image', type: 'image' },
    { name: 'priceLine', type: 'string', title: 'Price range line' },
    { name: 'body', type: 'array', of: [{ type: 'object', fields: [ { name: 'heading', type: 'string' }, { name: 'text', type: 'text' } ] }] },
    { name: 'faqs', type: 'array', of: [{ type: 'object', fields: [ { name: 'q', type: 'string' }, { name: 'a', type: 'text' } ] }] },
  ],
};
