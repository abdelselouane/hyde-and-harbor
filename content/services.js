// Service pages. Mirrors the Sanity `service` schema (sanity/schemas/service.js).
// Price ranges come from the studio pricing matrix; keep them in sync with lib/tileConfig.js.

const services = [
  {
    slug: 'tile',
    title: 'Tile Installation',
    menu: 'Tile',
    hero: 'Floors, showers, backsplashes and fireplaces, set with leveling systems and sealed grout lines.',
    image: '/images/services/tile.jpg',
    priceLine: 'Floors from $8.50/sq ft installed · backsplashes from $825 · showers from $1,200',
    body: [
      ['What we do', 'Floor tile from mosaic sheets to 63×126 porcelain slabs, shower and tub surrounds, kitchen backsplashes, fireplace surrounds, stair risers and tiled ceilings. Every pattern — stacked, offset, diagonal, herringbone, chevron, or a custom layout we draw with you.'],
      ['How it is priced', 'By the square foot, adjusted openly for location, tile size, material and pattern. You buy the tile you love; we bring thinset, grout, spacers, leveling clips and the crew. Cement board is included on every wall and ceiling. Projects of 200 sq ft or less carry one $350 small-project fee.'],
      ['What is not included', 'Shower pans, waterproofing membranes and drain plumbing are licensed, permitted work. Our licensed partners complete them and we coordinate the schedule, so it feels like one project.'],
    ],
    faqs: [
      ['Can I buy my own tile?', 'Yes — we prefer it. We recommend suppliers and exact quantities, including pattern waste, at your free design session.'],
      ['How long does a shower surround take?', 'Most run 2.5 to 3 days: demo and backer on day one, tile on day two, grout after the tile cures.'],
      ['Do you match existing tile?', 'Where the tile is still made, yes. Where it is not, we will show you transition details that make the change look intentional.'],
    ],
  },
  {
    slug: 'cabinets-countertops',
    title: 'Cabinets & Countertops',
    menu: 'Cabinets',
    hero: 'Cabinet installation and refacing, islands and hardware, topped in quartz, granite or butcher block.',
    image: '/images/services/cabinets.jpg',
    priceLine: 'Cabinet installation from $90/lf · refacing from $2,000 · quartz counters from $900',
    body: [
      ['What we do', 'New cabinet runs and islands, refacing with new doors and drawer fronts, crown and light rail, hardware, and countertop template, fabrication coordination and install.'],
      ['How it is priced', 'Cabinets by the linear foot of run; counters by the square foot with sink cutouts included. Semi-custom lines at a stated allowance — upgrades quoted from the catalog, never smuggled into the total.'],
      ['What is not included', 'Sink hookup, disposal and outlet moves are completed by our licensed plumbing and electrical partners.'],
    ],
    faqs: [
      ['Reface or replace?', 'If the boxes are square and solid, refacing delivers the new-kitchen look for roughly half the cost. We will tell you honestly which side of the line your kitchen is on.'],
      ['How long is a typical install?', 'A 20-linear-foot kitchen installs in two to three days, with counters templated the same week.'],
    ],
  },
  {
    slug: 'trim-millwork',
    title: 'Trim & Millwork',
    menu: 'Millwork',
    hero: 'Baseboard, casing, crown, wainscoting and box beams — the details that finish a room.',
    image: '/images/services/millwork.jpg',
    priceLine: 'Baseboard from $4/lf · crown from $7/lf · wainscoting from $8/sq ft',
    body: [
      ['What we do', 'Baseboard and casing, single and built-up crown, chair rail and wainscoting, picture-frame molding, and decorative (non-structural) box beams, painted or stained.'],
      ['How it is priced', 'By the linear foot for runs, by the square foot for paneled walls. Primed MDF at allowance; poplar and oak upgrades quoted per profile.'],
    ],
    faqs: [
      ['Painted or stained?', 'Paint-grade MDF for crisp white profiles; solid wood where stain will show. We bring profile samples to the design session.'],
    ],
  },
  {
    slug: 'flooring',
    title: 'Flooring',
    menu: 'Flooring',
    hero: 'Wide-plank hardwood, luxury vinyl and laminate, laid flat and finished with clean transitions.',
    image: '/images/services/flooring.jpg',
    priceLine: 'LVP from $3.50/sq ft · engineered hardwood from $5.50/sq ft · stairs from $120/step',
    body: [
      ['What we do', 'Luxury vinyl plank, engineered and solid hardwood, laminate, stair treads and risers, underlayment and transitions included. Removal of existing floors priced in the open.'],
      ['How it is priced', 'By the square foot, with pattern work (herringbone, diagonal) and subfloor prep as visible line items, not surprises.'],
    ],
    faqs: [
      ['LVP or engineered hardwood?', 'LVP shrugs off water and pets; engineered oak feels and sounds like the real thing. In Florida we rarely recommend solid site-finished hardwood on slab.'],
    ],
  },
  {
    slug: 'closets-shelving',
    title: 'Closets & Shelving',
    menu: 'Closets',
    hero: 'Walk-ins, reach-ins, pantries and built-ins, designed around what you actually own.',
    image: '/images/services/closets.jpg',
    priceLine: 'Reach-in systems from $900 · walk-ins from $1,500 · built-ins from $2,500',
    body: [
      ['What we do', 'Reach-in and walk-in closet systems, pantry shelving, floating shelves in solid wood, built-in bookcases and media walls, mudroom lockers and benches.'],
      ['How it is priced', 'By the linear foot of wall, with drawer banks, doors and lighting prep itemized. Melamine, plywood-veneer and solid-wood tiers stated up front.'],
    ],
    faqs: [
      ['Do you design the layout?', 'Yes — the design session starts with an inventory of what the closet must hold, and the drawings come from that, not from a template.'],
    ],
  },
  {
    slug: 'feature-walls-paint',
    title: 'Feature Walls & Paint',
    menu: 'Walls & Paint',
    hero: 'Shiplap, board-and-batten, slat walls, wallpaper and paint — the fastest transformations in the house.',
    image: '/images/services/walls.jpg',
    priceLine: 'Shiplap from $5/sq ft · board-and-batten from $6/sq ft · interior painting from $1.60/sq ft',
    body: [
      ['What we do', 'Shiplap and nickel-gap, board-and-batten, fluted slat walls, picture-frame molding, wallpaper installation, accent finishes like limewash, and full interior painting.'],
      ['How it is priced', 'By the square foot of wall, in four transparent tiers: labor only, with material, installed and finished, or everything. A 10×10 shiplap wall runs $500 to $1,150 depending on the tier.'],
    ],
    faqs: [
      ['Can I supply my own wallpaper?', 'Please do — we will tell you exactly how many rolls, including pattern repeat.'],
    ],
  },
];

export default services;
