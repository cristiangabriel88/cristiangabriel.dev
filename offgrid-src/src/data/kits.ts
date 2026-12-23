export type Kit = {
  id: string;
  label: string;
  span: string;
  line: string;
  items: { slug: string; why: string }[];
  leave: string;
};

// Pack for the Unknown: three kinds of time outside, and what each one needs.
export const kits: Kit[] = [
  {
    id: 'day',
    label: 'A day outside',
    span: 'Out after breakfast, home by dark',
    line: 'Water, one warm layer and somewhere to put them. A day needs very little, and most of it is on your back already.',
    items: [
      { slug: 'ridge-28', why: 'Rolled down small. Room left for lunch and whatever you find.' },
      { slug: 'element', why: 'Filled before you leave. Still cold at the top.' },
      { slug: 'drift', why: 'For the summit, the shade and the last hour.' },
    ],
    leave: 'Leave the stove. A sandwich weighs less than the idea of a hot lunch.',
  },
  {
    id: 'weekend',
    label: 'A weekend away',
    span: 'Two nights, one pack',
    line: 'Add a roof, a flame and a light. Five pieces come to a little over three kilograms before food and water.',
    items: [
      { slug: 'ridge-28', why: 'At its full 28 litres, with the frame sheet in.' },
      { slug: 'shelter-02', why: 'Up in four minutes, so you can stop late.' },
      { slug: 'ember-01', why: 'One 100 g canister covers two dinners and two breakfasts.' },
      { slug: 'element', why: 'Hot at night, at the foot of your sleeping bag.' },
      { slug: 'halo', why: 'Hung inside the shelter, turned down low.' },
    ],
    leave: 'Leave the second jacket. If the forecast is fair, wear DRIFT on the walk in.',
  },
  {
    id: 'expedition',
    label: 'An extended expedition',
    span: 'A week or more, resupplied on the way',
    line: 'The whole collection, and nothing else from us. Past a week, what matters is that every piece can be repaired where you are.',
    items: [
      { slug: 'ridge-28', why: 'Unrolled to 32 litres for the long food carries.' },
      { slug: 'shelter-02', why: 'The spare pole sleeve stays in the stake bag.' },
      { slug: 'ember-01', why: 'Carry the spare O-ring. Clean the jet every few days.' },
      { slug: 'element', why: 'Doubles as a hot water bottle, and for melting snow.' },
      { slug: 'halo', why: 'Two weeks of light at its lowest setting.' },
      { slug: 'drift', why: 'Worn every evening. Dries on you by morning.' },
    ],
    leave: 'Leave room. The pack you start with should not be full.',
  },
];
