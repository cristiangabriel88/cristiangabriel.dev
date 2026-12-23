export type Block =
  | { t: 'p'; text: string }
  | { t: 'h'; text: string }
  | { t: 'quote'; text: string }
  | { t: 'img'; k: string; caption: string; wide?: boolean }
  | { t: 'list'; items: string[] };

export type Article = {
  slug: string;
  no: number;
  title: string;
  dek: string;
  date: string;
  minutes: number;
  cover: string;
  coverAlt: string;
  keywords: string;
  body: Block[];
  product?: string;
};

export const articles: Article[] = [
  {
    slug: 'the-art-of-carrying-less',
    no: 7,
    title: 'The Art of Carrying Less',
    dek: 'A lighter pack is not about buying lighter things. It starts on the floor, with three piles and some honesty.',
    date: 'November 2026',
    minutes: 5,
    cover: 'note-less',
    coverAlt: 'Camping and camera equipment laid out in rows on a dark floor',
    keywords: 'packing weight ultralight list method carrying less minimal',
    product: 'ridge-28',
    body: [
      { t: 'p', text: 'Empty your pack onto the floor after a trip, before you put anything away. Do it while you still remember the trip clearly. What you are looking at is not a pile of equipment. It is a record of decisions, and most of them were made by a more anxious version of you, standing in a hallway the night before leaving.' },
      { t: 'p', text: 'People who want a lighter pack usually start by shopping. A lighter stove, a lighter tent, a titanium spoon. It works, a little, and it is expensive. The cheaper method is to carry fewer things, and the only tool it needs is a floor.' },
      { t: 'h', text: 'Three piles' },
      { t: 'p', text: 'Sort everything you carried into three piles. The first is for things you used every day. The second is for things you used once. The third is for things you never touched.' },
      { t: 'p', text: 'The third pile is the interesting one. Leave the first aid kit and the repair kit out of it, because not needing those is the result you want. Everything else in that pile came along for a reason, and it is worth saying the reason out loud. Usually it begins with the words "just in case".' },
      { t: 'quote', text: 'Every "just in case" is a small fear with a weight in grams.' },
      { t: 'p', text: 'A second fleece in case it is colder than forecast. A second torch in case the first one fails. A book, in case of what, exactly? None of these fears is silly. But each one has a cost, you pay it on every uphill step, and most of them are already covered by something in the first pile. The jacket you wore all day is the answer to the cold. The lantern has a battery that lasts two weeks.' },
      { t: 'img', k: 'note-less-2', caption: 'Three packs for three people. It started as five.', wide: true },
      { t: 'h', text: 'The second pile' },
      { t: 'p', text: 'Things you used once deserve a harder look than things you never used, because they feel justified. You did use the camp shoes, on the second evening, for an hour. The question is not whether an object was used. It is whether the trip would have been worse without it, and by how much.' },
      { t: 'p', text: 'A useful test is to ask what you would have done instead. Without the camp shoes you would have loosened your boots. Without the mug you would have drunk from the pot lid. If the answer comes easily, and it does not make you miserable, the object can stay home next time.' },
      { t: 'h', text: 'Weigh the things you keep' },
      { t: 'p', text: 'A kitchen scale changes how you think. Not because every gram matters, it does not, but because weight stops being a feeling and becomes a number you can compare. People are often surprised to find that their "light" items are fine and the real weight is hiding in the ordinary ones: a kilogram of spare clothes, 600 grams of toiletries, a litre of water carried past three streams.' },
      { t: 'list', items: ['Water is a kilogram a litre. Carry what gets you to the next source, with a margin.', 'Food is about 600 to 700 grams a day if you choose it well.', 'Clothes: what you walk in, what you sleep in, one warm layer. That is the list.'] },
      { t: 'h', text: 'What the weight was for' },
      { t: 'p', text: 'None of this is about suffering. A pack that is too light for the conditions is a worse mistake than one that is too heavy. The point is to notice. A lighter load means you look up more often. You stop less because you have to and more because you want to. At the end of the day you have something left for the evening, which is the part most people came for.' },
      { t: 'p', text: 'Do the three piles after every trip for a year. The third pile gets smaller each time, then it stays small. Eventually you can pack in ten minutes, from memory, and the hallway the night before is quiet.' },
    ],
  },
  {
    slug: 'a-night-above-the-treeline',
    no: 6,
    title: 'A Night Above the Treeline',
    dek: 'Notes from one camp at 2,100 metres in early October, written mostly in the dark.',
    date: 'October 2026',
    minutes: 6,
    cover: 'note-treeline',
    coverAlt: 'A small tent pitched on a high ridge with snow-streaked mountains behind it',
    keywords: 'night camp mountain treeline tent cold wind dawn story',
    product: 'shelter-02',
    body: [
      { t: 'p', text: '17:40. The last trees are an hour below. Up here the ground is grass the colour of straw, and rock, and not much else. I had picked a spot from the map, a flat shoulder under the ridge, and from below it looked perfect. Standing on it, it tilts. Everything flat on a map tilts when you get there.' },
      { t: 'p', text: 'I walk in widening circles for ten minutes with the pack still on, which is what you do, and settle for a patch about the size of a door, slightly lower at the feet. The wind is coming up the valley from the west. Tail of the tent into it. Stakes in at a slant, the two windward ones backed up with rocks.' },
      { t: 'p', text: '18:05. Water on. There is a particular pleasure in the sound of a stove when everything else is wind. I eat standing up, with my back to the weather, watching the valley fill with shadow from the bottom like a bath.' },
      { t: 'img', k: 'note-treeline-2', caption: '18:30. The light goes from the valley first, and from the tops last.', wide: true },
      { t: 'h', text: 'Dark' },
      { t: 'p', text: '19:15. It is fully dark by a quarter past seven, which leaves a great deal of evening. At home, seven is nothing. Up here it is the end of the working day for your eyes, and you find out how much of your normal evening is made of light.' },
      { t: 'p', text: 'I turn the lantern down until I can only just read, then lower still. The tent becomes a small warm room with a ceiling I can touch. Outside, the wind arrives in sets, like waves. You can hear each one coming up the slope a few seconds before it lands, and the fabric goes tight, holds, and lets go.' },
      { t: 'quote', text: 'You find out how much of your normal evening is made of light.' },
      { t: 'p', text: '21:00. Asleep, or close to it.' },
      { t: 'h', text: 'Three in the morning' },
      { t: 'p', text: '03:10. Awake, cold from underneath. This is the hour that people leave out when they tell you about camping high. The cold does not come from the air. It comes up from the ground, through whatever you are lying on, steadily and without malice.' },
      { t: 'p', text: 'I put the jacket on inside the sleeping bag, and the bottle, filled with hot water at dinner and still warm, goes down to my feet. Small adjustments. They are the whole craft of sleeping outside: not toughness, just a short list of things to try, in order.' },
      { t: 'p', text: 'The wind has stopped. I had not noticed it stopping. The silence afterwards has a texture, and I unzip the door a hand width to look. No moon. More stars than there is room for. The ridge is a black line with nothing behind it.' },
      { t: 'h', text: 'Morning' },
      { t: 'p', text: '06:50. Frost on the outside of the fly, thin as paper, and frost on the grass. The sun reaches the summits to the east twenty minutes before it reaches me, and I watch the line of light come down the opposite slope while the water boils.' },
      { t: 'p', text: 'People ask whether it is worth carrying everything up there for one night. I never have a good answer at the time. But packing up, with cold hands, folding a tent that crackles with ice, I notice I am not in a hurry. The patch of flattened grass will stand back up by noon. By the afternoon there will be no sign that anyone slept here, and I find I like that very much.' },
    ],
  },
  {
    slug: 'equipment-worth-keeping',
    no: 5,
    title: 'Equipment Worth Keeping',
    dek: 'Good equipment is not the kind that never breaks. It is the kind that can be put right at a kitchen table.',
    date: 'September 2026',
    minutes: 5,
    cover: 'note-keeping',
    coverAlt: 'Worn leather work boots with their laces undone',
    keywords: 'repair mend longevity durable care maintenance zip seam keeping',
    product: 'drift',
    body: [
      { t: 'p', text: 'There is a jacket on a hook by my door that is eleven years old. It has a patch on the left elbow, a replaced zip slider and a cuff I restitched badly, by hand, in a hut. It is not the best jacket I own. It is the one I reach for, and I have started to wonder why that is.' },
      { t: 'p', text: 'Part of the answer is that it has never let me down in a way I could not fix. Everything on it that has failed has failed slowly, visibly, and in a place I could get at with a needle.' },
      { t: 'h', text: 'How things actually fail' },
      { t: 'p', text: 'Equipment rarely fails in the dramatic ways that advertising prepares you for. Fabric almost never tears in half. What happens is smaller and more boring.' },
      { t: 'list', items: ['Zips stop closing. Nine times in ten it is the slider, a part that costs very little, worn loose by grit.', 'Seam tape lifts at the shoulders, where pack straps rub.', 'Water stops beading on the surface, and the fabric gets heavy and cold in rain.', 'Elastic goes slack. Buckles crack in the cold. Stitching wears through at one corner of a pocket.'] },
      { t: 'p', text: 'None of these is the end of anything. Each of them is an evening at a table with the right part. The question is whether the object was built to allow it.' },
      { t: 'img', k: 'note-keeping-2', caption: 'Most repairs are small, and most of them can wait until you are home.', wide: true },
      { t: 'h', text: 'Three questions to ask before buying' },
      { t: 'p', text: 'You can tell a lot about a piece of equipment by imagining it broken. Stand in the shop, or look hard at the photographs, and ask three things.' },
      { t: 'p', text: 'First, can I get at it? A zip that is sewn in with one line of stitching can be replaced. A zip that is welded into a laminated panel cannot. A buckle held by a loop of webbing can be swapped in a minute. A buckle sewn into a bar-tacked seam needs a workshop.' },
      { t: 'p', text: 'Second, are the parts ordinary? Standard buckle widths, standard battery cells, standard threads. Anything proprietary is a part you will not be able to find in eight years.' },
      { t: 'p', text: 'Third, will it look better or worse with a patch on it? This sounds like vanity and it is the most practical question of the three. Things that wear in gracefully get kept. Things that look ruined by their first scuff get replaced, however well they still work.' },
      { t: 'quote', text: 'You can tell a lot about a piece of equipment by imagining it broken.' },
      { t: 'h', text: 'A short maintenance calendar' },
      { t: 'p', text: 'Very little care goes a long way, and almost nobody does it. Once a year, before the season, is enough.' },
      { t: 'list', items: ['Wash waterproof and insulated layers. Dirt and skin oil are what stop them working. A wash restores more than any spray.', 'Run a soft brush along every zip, then a little wax.', 'Pitch the tent in the garden. Check the seams against the light and the pole sections for cracks.', 'Empty the stove of fuel, unscrew the jet, clear it, put it back.'] },
      { t: 'p', text: 'That is an afternoon. Against it you can set the years that each object gains, and something harder to measure. The jacket by my door is worth more to me than it was new, and every repair has added to that, not taken away. I cannot think of many things I own for which that is true. The ones for which it is, I intend to keep.' },
    ],
  },
];

export const articleBySlug = (slug: string) => articles.find((a) => a.slug === slug);
