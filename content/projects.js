// Gallery project stories, written from your photography. Mirrors the Sanity `project` schema.
// EDIT ME: neighborhoods are listed as "Tampa Bay" until you confirm each project's area,
// and the stories describe what the photos show — add the details only you know
// (what was there before, how long it ran, what the clients asked for).
// Images live in /public/images/projects/<slug>/.

const projects = [
  {
    slug: 'beige-dove',
    name: 'Beige Dove',
    neighborhood: 'Tampa Bay',
    year: '',
    cover: '/images/projects/beige-dove/cover.jpg',
    photos: [
      '/images/projects/beige-dove/01.jpg',
      '/images/projects/beige-dove/02.jpg',
      '/images/projects/beige-dove/03.jpg',
      '/images/projects/beige-dove/04.jpg',
      '/images/projects/beige-dove/05.jpg',
    ],
    palette: ['#EFE9DE', '#D8CDBB', '#A98230', '#6E675C'],
    materials: 'Warm whites and creams, wide-plank oak, marble-look island, brass and glass',
    summary: 'A whole home in soft creams, from the double-height great room to the lanai.',
    story: [
      'Beige Dove is a study in how much warmth a "neutral" home can hold. The great room rises two stories over a fireplace wall washed in cream, with drapery run to the ceiling so the windows read as tall as the room.',
      'The kitchen keeps the palette and adds function: full-height cabinetry in soft white, a marble-look waterfall island with seating for four, and leather stools that bring the first note of contrast. The office and bedrooms carry the same language — built-in shelving, paneled and striped feature walls, layered creams that photograph quiet and live easy.',
      'Outside, the covered lanai extends the great room: an outdoor kitchen, dining for eight, and festoon lighting over a stone fire feature — the Florida room the house was always meant to have.',
    ],
    facts: [
      ['Scope', 'Great room, kitchen, office, two bedrooms, outdoor living'],
      ['Finishes', 'Cabinetry, feature walls, trim, flooring, counters'],
      ['Trades', 'Electrical and plumbing by licensed partners'],
    ],
  },
  {
    slug: 'black-and-white',
    name: 'Black & White',
    neighborhood: 'Tampa Bay',
    year: '',
    cover: '/images/projects/black-and-white/cover.jpg',
    photos: [
      '/images/projects/black-and-white/01.jpg',
      '/images/projects/black-and-white/02.jpg',
      '/images/projects/black-and-white/03.jpg',
      '/images/projects/black-and-white/04.jpg',
      '/images/projects/black-and-white/05.jpg',
      '/images/projects/black-and-white/06.jpg',
      '/images/projects/black-and-white/07.jpg',
      '/images/projects/black-and-white/08.jpg',
    ],
    palette: ['#1B1B1B', '#F5F3EE', '#B99B62', '#8C8C88'],
    materials: 'Matte black cabinetry, bookmatched marble-look backsplash, brass hood strap, white oak floors',
    summary: 'High contrast done with discipline — black cabinetry against light, light, light.',
    story: [
      'Black kitchens fail when the room around them is timid. This one works because the architecture brings the daylight: double-height glass, white walls, and pale oak floors that let full-height matte black cabinetry land as elegance instead of weight.',
      'The backsplash is the showpiece — a marble-look slab run tall behind the range, veining bookmatched, framed by black uppers and a brass-strapped hood. The island flips the formula: black base, white waterfall top, seating for five under a ring of black pendants.',
      'The great room and primary bedroom keep the contrast going at lower volume — charcoal drapery, black-framed art, one wall of pattern — and the covered patio takes the palette outside to a dining terrace built for Florida evenings.',
    ],
    facts: [
      ['Scope', 'Kitchen, great room, primary bedroom, outdoor terrace'],
      ['Finishes', 'Cabinetry, slab backsplash, counters, flooring, paint'],
      ['Trades', 'Electrical and plumbing by licensed partners'],
    ],
  },
  {
    slug: 'copenhagen',
    name: 'Copenhagen',
    neighborhood: 'Tampa Bay',
    year: '',
    cover: '/images/projects/copenhagen/cover.jpg',
    photos: [
      '/images/projects/copenhagen/01.jpg',
      '/images/projects/copenhagen/02.jpg',
      '/images/projects/copenhagen/03.jpg',
      '/images/projects/copenhagen/04.jpg',
      '/images/projects/copenhagen/05.jpg',
    ],
    palette: ['#F4F1EA', '#3E6B6A', '#C9A050', '#B98A5A'],
    materials: 'White shaker perimeter, teal island, rattan pendants, white oak built-ins',
    summary: 'A farmhouse remodel with Scandinavian calm and one teal exclamation point.',
    story: [
      'Copenhagen earns its name: pale floors, white walls, and wood used like punctuation. The kitchen holds the one saturated move in the house — an island in deep teal under woven rattan pendants — and everything else steps back to let it speak.',
      'The family room proves restraint is not emptiness: an arched-niche media wall in white oak, floating shelves styled sparsely, a loft rail in thin black steel above. The office pairs a natural-wood desk with gallery lighting; the primary bedroom softens the formula with an arched mirror and blush layers.',
      'It is the kind of home that looks effortless in photographs precisely because every finish decision was made on purpose.',
    ],
    facts: [
      ['Scope', 'Kitchen, family room, loft, office, primary bedroom'],
      ['Finishes', 'Cabinetry, built-ins, shelving, flooring, paint'],
      ['Trades', 'Electrical and plumbing by licensed partners'],
    ],
  },
  {
    slug: 'greenies',
    name: 'Greenies',
    neighborhood: 'Tampa Bay',
    year: '',
    cover: '/images/projects/greenies/cover.jpg',
    photos: [],
    palette: ['#7C8B6F', '#22303B', '#F4F1EA', '#1B1B1B'],
    materials: 'Sage green uppers, navy island, white subway run tall, black iron chandelier',
    summary: 'Two greens, one kitchen — sage above, deep navy below.',
    story: [
      'Greenies is the two-tone kitchen argument settled: sage green cabinetry up top with a paneled hood to match, a navy island anchoring the room, and white subway tile run to the ceiling so both colors have somewhere quiet to stand.',
      'A linear black chandelier with candle arms ties the palette together over the island, and black-framed windows keep the garden in view — the third green in the room.',
    ],
    facts: [
      ['Scope', 'Kitchen'],
      ['Finishes', 'Cabinetry, tile, counters, paint'],
      ['Trades', 'Electrical and plumbing by licensed partners'],
    ],
  },
];

export default projects;
