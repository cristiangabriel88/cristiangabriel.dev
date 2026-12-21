/*
  Stanley Van Adventures: the collection.

  Everything the page shows lives here. Add entries and the layout follows;
  no HTML changes needed. Image sizes come from data/media.js, which
  `npm run stanley-media` regenerates from the masters in stanley-src/.

  FILMS
    Put the YouTube thumbnail at stanley-src/films/<id>.jpg
    (https://i.ytimg.com/vi/<id>/maxresdefault.jpg), run the media script,
    then add an entry. Copy title, date and duration exactly as published,
    and quote the description rather than paraphrasing it.
    `layout` places it: "feature" (full width), "pair" (two consecutive
    "pair" films share a row), "side" or "side-reverse" (image beside text).
    `short` is the name used on still-frame labels.

  STILLS
    Export a frame from the film at full resolution to
    stanley-src/stills/<slug>.jpg and note the second it was taken from (`t`).
    `layout` sets the rhythm of the exhibition:
      "full"   edge to edge, the full height of the screen when it fits
      "wide"   wide, inside the margins, with room for a caption
      "pair"   two consecutive "pair" entries sit side by side
      "inset"  a smaller frame offset to one side (`side: "left" | "right"`)
    `caption` is optional; most frames don't need one.

  GRADES (Colour & Light, hidden while empty)
    Two exports of the same frame at the same resolution:
      stanley-src/grades/<slug>.before.jpg   original camera footage (log)
      stanley-src/grades/<slug>.after.jpg    final grade
    Then add { slug, film, t, camera, profile }.

  SOUNDS (The Sound of Places, hidden while empty)
    Original field recordings only. Put the file at
    stanley-src/sounds/<slug>.wav (or flac/mp3/m4a), run the media script
    (needs ffmpeg) and add { slug, title, place, image }.
    Set `heroSound` to a sound's slug to offer it on the opening screen.
*/
window.STANLEY = {
  channel: "https://www.youtube.com/@stanley_van_adventures",

  hero: { still: "stills/hero-reeds", film: "MDwFxk2AR1I", t: 46 },
  heroSound: null,

  films: [
    {
      id: "MDwFxk2AR1I",
      title: "1993 VW T4 Foggy Lake Camping",
      subtitle: "Rain & Smallest fish ever",
      date: "2026-12-18",
      duration: "10:45",
      short: "Foggy Lake",
      layout: "feature",
      excerpt:
        "I woke up to a particularly foggy morning, got some editing work done on a video and spent a bit of time fishing.",
      alt: "Stanley parked in a misty autumn forest beside a lake, a figure in a hood looking out over the water.",
    },
    {
      id: "LjLJCSKy_eI",
      title: "Forest Camping in Some of Europe's Oldest Mountains",
      subtitle: "1993 VW T4 Campervan",
      date: "2026-10-28",
      duration: "16:19",
      short: "Oldest Mountains",
      layout: "pair",
      excerpt:
        "It was one of those trips where we didn't really have much planned, and that's usually when we enjoy ourselves the most.",
      alt: "Cover of the film: the van among trees in the mountains.",
    },
    {
      id: "Ppk-g0KiSME",
      title: "Moments with Our VW T4",
      subtitle: "Silent Camping Montage",
      date: "2026-10-17",
      duration: "3:50",
      short: "Silent Montage",
      layout: "pair",
      excerpt:
        "A quiet collection of moments from our trips around Romania: slow mornings under spring oak trees, pour-over coffee brewed on the van’s gas stove, a breakfast wrap made at the fold-out table, and rainy evenings with warm lights glowing inside the van.",
      alt: "Three frames side by side: the van open under spring oaks, coffee poured into an enamel mug, and the van lit with string lights at dusk.",
    },
    {
      id: "J43SIMfjNrA",
      title: "23 Minutes of Focus",
      subtitle: "Work With Me in My VW T4 Campervan, Rain & Fog by a Forest Lake",
      date: "2026-10-23",
      duration: "23:04",
      short: "23 Minutes of Focus",
      layout: "side",
      excerpt:
        "No music, no added sounds, no talking. Just the original recordings of rain, the forest, and the little sounds of working inside the van.",
      alt: "Cover of the film: working at a laptop inside the van, rain and fog outside the window.",
    },
    {
      id: "g_LZWd7obWw",
      title: "VW T4 Campervan Winter Escape",
      subtitle: "Snow, Silence & Getting Stuck",
      date: "2026-03-06",
      duration: "21:49",
      short: "Winter Escape",
      layout: "feature",
      excerpt:
        "So I changed plans again and pulled over near the edge of another forest. At that point, all I really wanted was one quiet hour in nature.",
      alt: "Cover of the film: the van in a snowy landscape.",
    },
    {
      id: "JTU-soBqmpM",
      title: "1993 VW T4 River Camping Alone",
      subtitle: "Relaxing Nature Sounds, No Talking",
      date: "2026-03-28",
      duration: "21:54",
      short: "River Camping Alone",
      layout: "side-reverse",
      excerpt:
        "Cold air, warm van, and the quiet sound of the river just outside. Coffee on, book on the kindle, nowhere else to be.",
      alt: "Cover of the film: the van parked by a river in early spring.",
    },
  ],

  // Films that stills come from but that aren't in the list above.
  sources: {
    A8yBQmJVcFg: "Between Field and Forest",
  },

  stills: [
    { slug: "windshield-rain", film: "J43SIMfjNrA", t: 377, layout: "full",
      alt: "Rain running down the windscreen, a forest blurred behind it and the rear-view mirror in silhouette." },
    { slug: "window-latch", film: "MDwFxk2AR1I", t: 182, layout: "pair",
      alt: "The van's side window propped open, raindrops on the glass and green shapes behind." },
    { slug: "mug-window", film: "Ppk-g0KiSME", t: 182, layout: "pair",
      alt: "An enamel mug with a tea bag on the sill of the van window, grey light outside." },
    { slug: "fog-reeds", film: "MDwFxk2AR1I", t: 227, layout: "wide",
      caption: "A particularly foggy morning by the lake.",
      alt: "A clump of reeds in still water, the far shore lost in fog, a tree trunk at the left edge." },
    { slug: "pourover", film: "A8yBQmJVcFg", t: 332, layout: "inset", side: "right",
      alt: "Water poured from a gooseneck kettle into a paper coffee filter hung on a mug." },
    { slug: "van-snow", film: "g_LZWd7obWw", t: 272, layout: "full",
      caption: "After several days of almost constant snowfall.",
      alt: "The turquoise van on a snowy field, a figure beside it, bare trees behind and a clear blue sky." },
    { slug: "campfire", film: "LjLJCSKy_eI", t: 512, layout: "pair",
      alt: "A campfire burning in the dark, sparks and branches lit orange." },
    { slug: "spring-window", film: "Ppk-g0KiSME", t: 77, layout: "pair",
      alt: "Looking out of the van's rear window at spring trees, a blanket on the bed in the foreground." },
    { slug: "mountain-ridge", film: "LjLJCSKy_eI", t: 227, layout: "wide",
      alt: "Weathered rock in the foreground of a dry valley, low worn mountains on the horizon, a bicycle lying in the grass." },
    { slug: "fishing-rod", film: "MDwFxk2AR1I", t: 437, layout: "inset", side: "left",
      alt: "A fishing rod arching over tall grass at the edge of the lake, a bright sky behind." },
    { slug: "winter-road", film: "g_LZWd7obWw", t: 107, layout: "full",
      alt: "A road curving between snowy verges and bare trees, open water to the right." },
    { slug: "oak-sheep", film: "LjLJCSKy_eI", t: 602, layout: "pair",
      alt: "A flock of sheep grazing under old oaks, a dark dog walking in front of them." },
    { slug: "wild-grass", film: "A8yBQmJVcFg", t: 182, layout: "pair",
      alt: "Tall spring grass and small purple flowers in front of a forest of thin trunks." },
    { slug: "reeds-water", film: "MDwFxk2AR1I", t: 392, layout: "wide",
      alt: "Reeds standing in clear lake water, ripples catching the light." },
  ],

  intro: { slug: "van-river", film: "JTU-soBqmpM", t: 182,
    alt: "Stanley, a turquoise 1993 Volkswagen T4 with a white high roof, parked on grass by bare spring trees under a grey sky." },

  disciplines: [
    { name: "Visual composition", slug: "field-forest", film: "A8yBQmJVcFg", t: 2,
      text: "Framing ordinary moments with intent: perspective, the natural geometry of a place, depth, and the relationship between what sits in front and what lies behind.",
      alt: "A wide field of young green crops, a line of forest beyond it, the van small at the far left edge." },
    { name: "Colour grading", slug: "lake-edge", film: "MDwFxk2AR1I", t: 272,
      text: "Building a coherent atmosphere through controlled colour, contrast, light and texture, so a film feels like one place and one morning.",
      alt: "The edge of the turquoise van and a tree trunk framing a foggy lake in muted green-grey." },
    { name: "Storytelling", slug: "workspace", film: "MDwFxk2AR1I", t: 377,
      text: "Finding the story inside an ordinary day without leaning on dialogue or explanation. Waking up, making coffee, working by the window: the order of things is the plot.",
      alt: "Inside the van: a laptop on the fold-out table, the lake visible through two windows." },
    { name: "Sound design", slug: "river", film: "JTU-soBqmpM", t: 167,
      text: "Recording and keeping the real acoustic character of each place. The river, the rain on the roof and the kettle are the soundtrack.",
      alt: "A shallow river running fast over stones between bare trees and dry grass." },
    { name: "Editing and pacing", slug: "editing", film: "J43SIMfjNrA", t: 692,
      text: "Letting scenes breathe. Finding a natural rhythm, and knowing when to cut and when to stay still a little longer.",
      alt: "Hands on a laptop inside the van, rain and fog filling the window behind." },
    { name: "Atmosphere", slug: "night-lights", film: "Ppk-g0KiSME", t: 212,
      text: "Composition, sound, colour and movement working together, so the result is felt as much as watched.",
      alt: "The van at night, a string of warm lights glowing along its side." },
  ],

  studio: {
    van: { slug: "van-spring", film: "Ppk-g0KiSME", t: 30,
      alt: "Stanley in a clearing among bare early-spring trees, pop-top raised." },
    details: [
      { slug: "van-oaks", film: "LjLJCSKy_eI", t: 617,
        alt: "The van from the side under oak trees, two bicycles leaning against a trunk." },
      { slug: "van-poptop", film: "A8yBQmJVcFg", t: 482,
        alt: "The van facing the camera at the edge of a spring wood, pop-top raised." },
    ],
  },

  kit: [
    { name: "Fujifilm X-M5", role: "Main camera, recording in F-Log." },
    { name: "Samsung Galaxy S25 Ultra", role: "Second camera, recording in Samsung Log." },
    { name: "Insta360", role: "Wide and point-of-view shots, on the road and on the water." },
    { name: "Zoom H1", role: "Field recorder for rain, water, wind and fire." },
    { name: "Blackmagic Camera", role: "Manual control of the phone camera: shutter, white balance, focus." },
    { name: "DaVinci Resolve Studio", role: "Editing, colour grading and sound, in one timeline." },
  ],

  // `focus` keeps the van in frame when a tall screen crops the photograph.
  closing: { slug: "dusk-headlights", film: "MDwFxk2AR1I", t: 617, focus: "18% 50%",
    alt: "Stanley at dusk on a lakeside track, headlights on, the last light behind the trees." },

  grades: [],
  sounds: [],
};
