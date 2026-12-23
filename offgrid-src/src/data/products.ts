export type Finish = { name: string; hex: string };
export type Product = {
  slug: string;
  name: string;
  category: string;
  purpose: string;
  price: number;
  weight: number; // grams, as carried
  finishes: Finish[];
  sizes?: string[];
  intro: string;
  description: string[];
  details: { title: string; text: string }[];
  specs: [string, string][];
  included: string[];
  cover: string; // field photograph
  gallery: { k: string; caption: string }[];
  context: { k: string; line: string };
  related: string[];
  keywords: string;
};

const OBSIDIAN = { name: 'Obsidian', hex: '#1c1e1b' };
const MOSS = { name: 'Moss', hex: '#69775a' };
const CLAY = { name: 'Clay', hex: '#b79776' };
const FOREST = { name: 'Forest', hex: '#29372b' };
const LIMESTONE = { name: 'Limestone', hex: '#dcd9cc' };

export const products: Product[] = [
  {
    slug: 'ridge-28',
    name: 'RIDGE 28',
    category: 'Backpack',
    purpose: 'A 28 litre roll-top pack for a day on foot or a week of travelling light.',
    price: 289,
    weight: 980,
    finishes: [OBSIDIAN, MOSS, CLAY],
    intro: 'One compartment, one closure, one pocket you can reach without taking it off. RIDGE 28 is sized for the things you use and shaped so the load sits close to your back.',
    description: [
      'Most packs grow features until the features are what you carry. We started from the opposite end: a single weatherproof volume, closed by a roll that needs no zip, with a frame sheet you can remove when the load is light.',
      'The face fabric is a 210 denier ripstop nylon with a matte laminate on the inside, so there is no coating on the outside to wear away. Seams that meet the weather are taped. The base is doubled, because that is where packs fail first.',
      'At 28 litres it takes a shelter, a stove, a jacket and two days of food. On a weekday it takes a laptop and lunch and looks like nothing in particular, which is the point.',
    ],
    details: [
      { title: 'Roll-top closure', text: 'Three rolls and one hook. Fewer rolls give you 4 extra litres when you need them.' },
      { title: 'Removable frame sheet', text: 'A 2 mm sheet with one aluminium stay. Slide it out and the pack folds flat into a duffel.' },
      { title: 'Side pockets', text: 'Deep enough to hold ELEMENT upright while you walk, reachable with the pack on.' },
      { title: 'Field repairable', text: 'Every buckle is a standard 20 mm part held by a loop, not a stitch, so it can be swapped by hand.' },
    ],
    specs: [
      ['Volume', '28 L, rolls up to 32 L'],
      ['Weight', '980 g, 760 g without frame sheet'],
      ['Dimensions', '52 x 29 x 17 cm'],
      ['Face fabric', '210D ripstop nylon, laminated'],
      ['Base', '420D nylon, double layer'],
      ['Water resistance', 'Taped seams, 10,000 mm face fabric'],
      ['Back length', 'Fits 43 to 53 cm'],
      ['Laptop', 'Up to 16 inch, in a suspended sleeve'],
    ],
    included: ['RIDGE 28 pack', 'Removable frame sheet and stay', 'Two spare 20 mm buckles', 'Repair patch, 10 x 10 cm'],
    cover: 'ridge-cover',
    gallery: [
      { k: 'ridge-field', caption: 'Loaded for two days, about 7 kg.' },
      { k: 'ridge-fabric', caption: 'On the loom. Every fifth thread in the weave is heavier.' },
    ],
    context: { k: 'ridge-context', line: 'Sized for the things you use.' },
    related: ['element', 'drift', 'shelter-02'],
    keywords: 'pack rucksack bag carry hiking travel roll top waterproof 28 litre',
  },
  {
    slug: 'shelter-02',
    name: 'SHELTER 02',
    category: 'Shelter',
    purpose: 'A two-person, three-season tent that pitches in one piece, in about four minutes.',
    price: 549,
    weight: 1480,
    finishes: [MOSS, LIMESTONE],
    intro: 'Two poles, six stakes, one way to put it up. SHELTER 02 goes up fly-first, so the inside stays dry when the weather arrives before you do.',
    description: [
      'A tent is the one piece of equipment you assemble when you are at your most tired, often in poor light. So the design brief was short: it should be hard to pitch wrong.',
      'Both poles are the same length and either one fits either sleeve. The inner hangs from the fly and stays attached when you pack it, which means the whole shelter goes up in a single step and comes down the same way.',
      'There is room for two sleeping mats side by side with a hand width between them, and a porch that takes two pairs of boots and RIDGE 28. Nothing more than that, and nothing less.',
    ],
    details: [
      { title: 'One-piece pitch', text: 'Inner and fly stay connected. In rain the inner is never exposed.' },
      { title: 'Identical poles', text: 'Two 8.7 mm aluminium poles of the same length. No colour coding to learn.' },
      { title: 'Low, quiet profile', text: 'At 98 cm it sheds wind instead of catching it. Four guy points for exposed ground.' },
      { title: 'Spare parts on board', text: 'A pole sleeve and two metres of seam tape live in the stake bag.' },
    ],
    specs: [
      ['Sleeps', '2'],
      ['Seasons', '3'],
      ['Packed weight', '1,480 g'],
      ['Packed size', '42 x 13 cm'],
      ['Floor', '225 x 128 cm'],
      ['Inner height', '98 cm'],
      ['Fly', '20D silicone-coated nylon, 3,000 mm'],
      ['Floor fabric', '30D nylon, 6,000 mm'],
      ['Poles', '8.7 mm aluminium, two of equal length'],
    ],
    included: ['Fly and inner, connected', 'Two poles', 'Eight stakes (six needed)', 'Four guylines', 'Pole repair sleeve and seam tape'],
    cover: 'shelter-cover',
    gallery: [
      { k: 'shelter-field', caption: 'Three seasons, and the near edge of the fourth.' },
      { k: 'shelter-night', caption: 'The Limestone fly lets enough light through to read by at dusk.' },
    ],
    context: { k: 'shelter-context', line: 'Hard to pitch wrong.' },
    related: ['halo', 'ember-01', 'ridge-28'],
    keywords: 'tent sleep camp camping two person 2p three season bivouac',
  },
  {
    slug: 'ember-01',
    name: 'EMBER 01',
    category: 'Cooking',
    purpose: 'A titanium stove and a 900 ml pot that pack into each other, with the fuel inside.',
    price: 139,
    weight: 310,
    finishes: [{ name: 'Bead-blasted titanium', hex: '#a9aaa4' }],
    intro: 'A burner, a pot and a lid that is also a cup. Everything nests, the gas canister included, into a cylinder the size of a large mug.',
    description: [
      'EMBER 01 boils half a litre of water in a little under three minutes in still air. We could have made it faster. Faster burners are louder, thirstier and harder to simmer on, and most camp cooking is simmering.',
      'The pot has a ring of folded fins on its base that catch heat which would otherwise escape up the sides. In wind, that matters more than the size of the flame. The three pot supports fold along the burner, not across it, so there is nothing to bend in your pack.',
      'It is made from two materials, titanium and brass, joined mechanically. When it eventually wears out, in a long time, it comes apart with one spanner.',
    ],
    details: [
      { title: 'Nests completely', text: 'Burner, 100 g canister and lighter fit inside the pot. The lid holds them in.' },
      { title: 'Heat-exchange base', text: 'Folded fins hold the flame under the pot and cut fuel use in wind.' },
      { title: 'A valve you can feel', text: 'A long wire control with a full turn of travel between simmer and boil.' },
      { title: 'Serviceable', text: 'The jet unscrews for cleaning. A spare O-ring is taped inside the lid.' },
    ],
    specs: [
      ['Weight', '310 g, burner 78 g and pot 232 g'],
      ['Pot volume', '900 ml'],
      ['Packed size', '11.5 x 11 cm'],
      ['Output', '2,600 W'],
      ['Boil time', '2 min 50 s for 500 ml, still air'],
      ['Burn time', 'About 55 min on a 100 g canister'],
      ['Materials', 'Titanium, brass, silicone'],
      ['Fuel', 'Threaded isobutane and propane canisters'],
    ],
    included: ['Burner', '900 ml pot with heat-exchange base', 'Lid that doubles as a 300 ml cup', 'Mesh storage bag', 'Spare O-ring'],
    cover: 'ember-cover',
    gallery: [
      { k: 'ember-field', caption: 'Water on before the tent is up.' },
      { k: 'ember-fire', caption: 'For the nights when you cook on wood instead.' },
    ],
    context: { k: 'ember-context', line: 'Most camp cooking is simmering.' },
    related: ['element', 'shelter-02', 'halo'],
    keywords: 'stove cook cooking kitchen pot burner gas coffee boil titanium',
  },
  {
    slug: 'element',
    name: 'ELEMENT',
    category: 'Bottle',
    purpose: 'A 750 ml insulated steel bottle. Cold for a day, hot for a morning.',
    price: 45,
    weight: 340,
    finishes: [{ name: 'Brushed steel', hex: '#b9bab4' }, OBSIDIAN, FOREST, CLAY],
    intro: 'Double-walled stainless steel, a wide mouth and a cap with a loop you can hook a finger or a carabiner through. That is the whole product.',
    description: [
      'A bottle gets dropped more than anything else you own. ELEMENT has a slightly thicker base than it strictly needs and a cap with no hinge, no straw and no button, because those are the parts that break.',
      'The mouth is wide enough to take ice, a cleaning brush or the nozzle of a water filter. The lip is rolled steel, so you drink from metal, not from a thread.',
      'Finishes are powder coated, apart from the brushed steel, which is left bare and will pick up marks from wherever you take it.',
    ],
    details: [
      { title: 'Vacuum insulated', text: 'Cold for 24 hours, hot for 10. The outside never sweats.' },
      { title: 'One-piece cap', text: 'A single moulding with a steel inner face. No plastic touches your water.' },
      { title: 'Fits the system', text: 'Sits upright in the side pocket of RIDGE 28 and under the EMBER 01 pot support for melting snow.' },
      { title: 'Replaceable seal', text: 'The cap gasket lifts out with a fingernail. A spare comes in the box.' },
    ],
    specs: [
      ['Capacity', '750 ml'],
      ['Weight', '340 g'],
      ['Height', '26.5 cm'],
      ['Diameter', '7.6 cm'],
      ['Mouth', '54 mm'],
      ['Material', '18/8 stainless steel'],
      ['Insulation', 'Double wall, vacuum'],
      ['Care', 'Hand wash, cap is top-rack safe'],
    ],
    included: ['ELEMENT bottle', 'Loop cap', 'Spare cap gasket'],
    cover: 'element-cover',
    gallery: [
      { k: 'element-field', caption: 'Filled where the water is cleanest: high up, moving fast.' },
      { k: 'element-steel', caption: 'Cold for a day, hot for a morning.' },
    ],
    context: { k: 'element-context', line: 'No hinge, no straw, no button.' },
    related: ['ridge-28', 'ember-01', 'drift'],
    keywords: 'bottle flask water drink thermos insulated steel hydration',
  },
  {
    slug: 'halo',
    name: 'HALO',
    category: 'Lantern',
    purpose: 'A rechargeable lantern with warm light, from a 5 lumen glow to a 300 lumen room.',
    price: 89,
    weight: 210,
    finishes: [LIMESTONE, OBSIDIAN],
    intro: 'Light for a camp, not a search party. HALO is warm, dimmable by one dial and gentle enough to leave your night vision alone.',
    description: [
      'Most outdoor lights are built to be bright. Bright is useful for about ten minutes a night. The rest of the time you want to see your food, your book and the face of the person opposite, and still be able to see the stars when you look up.',
      'HALO runs at 2,200 kelvin, close to firelight, and dims smoothly instead of in steps. Turn the dial all the way down and it holds a 5 lumen glow for more than two weeks.',
      'The wire bail hangs it from the loop inside SHELTER 02 or a branch. The diffuser is fluted glass-filled polymer. It scatters the light, and it bounces.',
    ],
    details: [
      { title: 'One dial', text: 'Turn to wake, turn to dim, turn to sleep. No modes, no hold-to-unlock.' },
      { title: 'Firelight colour', text: '2,200 K with a high colour rendering LED, so food looks like food.' },
      { title: 'Charges from anything', text: 'USB-C in, 4 hours to full. It will also lend your phone a third of a charge.' },
      { title: 'Replaceable cell', text: 'The base unscrews. The 21700 cell inside is a standard part.' },
    ],
    specs: [
      ['Output', '5 to 300 lumens, stepless'],
      ['Colour temperature', '2,200 K'],
      ['Runtime', '380 h at 5 lm, 7 h at 300 lm'],
      ['Battery', '5,000 mAh 21700, replaceable'],
      ['Charging', 'USB-C, 4 h'],
      ['Weight', '210 g'],
      ['Size', '17 x 9.4 cm'],
      ['Weather rating', 'IPX6, rain and spray'],
    ],
    included: ['HALO lantern', 'USB-C cable, 50 cm', 'Felt sleeve'],
    cover: 'halo-cover',
    gallery: [
      { k: 'halo-field', caption: 'At 40 lumens, enough for a whole tent.' },
      { k: 'halo-dusk', caption: 'Set low, you keep your night vision.' },
    ],
    context: { k: 'halo-context', line: 'Light for a camp, not a search party.' },
    related: ['shelter-02', 'ember-01', 'element'],
    keywords: 'lantern light lamp torch night rechargeable warm camp lighting',
  },
  {
    slug: 'drift',
    name: 'DRIFT',
    category: 'Jacket',
    purpose: 'A synthetic insulated jacket that packs into its own pocket and still works when wet.',
    price: 329,
    weight: 365,
    finishes: [FOREST, OBSIDIAN, CLAY],
    sizes: ['S', 'M', 'L', 'XL'],
    intro: 'The layer you put on when you stop and forget you are wearing when you start again. DRIFT is cut to move, with stretch panels under the arms and no bulk at the hem.',
    description: [
      'Down is warmer for its weight until it gets damp, and on most trips something gets damp. DRIFT uses a continuous synthetic fill that keeps its loft in drizzle, under a shell and after a night stuffed at the bottom of a pack.',
      'The pattern follows the arm in its raised position, so reaching up does not lift the hem. Panels under each arm are a stretch knit that lets heat out when you are working.',
      'There are two hand pockets, one inside pocket that the jacket packs into, and a collar that closes without a zip against your chin. No hood: a hood you are not using is weight on your neck.',
    ],
    details: [
      { title: 'Warm when wet', text: '80 g/m² continuous fill, quilted in wide baffles so there are fewer seams to leak heat.' },
      { title: 'Cut to move', text: 'Articulated sleeves and stretch underarm panels. Sits under the hip belt of RIDGE 28.' },
      { title: 'Packs into itself', text: 'Stuffs into the inside pocket, 22 x 14 cm, with a loop to clip it on.' },
      { title: 'Repairable shell', text: 'A 20D ripstop that takes an iron-on patch. Two are included, in matching colour.' },
    ],
    specs: [
      ['Weight', '365 g, size M'],
      ['Insulation', '80 g/m² continuous synthetic fill'],
      ['Shell', '20D ripstop nylon, PFC-free water repellent'],
      ['Lining', '20D nylon taffeta'],
      ['Comfort range', 'Around 0 to 10 °C when resting'],
      ['Packed size', '22 x 14 cm'],
      ['Fit', 'Regular, room for a mid layer'],
      ['Care', 'Machine wash 30 °C, tumble low'],
    ],
    included: ['DRIFT jacket', 'Two iron-on repair patches'],
    cover: 'drift-cover',
    gallery: [
      { k: 'drift-field', caption: 'On for the stops, off for the climbs.' },
      { k: 'drift-snow', caption: 'Clay, on a cold morning.' },
    ],
    context: { k: 'drift-context', line: 'The layer you forget you are wearing.' },
    related: ['ridge-28', 'element', 'halo'],
    keywords: 'jacket insulated insulation warm wear clothing layer puffer packable coat',
  },
];

export const productBySlug = (slug: string) => products.find((p) => p.slug === slug);
export const formatWeight = (g: number) => (g >= 1000 ? `${(g / 1000).toFixed(2).replace(/0$/, '')} kg` : `${Math.round(g)} g`);
