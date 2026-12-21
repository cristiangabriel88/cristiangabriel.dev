/* hinata (fictional café, concept site): RO / EN copy.
   Menu prices are placeholders: edit them in index.html. */
(function () {
  var dict = {
    ro: {
      'nav.story': 'Poveste', 'nav.menu': 'Meniu', 'nav.space': 'Spațiul', 'nav.reviews': 'Recenzii', 'nav.visit': 'Vizită',
      'alt.hero': 'Latte art pe o masă de lemn, lângă un laptop', 'alt.story': 'Cafea turnată la bar',
      'alt.espresso': 'Espresso curgând din espressor', 'alt.filter': 'Cafea la Chemex, pe bar', 'alt.cold': 'Cold brew cu gheață, într-un borcan', 'alt.food': 'Ruladă cu matcha, lângă bar',
      'hero.eyebrow': 'Specialty coffee · Floreasca, București',
      'hero.lead': 'Coffee &amp; more. Un coffee-bar mic și liniștit pe o stradă cu tei din Floreasca.',
      'hero.cta1': 'Vezi meniul', 'hero.cta2': 'Cum ajungi', 'hero.scroll': 'Scroll',
      'story.eyebrow': 'Povestea',
      'story.title': 'Căutau soare de dimineață.',
      'story.text': 'Ana și Radu au descoperit cafeaua de specialitate într-o călătorie prin Kyoto. Când și-au ales locul, au căutat doar două lucruri: soare de dimineață și o stradă liniștită. Așa a apărut hinata (în japoneză, „locul însorit”), un coffee-bar mic, cu lemn deschis și multă lumină, pe Strada Fagilor.',
      'facts.rating': 'nota oaspeților', 'facts.reviews': 'recenzii', 'facts.open': 'deschidem în zilele lucrătoare', 'facts.days': 'zile pe săptămână',
      'menu.eyebrow': 'Meniu', 'menu.title': 'Ce e în ceașcă.',
      'menu.lead': 'De la espresso la filtru, cu single origin din Etiopia și blend-ul Columbia. Plus ceva dulce lângă.',
      'menu.note': 'Prețuri orientative, în lei · meniul complet la bar',
      'menu.c1': 'Espresso bar', 'menu.c2': 'Filtru &amp; origini', 'menu.c3': 'Reci', 'menu.c4': 'Ceva cald &amp; ceva dulce',
      'menu.sig': 'preferatul oaspeților', 'menu.col': 'Blend Columbia', 'menu.frappe': 'Frappé caramel', 'menu.batch': 'Batch brew', 'menu.eth': 'Etiopia, single origin',
      'menu.choc': 'Ciocolată caldă', 'menu.tea': 'Ceai', 'menu.lemon': 'Limonadă', 'menu.cake': 'Prăjitura zilei', 'menu.brunch': 'Mic dejun / brunch',
      'space.eyebrow': 'Spațiul', 'space.title': 'Un mic colț de rai, în spate.',
      'space.quote': '„Cafea de top și o grădină liniștită, ascunsă în spate”',
      'space.hint': 'Trage sau glisează →',
      'space.f1': 'Grădina', 'space.f2': 'Copacul din spate', 'space.f3': 'Seara, sub luminițe', 'space.f4': 'Colțul cu plante', 'space.f5': 'Verde peste tot', 'space.f6': 'Spre terasă',
      'gallery.eyebrow': 'Galerie', 'gallery.title': 'O zi obișnuită la hinata.',
      'gallery.credit': 'Fotografii: StockSnap, rawpixel și Wikimedia Commons (CC0 / domeniu public).',
      'reviews.eyebrow': 'Recenzii', 'reviews.sub': 'din peste {reviews} de recenzii', 'reviews.cta': 'Treci pe la noi',
      'amen.title': 'Bine de știut',
      'amen.garden': 'Grădină în spate', 'amen.dogs': 'Câinii sunt bineveniți', 'amen.laptop': 'Bun pentru lucru pe laptop',
      'amen.access': 'Intrare accesibilă', 'amen.card': 'Card &amp; NFC', 'amen.take': 'La pachet', 'amen.brunch': 'Mic dejun &amp; brunch',
      'visit.eyebrow': 'Vizită', 'visit.title': 'Treci pe la noi.',
      'visit.near': 'Pe o stradă liniștită, cu tei · la câțiva pași de metrou',
      'visit.hours': 'Program', 'visit.dir': 'Indicații de drum',
      'd.0': 'Duminică', 'd.1': 'Luni', 'd.2': 'Marți', 'd.3': 'Miercuri', 'd.4': 'Joi', 'd.5': 'Vineri', 'd.6': 'Sâmbătă',
      'foot.top': 'Sus ↑',
      'status.open': 'Deschis acum · până la {t}',
      'status.closed': 'Închis · deschidem la {t}',
      'status.closedTomorrow': 'Închis · mâine de la {t}',
      'today': 'azi',
      'marquee.a': ['Specialty coffee', 'Flat white', 'Coffee &amp; more', 'Grădină în spate', 'Etiopia single origin', 'Câinii sunt bineveniți', 'Strada Fagilor 12'],
      'marquee.b': ['Floreasca, București', 'L–V 07:30–18:00', 'S–D 08:00–18:00', 'ひなた', '{rating} ★ de la oaspeți']
    },
    en: {
      'nav.story': 'Story', 'nav.menu': 'Menu', 'nav.space': 'The space', 'nav.reviews': 'Reviews', 'nav.visit': 'Visit',
      'alt.hero': 'Latte art on a wooden table next to a laptop', 'alt.story': 'Coffee being poured at the bar',
      'alt.espresso': 'Espresso pouring from the machine', 'alt.filter': 'Chemex filter coffee on the bar', 'alt.cold': 'Cold brew over ice in a jar', 'alt.food': 'Matcha roll cake by the bar',
      'hero.eyebrow': 'Specialty coffee · Floreasca, Bucharest',
      'hero.lead': 'Coffee &amp; more. A small, quiet coffee bar on a linden-lined street in Floreasca.',
      'hero.cta1': 'See the menu', 'hero.cta2': 'Find us', 'hero.scroll': 'Scroll',
      'story.eyebrow': 'The story',
      'story.title': 'They were looking for morning sun.',
      'story.text': 'Ana and Radu fell for specialty coffee on a trip through Kyoto. When choosing a spot, they wanted just two things: morning sun and a quiet street. That is how hinata came to be (Japanese for “the sunny spot”), a small coffee bar of pale wood and plenty of light, on Strada Fagilor.',
      'facts.rating': 'guest rating', 'facts.reviews': 'reviews', 'facts.open': 'we open on weekdays', 'facts.days': 'days a week',
      'menu.eyebrow': 'Menu', 'menu.title': 'What’s in the cup.',
      'menu.lead': 'From espresso to filter, with an Ethiopian single origin and the Colombia blend. Plus something sweet on the side.',
      'menu.note': 'Indicative prices, in lei · full menu at the bar',
      'menu.c1': 'Espresso bar', 'menu.c2': 'Filter &amp; origins', 'menu.c3': 'Cold', 'menu.c4': 'Something warm &amp; sweet',
      'menu.sig': 'guest favourite', 'menu.col': 'Colombia blend', 'menu.frappe': 'Caramel frappé', 'menu.batch': 'Batch brew', 'menu.eth': 'Ethiopia, single origin',
      'menu.choc': 'Hot chocolate', 'menu.tea': 'Tea', 'menu.lemon': 'Lemonade', 'menu.cake': 'Cake of the day', 'menu.brunch': 'Breakfast / brunch',
      'space.eyebrow': 'The space', 'space.title': 'A little corner of heaven, out back.',
      'space.quote': '“Top coffee and a quiet garden hidden out back”',
      'space.hint': 'Drag or swipe →',
      'space.f1': 'The garden', 'space.f2': 'The tree out back', 'space.f3': 'Evenings, under the lights', 'space.f4': 'The plant corner', 'space.f5': 'Green everywhere', 'space.f6': 'Out to the terrace',
      'gallery.eyebrow': 'Gallery', 'gallery.title': 'An ordinary day at hinata.',
      'gallery.credit': 'Photos: StockSnap, rawpixel and Wikimedia Commons (CC0 / public domain).',
      'reviews.eyebrow': 'Reviews', 'reviews.sub': 'from {reviews}+ reviews', 'reviews.cta': 'Come say hi',
      'amen.title': 'Good to know',
      'amen.garden': 'Garden out back', 'amen.dogs': 'Dogs welcome', 'amen.laptop': 'Laptop friendly',
      'amen.access': 'Accessible entrance', 'amen.card': 'Card &amp; NFC', 'amen.take': 'Takeaway', 'amen.brunch': 'Breakfast &amp; brunch',
      'visit.eyebrow': 'Visit', 'visit.title': 'Come say hi.',
      'visit.near': 'On a quiet, linden-lined street · a short walk from the metro',
      'visit.hours': 'Opening hours', 'visit.dir': 'Get directions',
      'd.0': 'Sunday', 'd.1': 'Monday', 'd.2': 'Tuesday', 'd.3': 'Wednesday', 'd.4': 'Thursday', 'd.5': 'Friday', 'd.6': 'Saturday',
      'foot.top': 'Top ↑',
      'status.open': 'Open now · until {t}',
      'status.closed': 'Closed · opens at {t}',
      'status.closedTomorrow': 'Closed · tomorrow from {t}',
      'today': 'today',
      'marquee.a': ['Specialty coffee', 'Flat white', 'Coffee &amp; more', 'Garden out back', 'Ethiopia single origin', 'Dogs welcome', 'Strada Fagilor 12'],
      'marquee.b': ['Floreasca, Bucharest', 'Mon–Fri 07:30–18:00', 'Sat–Sun 08:00–18:00', 'ひなた', '{rating} ★ from guests']
    }
  };

  var lang = 'ro';
  try { var saved = localStorage.getItem('hinata-lang'); if (saved && dict[saved]) lang = saved; } catch (e) {}

  var listeners = [];
  /* live Google numbers, substituted into {rating} / {reviews} (see main.js) */
  var vars = { rating: 4.8, reviews: 210 };
  function fill(s) {
    if (typeof s !== 'string') return s;
    return s.replace('{rating}', vars.rating.toFixed(1).replace('.', lang === 'ro' ? ',' : '.'))
            .replace('{reviews}', vars.reviews);
  }
  function t(key) {
    var v = (dict[lang] && dict[lang][key] !== undefined) ? dict[lang][key] : dict.ro[key];
    return Array.isArray(v) ? v.map(fill) : fill(v);
  }

  function apply() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var v = t(el.getAttribute('data-i18n'));
      if (typeof v === 'string') el.innerHTML = v;
    });
    document.querySelectorAll('[data-i18n-alt]').forEach(function (el) {
      el.alt = t(el.getAttribute('data-i18n-alt'));
    });
    document.querySelectorAll('[data-lang]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === lang));
    });
  }

  function set(next) {
    if (!dict[next] || next === lang) return;
    lang = next;
    try { localStorage.setItem('hinata-lang', lang); } catch (e) {}
    listeners.forEach(function (fn) { fn(lang, 'before'); });
    apply();
    listeners.forEach(function (fn) { fn(lang, 'after'); });
  }

  window.HinataI18n = {
    t: t, set: set, apply: apply, vars: vars,
    get lang() { return lang; },
    on: function (fn) { listeners.push(fn); }
  };

  apply();
})();
