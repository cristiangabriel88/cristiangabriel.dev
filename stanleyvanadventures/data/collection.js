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
    stanley-src/stills/<slug>.jpg. `film` and `t` (the source second) are
    optional notes for reference; the page no longer displays them.
    Frames fill a gallery grid in list order: a row of two, then a row of
    three, repeating. Order the list to set the rhythm.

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
        "A quiet collection of moments from our trips around Eastern Europe: slow mornings under spring oak trees, pour-over coffee brewed on the van’s gas stove, a breakfast wrap made at the fold-out table, and rainy evenings with warm lights glowing inside the van.",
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
    { slug: "windshield-rain", film: "J43SIMfjNrA", t: 377,
      alt: "Rain running down the windscreen, a forest blurred behind it and the rear-view mirror in silhouette." },
    { slug: "window-latch", film: "MDwFxk2AR1I", t: 182,
      alt: "The van's side window propped open, raindrops on the glass and green shapes behind." },
    { slug: "mug-window", film: "Ppk-g0KiSME", t: 182,
      alt: "An enamel mug with a tea bag on the sill of the van window, grey light outside." },
    { slug: "fog-reeds", film: "MDwFxk2AR1I", t: 227,
      alt: "A clump of reeds in still water, the far shore lost in fog, a tree trunk at the left edge." },
    { slug: "pourover", film: "A8yBQmJVcFg", t: 332,
      alt: "Water poured from a gooseneck kettle into a paper coffee filter hung on a mug." },
    { slug: "campfire", film: "LjLJCSKy_eI", t: 512,
      alt: "A campfire burning in the dark, sparks and branches lit orange." },
    { slug: "kindle-lights",
      alt: "Inside the van at dusk, warm string lights along the roof, an e-reader in the foreground and a pink sunset through bare trees." },
    { slug: "poptop-bed",
      alt: "Up in the raised pop-top bed, someone resting by the round windows, potted ferns on the sill and a spring forest outside." },
    { slug: "mountain-ridge", film: "LjLJCSKy_eI", t: 227,
      alt: "Weathered rock in the foreground of a dry valley, low worn mountains on the horizon, a bicycle lying in the grass." },
    { slug: "fishing-rod", film: "MDwFxk2AR1I", t: 437,
      alt: "A fishing rod arching over tall grass at the edge of the lake, a bright sky behind." },
    { slug: "winter-road", film: "g_LZWd7obWw", t: 107,
      alt: "A road curving between snowy verges and bare trees, open water to the right." },
    { slug: "oak-sheep", film: "LjLJCSKy_eI", t: 602,
      alt: "A flock of sheep grazing under old oaks, a dark dog walking in front of them." },
    { slug: "wild-grass", film: "A8yBQmJVcFg", t: 182,
      alt: "Tall spring grass and small purple flowers in front of a forest of thin trunks." },
    { slug: "reeds-water", film: "MDwFxk2AR1I", t: 392,
      alt: "Reeds standing in clear lake water, ripples catching the light." },
    { slug: "tyre-swing",
      alt: "A tyre swing hanging from a large oak, the van parked beyond a ring of boulders, green fields to the horizon." },
    { slug: "hillside-sun",
      alt: "Low sun shining through a line of trees on a grassy hillside, long shadows stretching across the slope." },
    { slug: "hillside-dusk",
      alt: "Twisted trees on a sloping meadow in evening light, a rocky hill in the distance." },
    { slug: "rock-path",
      alt: "A hooded figure walking along a rocky path, wide green fields and low hills beyond." },
    { slug: "sunset-rocks",
      alt: "A silhouetted figure looking through binoculars at the setting sun beside a jagged rock outcrop." },
    { slug: "paddleboard",
      alt: "The nose of a pale blue paddleboard on green water, wooded hills rising on both sides under a clear sky." },
    { slug: "forest-track",
      alt: "The van half hidden among tree trunks at the end of a leafy forest track in autumn light." },
    { slug: "oak-path",
      alt: "Two people walking along a curving dirt track between oak trees toward green fields and hills." },
    { slug: "snow-sun",
      alt: "The turquoise van on deep snow under a bright winter sun, bare branches in the foreground." },
    { slug: "beach-dusk",
      alt: "A sandy beach at dusk with tufts of grass, pink clouds over the sea and two small figures at the water's edge." },
  ],

  intro: { slug: "hills-window",
    alt: "Looking out of the van's open side door over golden hills and a blue sky, an enamel mug, a tin of beans and a jar of honey on the table." },

  disciplines: [
    { name: "Framing", slug: "oak-valley",
      text: "Before I hit record I look around for a minute: where the light comes from, what's in the foreground, a tree or a door I can shoot through.",
      alt: "A large old oak framing a green valley, low hills and clouds beyond its branches." },
    { name: "Colour grading", slug: "lake-edge", film: "MDwFxk2AR1I", t: 272,
      text: "I shoot in log, so the footage comes out flat and grey. In the edit I bring the colour back to how the place actually looked that day.",
      alt: "The edge of the turquoise van and a tree trunk framing a foggy lake in muted green-grey." },
    { name: "Storytelling", slug: "fog-door",
      text: "There's no big plot. Wake up, make coffee, get some work done, go fishing. I put it together so it plays like a real day.",
      alt: "Seen from inside the van's open door, a hooded figure looking out over a lake lost in fog." },
    { name: "Sound", slug: "river", film: "JTU-soBqmpM", t: 167,
      text: "I carry a small recorder everywhere for the rain on the roof, the river, the fire. Honestly, sound does half the work.",
      alt: "A shallow river running fast over stones between bare trees and dry grass." },
    { name: "Editing", slug: "laptop-rain",
      text: "I try not to cut too fast. Some shots need a few extra seconds, and figuring out which ones is most of the work.",
      alt: "Hands on a laptop at the van's table, raindrops on the windows and a grey lake outside." },
    { name: "Putting it together", slug: "night-lights", film: "Ppk-g0KiSME", t: 212,
      text: "Last, I watch the whole video back, cut whatever drags, even out the sound, then pick a title and a thumbnail.",
      alt: "The van at night, a string of warm lights glowing along its side." },
  ],

  studio: {
    van: { slug: "van-trees",
      alt: "Stanley parked on sunlit grass between old trees in fresh spring leaf." },
    details: [
      { slug: "van-interior",
        alt: "Inside the van through the open sliding door: wooden cabinets, the fridge, the bench seat and the swivelled front seats, trees outside the windows." },
      { slug: "night-forest-glow",
        alt: "The van at night in a dark forest, pop-top raised and the open side door glowing with warm light from inside." },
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
