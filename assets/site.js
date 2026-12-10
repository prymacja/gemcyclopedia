(() => {
  const root = document.body.dataset.siteBase || ".";
  const currentPage = document.body.dataset.currentPage || "home";
  const data = window.GEMCYCLOPEDIA_DATA || { pages: [], links: {}, ui: {} };
  const locale = document.documentElement.dataset.locale || data.locale || "en";
  const words = { ...(data.ui?.en || {}), ...(data.ui?.[locale] || {}) };
  // Replace the stale generated Other Sources entry until the full content index is rebuilt.
  const otherSources = (data.pages || []).find((page) => page.id === "Texts/Other Sources");
  if (otherSources) Object.assign(otherSources, {"description":"Historical passages without a dedicated source article.","plDescription":"Historyczne fragmenty bez osobnego artykułu źródłowego.","laDescription":"Loci antiqui de lapidibus et pigmentis.","laTitle":"Fontes ceteri — loci Latini","searchText":"Bestiary material Diamond Source Augustine of Hippo City of God XXI.4; translation — https://katholikon.org/augustine/city-of-god/b21c4 The diamond is a stone possessed by many among ourselves, especially by jewellers and lapidaries, and the stone is so hard that it can be wrought neither by iron nor fire, nor, they say, by anything at all except goat's blood. But do you suppose it is as much admired by those who own it and are familiar with its properties as by those to whom it is shown for the first time? Persons who have not seen it perhaps do not believe what is said of it, or if they do, they wonder as at a thing beyond their experience; and if they happen to see it, still they marvel because they are unused to it, but gradually familiar experience of it dulls their admiration. [...] Let me further say what I have read about this magnet . When the diamond is placed near the magnet , the magnet does not draw iron; if it has already drawn iron, it drops it as soon as the diamond approaches. These stones come from India . Guillaume le Clerc — Diamond Guillaume le Clerc [ca. 1210 CE] ( Bestiaire , Chapter 39): Far away up in the East / There is a high mountain stretching far, / Where one finds a hard stone / When one looks for it on a dark night. / It does not shine at all by day / For then it loses its brightness. / The brilliance of the sun in truth / Robs it of its own strong light. / It is the diamond of which I tell you, / There is no stone in the world so hard. / No other stone can break it / Nor iron nor fire destroy it. / But they who wish to split it / Are used to break it with an iron hammer / When it has been steeped in he-goat’s blood. / In this way is it fractured. / But it is needful that the blood / Be quite fresh and not be cold. / With the pieces may one cut / Gems and iron and steel. / And moreover I teach you of the diamond / That the stone is not big at all. / Its colour is like to iron / And its lustre to crystal . / Some say of the diamond / That it is potent against poison, / And that it drives away vain fears, / So that the wiles of enchanters / Cannot enchant him / Who is wont to carry this stone. Fire Stones Source Physiologus Physiologus [ca. 4th century CE]: Piroboli rocks exist only in the East; they are fire-bearing stones, male and female. As long as they are separate from one another, they do not burn, but, if the male approaches the female, fire breaks forth and consumes all. Aberdeen Bestiary Aberdeen Bestiary [circa 1200 CE] (folio 94r): On a certain mountain in the east, there are fire-bearing stones which are called in Greek terrobolem ; they are male and female. When they are far from each other, the fire within them does not ignite. But when by chance the female draws near to the male, the fire is at once kindled, with the result that everything around the mountain burns. Guillaume le Clerc — Fire Stones Guillaume le Clerc [ca. 1210 CE] ( Bestiaire , Chapter 3): In the East there far above / Are two stones on a high mountain / Which have a very strange nature, / For they bear fire and heat, / They are as male and female. / Did you ever hear a story / More wonderful or more true, / For the books make us believe it? / When these stones are far apart, / Fire does not issue for any purpose / But when by chance it happens, / That the one comes near the other, / They kindle and fire comes out / Which burns up both the stones, / And so greatly the fire waxes and grows / That it kindles all the mountain / And whatever there is on each side / Of the mountain kindles and burns. Indian Stone Source Physiologus Physiologus [ca. 4th century CE]: There is a stone called sindicus which has the following nature: if a man is dropsical, the doctors seek out this stone, and when they find it, they tie it to the dropsical man for three hours, whereupon the foulness leaves him and is absorbed into the stone itself. When they have untied the stone from the man, they weigh them both and the moderate-sized stone outweighs the man in the scales. If it is exposed to the sun for three hours, however, the stone pours forth the most foul water, which it received from the dropsical man, and becomes clean again just as it was before. Magnet / Lodestone Source Aberdeen Bestiary Aberdeen Bestiary [13th century CE] (folio 102v): Lodestone is found in the land of the cave-dwellers and in India . It has a metallic color and attracts iron. Its virtue is that if a man wants to know if his wife is chaste or not, he should place the stone under her head when she is asleep; if she is chaste, she will embrace him warmly; otherwise, she will fall from the bed as if struck by a hand; this happens because of the odor of the stone. If a thief should enter a house to rob it, and should place in different parts of the house a live coal and on top of it powdered lodestone , so that it gives off smoke to the four corners of the house, it will seem to those who are in the house that the house is collapsing; as a result, they will flee and the thief can rob the place. Lodestone produces harmony between man and woman; it bestows grace, eloquence, skill in argument. If it is given in the form of a drink, it purges dropsy. Its powder, put on a fire, quenches it. Lyngurium / Lynx-stone Source Ovid Metamorphoses XV.414–415; translation from Latin — Latin text As they say, whatever the lynx’s bladder discharges is turned to stone and hardens on contact with air. Ancient descriptions of Armenian stone pigments These ancient passages concern Armenian mineral pigments and provide a possible colour and naming parallel to the later Vernix entry. They do not identify Vernix as Armenium or Theophrastus’s lapis Armenus . Theophrastus, On Stones §§39–40, 51, 55 (Hill §§LXX–LXXI, XC, XCVIII, C): Greek kyanos English translation (John Hill) · Greek text, Wimmer edition · Latin translation by Wimmer (1866) Theophrastus wrote in Greek and uses kyanos . John Hill renders the term in these passages as “Lapis Armenus ”; that is Hill’s interpretation, not Theophrastus’s original wording. The Latin excerpts are Wimmer’s 1866 translation, not an original Latin text. Hill, §LXX: “The native Blue, or Lapis Armenus , which has in it Chrysocolla .” Hill, §LXXI: “others of a sandy [nature], as Chrysocolla and the Lapis Armenus .” Hill, §XC: “but this last is scarce, and found only in small Quantities.” Wimmer §55, translated from Latin: “Thus cyanus too is both native and artificial, as in Egypt .” Hill §XCVIII likewise describes an artificial Egyptian kind. Wimmer §51’s Latin phrase hic autem paucissimus et minutatim can be rendered cautiously as “very scarce and in small pieces or amounts”; the wording does not make the more specific claim found in Hill §XC, that the last kind is “scarce, and found only in small Quantities.” Hill §C describes pigment grades from very pale to extremely deep. These passages concern a mineral pigment tradition and do not identify Vernix .","plSearchText":"Materiał z bestiariusza Diament Źródło Augustyn z Hippony Miasto Boga XXI.4; tłumaczenie — https://katholikon.org/augustine/city-of-god/b21c4 Diament to kamień znany wielu ludziom, zwłaszcza jubilerom i szlifierzom. Jest tak twardy, że nie można go obrabiać żelazem ani ogniem; powiadają, że ustępuje jedynie krwi kozła. Czy jednak podziwiają go równie mocno ci, którzy go posiadają i znają jego właściwości, jak ci, którym pokazuje się go po raz pierwszy? Kto nigdy go nie widział, może nie wierzyć opowieściom o nim albo — jeśli wierzy — dziwić się im jako rzeczom wykraczającym poza własne doświadczenie. Gdy w końcu zobaczy kamień, nadal się dziwi, bo nie jest do niego przyzwyczajony; z czasem jednak oswojenie osłabia zachwyt. […] Dodam jeszcze, co czytałem o magnesie: gdy położy się obok niego diament , magnes przestaje przyciągać żelazo; jeśli już je przyciągnął, upuszcza je, gdy tylko diament się zbliży. Kamienie te pochodzą z Indii. Guillaume le Clerc — Diament Guillaume le Clerc [ok. 1210 n.e.] (Bestiaire, rozdział 39): Daleko na Wschodzie / wznosi się wysoka góra, / na której można znaleźć twardy kamień, / jeśli szukać go w ciemną noc. / Za dnia wcale nie błyszczy, / bo traci wtedy swój blask; / promienie słońca odbierają mu / jego własne, silne światło. / To diament , o którym opowiadam: / nie ma na świecie twardszego kamienia. / Żaden inny kamień go nie rozłupie, / nie zniszczy go też żelazo ani ogień. / Kto chce go rozkruszyć, / rozbija go żelaznym młotem, / gdy kamień nasiąknie krwią kozła. / W ten sposób pęka. / Krew musi być jednak całkiem świeża, / nie może ostygnąć. / Odłamkami można nacinać / klejnoty, żelazo i stal. / Powiem ci też o diamencie, / że wcale nie jest duży: / barwą przypomina żelazo, / blaskiem zaś kryształ . / Niektórzy mówią, że diament / chroni przed trucizną / i odpędza bezpodstawne lęki, / tak że czary zaklinaczy / nie mogą omamić tego, / kto zwykł nosić ten kamień. Kamienie ogniste Źródło Physiologus Physiologus [ok. IV wiek n. e.]: Piroboli występują tylko na Wschodzie; są to kamienie ogniste , występujące w odmianie męskiej i żeńskiej. Dopóki są od siebie oddzielone, nie palą się, ale gdy kamień męski zbliży się do żeńskiego, wybucha ogień i wszystko trawi. Bestiarium z Aberdeen Bestiariusz z Aberdeen [ok. 1200 n. e.] (folio 94r): Na pewnej górze na Wschodzie znajdują się kamienie niosące ogień, po grecku nazywane terrobolem . Występują w parze: jeden jest rodzaju męskiego, drugi żeńskiego. Dopóki leżą daleko od siebie, ukryty w nich ogień nie wybucha. Gdy jednak kamień żeński przypadkiem zbliży się do męskiego, płomień natychmiast się wznieca i trawi wszystko wokół góry. Guillaume le Clerc — Kamienie ogniste Guillaume le Clerc [ok. 1210 n. e.] (Bestiaire, rozdział 3): Na Wschodzie, wysoko na górze, leżą dwa kamienie o dziwnej naturze. Niosą w sobie ogień i żar — jak męska i żeńska odmiana w parze. Czy słyszałeś opowieść cudowniejszą, a jednak — jak głoszą księgi — prawdziwą? Gdy kamienie są od siebie daleko, ogień z nich nie bucha. Lecz gdy jeden przypadkiem zbliży się do drugiego, zapalają się i wybucha płomień, który trawi oba kamienie. Ogień rośnie, wzmaga się i ogarnia całą górę, a potem wszystko, co leży po obu jej stronach, zajmuje się płomieniem i płonie. Kamień indyjski Źródło Physiologus Physiologus [ok. IV wiek n.e.]: Istnieje kamień zwany sindikus . Jeśli ktoś cierpi na puchlinę wodną, lekarze szukają tego kamienia. Gdy go znajdą, przywiązują go choremu na trzy godziny; wówczas nieczystości opuszczają chorego i zostają wchłonięte przez kamień. Po odwiązaniu kamienia ważą go razem z chorym; kamień średniej wielkości okazuje się cięższy od człowieka. Jeśli jednak wystawi się go na słońce na trzy godziny, kamień wydziela najbrudniejszą wodę, którą przejął od chorego, i znów staje się czysty jak wcześniej. Magnes / kamień magnetyczny Źródło Bestiarium z Aberdeen Bestiariusz z Aberdeen [XIII wiek n.e.] (folio 102v): Magnes występuje w krainie troglodytów oraz w Indiach. Ma metaliczną barwę i przyciąga żelazo. Według bestiariusza jego moc ujawnia się tak: mężczyzna, który chce sprawdzić, czy jego żona dochowuje mu wierności, powinien położyć kamień pod jej głową, gdy śpi. Jeśli jest wierna, obejmie go czule; w przeciwnym razie spadnie z łóżka, jakby ktoś ją z niego zepchnął — ma się tak dziać z powodu zapachu kamienia. Jeśli złodziej wejdzie do domu, by go obrabować, może rozmieścić w różnych miejscach żarzące się węgle i nasypać na nie sproszkowanego magnesu. Dym rozejdzie się po całym domu, a jego mieszkańcom wyda się, że budynek się wali; uciekną wtedy, pozwalając złodziejowi rabować. Magnes ma godzić mężczyznę z kobietą, obdarzać wdziękiem, elokwencją i talentem do dysputy. Podany w napoju ma leczyć puchlinę wodną. Jego proszek wrzucony w ogień ma go gasić. Lyngurium / kamień rysi Źródło Owidiusz Metamorfozy XV.414–415; przekład z łaciny — tekst łaciński Jak mówią, mocz wydalony przez rysia zamienia się w kamień i twardnieje po zetknięciu z powietrzem. Starożytne opisy ormiańskich pigmentów mineralnych Poniższe fragmenty dotyczą ormiańskich pigmentów mineralnych i stanowią możliwe porównanie barwy oraz nazwy z późniejszym hasłem Vernix . Nie utożsamiają Vernix z Armenium ani z lapis Armenus Teofrasta. Teofrast, O kamieniach §§39–40, 51, 55 (Hill §§LXX–LXXI, XC, XCVIII, C): greckie kyanos Przekład angielski (John Hill) · Tekst grecki, wydanie Wimmera · Przekład łaciński Wimmera (1866) Teofrast pisał po grecku i używa terminu kyanos . John Hill oddaje go w tych fragmentach jako „Lapis Armenus ”; jest to interpretacja Hilla, a nie oryginalne sformułowanie Teofrasta. Fragmenty łacińskie pochodzą z przekładu Wimmera z 1866 r., a nie z oryginalnego tekstu łacińskiego. Hill, §LXX: „Rodzimy błękit, czyli Lapis Armenus , który zawiera chryzokollę”. Hill, §LXXI: „inne [substancje] o charakterze piaszczystym, jak chryzokolla i Lapis Armenus ”. Hill, §XC: „ten ostatni jest rzadki i występuje tylko w małych ilościach”. Wimmer, §55, przekład z łaciny: „Kyanos jest więc zarówno rodzimy, jak i sztuczny, jak w Egipcie”. Hill w §XCVIII również opisuje sztuczny rodzaj egipski. Łacińskie sformułowanie Wimmera w §51, hic autem paucissimus et minutatim , można ostrożnie oddać jako „bardzo rzadki i w małych kawałkach lub ilościach”; nie zawiera ono dokładniejszego stwierdzenia z §XC u Hilla, że ostatni rodzaj jest „rzadki i występuje tylko w małych ilościach”. Hill w §C opisuje stopnie pigmentu od bardzo bladego do skrajnie głębokiego. Fragmenty dotyczą tradycji mineralnego pigmentu i nie identyfikują Vernix .","laSearchText":"Fontes ceteri — loci Latini C. Plinius Secundus, Naturalis historia XXXVI.27 et XXXVII.28–73: lapides Textus Latinus libri XXXVI–XXXVII · Versio Anglica Ioannis Bostock et H. T. Riley . Nomina antiqua non necessario species mineralogicas hodiernas designant. 36.27: Sarcophagus In Asso Troadis sarcophagus lapis fissili vena scinditur. Corpora defunctorum condita in eo absumi constat intra XL diem exceptis dentibus. 37.28: Sandastros Cognata est et sandastros , proxima natura eius, quam aliqui Garamanticam vocant. Nascitur in Indis loco eiusdem nominis; gignitur et in Arabia ad meridiem versa. Veluti in tralucido ignis optentus stellantibus fulget intus aureis guttis, semper in corpore, numquam in cute. 37.30: Carchedonia Archelaus et in Aegypto circa Thebas nasci tradit fragiles, venosas, morienti carboni similes. 37.55–56: Brontea , Catochitis, Choaspitis , Chrysopis Brontea , capiti testudinum, e tonitribus cadit, ut putant, restinguitque fulmine icta, si credimus. [...] Catochitis Corsicae lapis est, ceteris maior et magis mirabilis, si vera traduntur, inpositam manum veluti cummi retinens. [...] Choaspitis a flumine dicta est, ex viridi fulgoris aurei. Chrysopis aurum videtur esse. 37.59: Galaxia Galaxian aliqui galactiten vocant, similem proxime dictis, sed intercurrentibus sanguineis aut candidis venis. 37.61–66: Ion et alii lapides [...] Indicae gentium suarum habent nomen, subrufo colore, sed in attritu purpureo sudore manant. [...] alia eodem nomine candida, pulvereo aspectu. — Ion apud Indos violacea est; rarum ut saturo colore luceat. [...] Lepidotis squamas piscium variis coloribus imitatur. [...] Limoniatis eadem videtur quae smaragdos. [...] Leucochrysos fit e chrysolitho interalbicante. [...] Meconitis papavera exprimit. Mithrax e Persis venit et Rubri maris montibus, multicolor ac contra solem varie refulgens. [...] Mesoleucos fit mediam gemmam candido distinguente limbo, mesomelas nigra vena quemlibet colorem secante per medium. [...] Nasamonitis sanguinea est nigris venis. [...] Oica barbari nominis e nigro et fulvo viridique et candido placet. [...] Panchrus fere ex omnibus coloribus constat. [...] Phoenicitis ex balani similitudine appellatur. [...] Paeanitides, quas quidam gaeanidas vocant, praegnantes fieri et parere dicuntur mederique parturientibus. [...] species aquae glaciatae. 37.68–70: Trichrus , Veneris crines, Veientana , Zoraniscaea Trichrus ex Africa venit, nigra, sed tres sucos reddit, ab radice nigrum, medio sanguineum, summo ochrum. [...] Veneris crines nigerrimi nitoris continent in se speciem rufi crinis. Veientana Italica gemma est, Veis reperta, nigram materiam distinguente limite albo. [...] Zoraniscaeos in Indo flumine Magorum gemma narratur, neque aliud amplius de ea. 37.72–73: lapides animalibus et rebus similes Ab animalibus cognominantur: [...] scorpitis scorpionis aut colore aut effigie, [...] et a gruis collo geranitis, [...] myrmecitis innatam formicae repentis effigiem habet, scarabaeorum cantharias. lycophthalmos quattuor colorum est, rutila, sanguinea; media nigrum candido cingit, ut luporum oculi. taos pavoni est similis. [...] in ammochryso velut auro harenis mixto. [...] in phlogitide intus flamma videtur ardere, quae non exeat. [...] melichrum melleus, cuius plura genera. [...] rhoditis rosae est. [...] Testimonia antiqua de pigmentis Armeniis Haec testimonia de pigmentis mineralibus Armeniis agunt atque colorem et nomen cum Vernice posteriore fortasse comparare sinunt. Vernicem cum Armenio aut lapide Armenio Theophrasti non identificant. C. Plinius Secundus, Naturalis historia XXXV.28: Armenium Textus Latinus · Versio Anglica Armenia mittit quod eius nomine appellatur. Lapis est, hic quoque chrysocollae modo infectus, optimumque est quod maxime vicinum et communicato colore cum caeruleo. Distat a caeruleo candore modico, qui teneriorem hunc efficit colorem. Theophrastus, De lapidibus §§39–40, 51, 55: Graece kyanos Versio Latina a Friderico Wimmer edita (1866) · Textus Graecus, editio Wimmeriana · Versio Anglica Ioannis Hill . Theophrastus Graece scripsit; verba Latina infra sunt ex versione Wimmeriana, non textus originalis. §39: Et cyanus occurrit nativus chrysocollam intus continens. §40: Aliae velut ex arena, ut chrysocolla et cyanus. §51: Omnia haec reperiuntur in argentariis aurariisque metallis, quaedam et in aerariis, ut arsenicum , sandaraca, chrysocolla , minium, ochra, cyanus, hic autem paucissimus et minutatim. §55: Ita cyanus quoque tum nativus tum factitius, ut in Aegypto."});
  const sourceEntries = data.pages || [];
  const collectionCounts = sourceEntries.reduce((counts, page) => {
    if (Object.prototype.hasOwnProperty.call(counts, page.category)) counts[page.category] += 1;
    return counts;
  }, { gem: 0, power: 0, location: 0, source: 0 });
  document.querySelectorAll(".stats-row [data-collection-count]").forEach((node) => {
    const category = node.dataset.collectionCount;
    if (Object.prototype.hasOwnProperty.call(collectionCounts, category)) {
      node.textContent = collectionCounts[category];
    }
  });
  const entries = sourceEntries.map((page) => locale === "pl" ? ({
    ...page,
    title: page.plTitle || page.title,
    description: page.plDescription || page.description,
    searchText: page.plSearchText || page.searchText,
  }) : locale === "la" ? ({
    ...page,
    title: page.laTitle || page.title,
    description: page.laDescription || page.description,
    searchText: page.laSearchText || page.searchText,
  }) : page);
  const sourcePageById = new Map(sourceEntries.map((page) => [page.id, page]));
  const pageById = new Map(entries.map((page) => [page.id, page]));
  const siteBase = root.replace(/\/$/, "");
  const pageIdByHref = new Map(sourceEntries.map((page) => [page.href, page.id]));
  const pageUrl = (href, targetLocale = locale) => {
    let route = String(href || "");
    const pageId = pageIdByHref.get(route);
    const localizedRoute = pageId && data.pageLocales?.[pageId]?.[targetLocale];
    if (localizedRoute) route = localizedRoute;
    else if (targetLocale === "pl" && !route.startsWith("pl/")) route = "pl/" + route;
    else if (targetLocale !== "pl" && route.startsWith("pl/")) route = route.slice(3);
    const encoded = route.split("/").map((part) => encodeURIComponent(part)).join("/");
    return (siteBase + "/" + encoded).replace(/^\.\//, siteBase === "." ? "./" : "../");
  };
  const assetUrl = (href) => {
    const encoded = href.split("/").map((part) => encodeURIComponent(part)).join("/");
    return (siteBase + "/" + encoded).replace(/^\.\//, siteBase === "." ? "./" : "../");
  };

  document.querySelectorAll("[data-i18n]").forEach((node) => {
    const key = node.dataset.i18n;
    if (words[key]) node.textContent = words[key];
  });

  // Rebuild alphabetical indexes from the labels rendered in the active language.
  const alphaNav = document.querySelector(".letter-nav");
  const alphaSections = Array.from(document.querySelectorAll(".alpha-group"));
  if (alphaNav && alphaSections.length) {
    const collator = new Intl.Collator(locale, { sensitivity: "accent", numeric: true });
    const cards = alphaSections.flatMap((section) => Array.from(section.querySelectorAll(".index-card")));
    const groups = new Map();
    cards.forEach((card) => {
      const title = card.querySelector(".index-card-title")?.textContent.trim() || "#";
      const first = Array.from(title.normalize("NFC"))[0] || "#";
      const letter = first.toLocaleUpperCase(locale);
      if (!groups.has(letter)) groups.set(letter, []);
      groups.get(letter).push(card);
    });
    const letters = Array.from(groups.keys()).sort((a, b) => collator.compare(a, b));
    alphaNav.replaceChildren(...letters.map((letter) => {
      const link = document.createElement("a");
      link.href = `#letter-${letter.toLocaleLowerCase(locale)}`;
      link.textContent = letter;
      return link;
    }));
    const rebuilt = letters.map((letter) => {
      const section = document.createElement("section");
      section.className = "alpha-group";
      section.id = `letter-${letter.toLocaleLowerCase(locale)}`;
      const heading = document.createElement("h2");
      heading.textContent = letter;
      const grid = document.createElement("div");
      grid.className = "index-grid";
      groups.get(letter)
        .sort((a, b) => collator.compare(
          a.querySelector(".index-card-title")?.textContent.trim() || "",
          b.querySelector(".index-card-title")?.textContent.trim() || "",
        ))
        .forEach((card) => grid.append(card));
      section.append(heading, grid);
      return section;
    });
    const parent = alphaSections[0].parentElement;
    alphaSections.forEach((section) => section.remove());
    const intro = parent.querySelector(".index-intro");
    if (intro) intro.after(...rebuilt);
    else parent.append(...rebuilt);
  }

  const search = document.querySelector("#site-search");
  if (search && words.search) search.placeholder = words.search;
  const results = document.querySelector("#search-results");
  let activeResult = -1;
  const normalize = (value) => (value || "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase().replace(/\s+/g, " ").trim();
  const searchable = entries.map((page) => ({
    ...page,
    normalizedTitle: normalize(page.title),
    normalizedNames: [page.title, ...(page.searchNames || [])].map(normalize),
    normalizedText: normalize(page.searchText),
  }));
  const aliases = Object.fromEntries(Object.entries(data.aliases || {}).map(([name, pageId]) => [normalize(name), pageId]));

  const closeResults = () => {
    if (!results) return;
    results.classList.remove("open");
    results.innerHTML = "";
    activeResult = -1;
  };

  const runSearch = (query) => {
    if (!results || !query.trim()) {
      closeResults();
      return [];
    }
    const q = normalize(query.trim());
    const exactAlias = aliases[q];
    const found = searchable.map((page) => {
      const title = page.normalizedTitle;
      const full = page.normalizedText;
      let score = 0;
      let matchKind = "";
      if (page.normalizedNames.includes(q)) { score = 1000; matchKind = words.exactTitle || "Exact title"; }
      else if (page.id === exactAlias) { score = 900; matchKind = words.exactAlias || "Exact alternative name"; }
      else if (title.startsWith(q)) score = 70;
      else if (title.includes(q)) score = 45;
      else if (full.includes(q)) score = 20;
      return { page, score, matchKind };
    }).filter((row) => row.score > 0).sort((a, b) => b.score - a.score || a.page.title.localeCompare(b.page.title)).slice(0, 9);

    if (!found.length) {
      results.innerHTML = `<div class="search-empty">${escapeHtml(words.noResults || "No matching pages")}</div>`;
    } else {
      results.innerHTML = found.map(({ page, matchKind }, index) => {
        const excerpt = page.description ? `<p>${escapeHtml(page.description.slice(0, 145))}</p>` : "";
        const matchBadge = matchKind ? `<span class="match-badge">${escapeHtml(matchKind)}</span>` : "";
        return `<a class="search-result${matchKind ? " exact-match" : ""}" role="option" data-result="${index}" href="${pageUrl(page.href)}"><strong>${escapeHtml(page.title)}</strong>${matchBadge}<small>${escapeHtml(categoryName(page.category))}</small>${excerpt}</a>`;
      }).join("");
    }
    results.classList.add("open");
    activeResult = -1;
    return found;
  };

  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);
  const categoryName = (category) => (locale === "pl" ? ({ gem: "Klejnot", metal: "Metal", power: "Moc", location: "Miejsce", source: "Tekst źródłowy" }) : locale === "la" ? ({ gem: "Gemma", metal: "Metallum", power: "Vis", location: "Locus", source: "Textus fontis" }) : ({ gem: "Gem", metal: "Metal", power: "Power", location: "Location", source: "Source text" }))[category] || (locale === "pl" ? "Artykuł" : locale === "la" ? "Articulus" : "Article");

  if (search) {
    search.addEventListener("input", () => runSearch(search.value));
    search.addEventListener("keydown", (event) => {
      const rows = results?.querySelectorAll(".search-result") || [];
      if (event.key === "ArrowDown" && rows.length) {
        event.preventDefault();
        activeResult = Math.min(activeResult + 1, rows.length - 1);
        rows.forEach((row, index) => row.classList.toggle("active", index === activeResult));
      } else if (event.key === "ArrowUp" && rows.length) {
        event.preventDefault();
        activeResult = Math.max(activeResult - 1, 0);
        rows.forEach((row, index) => row.classList.toggle("active", index === activeResult));
      } else if (event.key === "Enter") {
        event.preventDefault();
        if (activeResult >= 0 && rows[activeResult]) window.location.href = rows[activeResult].href;
        else if (rows[0]) window.location.href = rows[0].href;
      } else if (event.key === "Escape") closeResults();
    });
    document.addEventListener("click", (event) => {
      if (!event.target.closest(".search-wrap")) closeResults();
    });
    document.addEventListener("keydown", (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        search.focus();
      }
      if (event.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) {
        event.preventDefault();
        search.focus();
      }
    });
  }

  const random = (category) => {
    let pool = entries;
    if (category) pool = entries.filter((page) => page.category === category);
    if (!pool.length) return;
    const index = Math.floor(Math.random() * pool.length);
    window.location.href = pageUrl(pool[index].href);
  };
  ["random-article"].forEach((id) => {
    document.getElementById(id)?.addEventListener("click", (event) => {
      event.preventDefault();
      random(null);
    });
  });
  ["random-gem"].forEach((id) => {
    document.getElementById(id)?.addEventListener("click", (event) => {
      event.preventDefault();
      random("gem");
    });
  });

  const featuredTitle = document.getElementById("featured-gem-title");
  const featuredDescription = document.getElementById("featured-gem-description");
  const featuredImage = document.getElementById("featured-gem-image");
  const featuredImageLink = document.getElementById("featured-gem-image-link");
  if (featuredTitle && featuredDescription) {
    const gems = entries.filter((page) => page.category === "gem" && page.featureImage);
    if (gems.length) {
      const gem = gems[Math.floor(Math.random() * gems.length)];
      featuredTitle.textContent = gem.title;
      featuredTitle.href = pageUrl(gem.href);
      featuredDescription.textContent = gem.description || "";
      if (featuredImageLink) featuredImageLink.href = pageUrl(gem.href);
      if (featuredImage && gem.featureImage) {
        featuredImage.src = assetUrl(gem.featureImage);
        featuredImage.alt = gem.title;
      } else if (featuredImage) {
        featuredImage.hidden = true;
      }
    }
  }

  const commonGrid = document.getElementById("common-gem-grid");
  const loadMoreGems = document.getElementById("load-more-gems");
  if (commonGrid && loadMoreGems) {
    const commonGems = entries
      .filter((page) => page.category === "gem")
      .sort((a, b) => (b.characterCount || 0) - (a.characterCount || 0) || (a.href < b.href ? -1 : a.href > b.href ? 1 : 0));
    const batchSize = 12;
    let shown = 0;
    const addNextBatch = () => {
      const batch = commonGems.slice(shown, shown + batchSize);
      const cards = batch.map((gem) => {
        const image = gem.featureImage
          ? '<img src="' + assetUrl(gem.featureImage) + '" alt="' + escapeHtml(gem.title) + '" loading="lazy">'
          : '<span class="common-gem-no-image">' + escapeHtml(words.imageUnavailable || "Image unavailable") + '</span>';
        const description = gem.description ? gem.description.slice(0, 165) : "";
        return '<a class="common-gem-card" href="' + pageUrl(gem.href) + '"><span class="common-gem-image">' + image + '</span><strong>' + escapeHtml(gem.title) + '</strong><span class="common-gem-snippet">' + escapeHtml(description) + '</span></a>';
      }).join("");
      commonGrid.insertAdjacentHTML("beforeend", cards);
      shown += batch.length;
      loadMoreGems.hidden = shown >= commonGems.length;
    };
    loadMoreGems.addEventListener("click", addNextBatch);
    addNextBatch();
  }

  const themeToggle = document.getElementById("theme-toggle");
  const setTheme = (theme) => {
    document.documentElement.dataset.theme = theme;
    const next = theme === "dark" ? "light" : "dark";
    if (themeToggle) {
      themeToggle.textContent = theme === "dark" ? "◐" : "◑";
      themeToggle.setAttribute("aria-label", theme === "dark" ? (words.switchToLight || "Switch to light mode") : (words.switchToDark || "Switch to dark mode"));
      themeToggle.title = theme === "dark" ? (words.switchToLight || "Switch to light mode") : (words.switchToDark || "Switch to dark mode");
    }
  };
  try {
    const savedTheme = localStorage.getItem("gemcyclopedia-theme");
    if (savedTheme === "light" || savedTheme === "dark") setTheme(savedTheme);
  } catch (_) { /* file:// storage may be restricted; keep the dark default */ }
  themeToggle?.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    setTheme(next);
    try { localStorage.setItem("gemcyclopedia-theme", next); } catch (_) { /* optional persistence */ }
  });

  const siteRouteUrl = (route) => {
    const encodedRoute = route.split("/").map((part) => encodeURIComponent(part)).join("/");
    const rootPath = root ? `${root.replace(/\/+$/, "")}/` : "./";
    const siteRoot = new URL(rootPath, window.location.href);
    return new URL(encodedRoute, siteRoot).href;
  };
  const navigationPages = { home: "home", gems: "__gems_browse__", powers: "__powers_browse__", locations: "__locations_browse__", sources: "__texts_browse__" };
  document.querySelectorAll(".primary-nav [data-i18n], .breadcrumbs [data-i18n='home'], .brand, .site-footer > a").forEach((node) => {
    const key = node.dataset.i18n || (node.matches(".brand, .site-footer > a") ? "home" : "");
    const pageKey = navigationPages[key];
    const route = pageKey && data.pageLocales?.[pageKey]?.[locale];
    if (route) node.href = siteRouteUrl(route);
  });

  const langSelect = document.getElementById("language-select");
  const localeMap = data.pageLocales?.[currentPage] || {};
  if (langSelect) {
    const localeLabels = { en: "English · EN", pl: "Polski · PL", la: "Latin · LA" };
    const availableLocales = ["en", "pl", "la"].filter((code) => typeof localeMap[code] === "string" && localeMap[code]);
    for (const option of [...langSelect.options]) {
      if (!availableLocales.includes(option.value)) option.remove();
    }
    for (const code of availableLocales) {
      if (!langSelect.querySelector(`option[value="${code}"]`)) {
        langSelect.append(new Option(localeLabels[code], code));
      }
    }
    if (availableLocales.includes(locale)) langSelect.value = locale;
    const control = langSelect.closest(".language-select");
    if (control) control.hidden = availableLocales.length < 2;
  }
  langSelect?.addEventListener("change", () => {
    const next = langSelect.value;
    if (next === locale) return;

    let target = localeMap[next];
    if (!target && currentPage === "home") target = `${next}/index.html`;
    if (!target) return;

    // Resolve routes from the site root so this works in repository subpaths,
    // nested article folders, and local file previews. Full navigation reloads
    // the page shell and all localized article content together.
    if (next === "pl" && !target.startsWith("pl/")) target = `pl/${target}`;
    if (next !== "pl" && target.startsWith("pl/")) target = target.slice(3);
    window.location.assign(`${siteRouteUrl(target)}${window.location.hash}`);
  });

  const articlePage = pageById.get(currentPage);
  const articleContent = document.querySelector(".article-content");
  // Keep variant images in compact right-hand infoboxes, parallel to their text.
  // Source captions remain directly below each image; trailing prose stays on the left.
  if (articlePage?.category === "gem" && articleContent) {
    articleContent.querySelectorAll(".article-text h3[id^='subtype-']").forEach((heading) => {
      const sectionNodes = [];
      let node = heading.nextElementSibling;
      while (node && !/^H[23]$/.test(node.tagName)) {
        const next = node.nextElementSibling;
        sectionNodes.push(node);
        node = next;
      }
      const figures = sectionNodes.filter((item) => item.matches("figure.embedded-image") && item.querySelector("img"));
      if (!figures.length) return;

      const imagePanel = document.createElement("aside");
      imagePanel.className = "article-infobox variant-infobox";
      const imageContent = document.createElement("div");
      imageContent.className = "infobox-image";
      imagePanel.append(imageContent);
      const textPanel = document.createElement("div");
      textPanel.className = "variant-copy";
      const layout = document.createElement("div");
      layout.className = "variant-section-layout";
      const imageCaptions = new Map();
      figures.forEach((figure) => {
        const paragraph = figure.nextElementSibling;
        if (!paragraph || paragraph.tagName !== "P") return;
        const firstContent = Array.from(paragraph.childNodes).find((child) => child.nodeType !== Node.TEXT_NODE || child.textContent.trim());
        if (!firstContent || firstContent.nodeType !== Node.ELEMENT_NODE || firstContent.tagName !== "EM") return;

        const trailingNodes = [];
        let afterCaption = false;
        Array.from(paragraph.childNodes).forEach((child) => {
          if (child === firstContent) { afterCaption = true; return; }
          if (afterCaption) trailingNodes.push(child.cloneNode(true));
        });
        const imageCaption = document.createElement("p");
        imageCaption.className = "variant-image-source";
        imageCaption.append(firstContent.cloneNode(true));
        const textParagraph = document.createElement("p");
        trailingNodes.forEach((child) => textParagraph.append(child));
        const hasTrailingText = Boolean(textParagraph.textContent.trim() || textParagraph.querySelector("a, strong, em, span"));
        imageCaptions.set(paragraph, { imageCaption, textParagraph: hasTrailingText ? textParagraph : null });
      });

      sectionNodes.forEach((item) => {
        if (figures.includes(item)) imageContent.append(item);
        else if (imageCaptions.has(item)) {
          const { imageCaption, textParagraph } = imageCaptions.get(item);
          item.remove();
          imageContent.append(imageCaption);
          if (textParagraph) textPanel.append(textParagraph);
        } else textPanel.append(item);
      });
      if (textPanel.childElementCount) layout.append(textPanel);
      layout.append(imagePanel);
      heading.after(layout);
    });
  }
  if (articlePage && articleContent && ["gem", "power"].includes(articlePage.category)) {
    const notices = [];
    const makeNotice = (kind, heading, message) => {
      const notice = document.createElement("aside");
      notice.className = `article-notice article-notice--${kind}`;
      notice.setAttribute("role", "note");
      const title = document.createElement("h2");
      title.textContent = heading;
      const body = document.createElement("p");
      body.textContent = message;
      notice.append(title, body);
      return notice;
    };

    if (articlePage.category === "gem") {
      const visibleText = articleContent.textContent.trim();
      const wordCount = Number.isFinite(articlePage.wordCount)
        ? articlePage.wordCount
        : (visibleText.match(/\S+/g) || []).length;
      if (wordCount < 100 || !articlePage.featureImage) {
        notices.push(makeNotice(
          "stub",
          words.stubTitle || "This article is a stub",
          words.stubBody || "There is little available information regarding this stone.",
        ));
      }
    }

    const originalArticlePage = sourcePageById.get(currentPage) || articlePage;
    const flaggedPowerPages = new Set([
      "Powers/Divination, Dreams, and Hidden Things",
      "Powers/Necromancy",
    ]);
    // Reviewed page IDs keep the warning attached to actual divination,
    // necromancy, spirit invocation/control, witchcraft, or a specific harmful
    // occult operation. This canonical list applies across translations; the
    // locale exclusions below account for pages that omit the relevant claim.
    // Generic magic and protective or exorcistic powers do not trigger it alone.
    const flaggedGemPages = new Set([
      // Invoking, controlling, or obtaining answers from spirits or demons.
      "Gems/Agate", "Gems/Amethyst", "Gems/Anancitis", "Gems/Beryl",
      "Gems/Crystal", "Gems/Diacodos", "Gems/Galactite", "Gems/Haematite",
      "Gems/Glossopetra", "Gems/Heliotrope", "Gems/Magnet", "Gems/Onyx", "Gems/Pontica",
      "Gems/Sapphire", "Gems/Synochitis",
      // Explicit divination, prophecy, augury, or supernatural foreknowledge.
      "Gems/Amandinus", "Gems/Celontes", "Gems/Chelonites", "Gems/Cinaedia", "Gems/Cimedia",
      "Gems/Corvina", "Gems/Emerald", "Gems/Eumetis", "Gems/Hiena",
      "Gems/Lignites", "Gems/Quirita", "Gems/Silenite",
      // Explicit use in witchcraft.
      "Gems/Quirus",
      // Specific harmful, coercive, or attempted occult manipulation.
      "Gems/Geranites", "Gems/Hyacinth", "Gems/Sideritis",
    ]);
    // Latin gem pages sometimes include only a subset of the cited testimony.
    // Suppress a warning on those routes when the rendered Latin page omits the
    // qualifying claim, even if the English and Polish articles include it.
    const unflaggedGemPagesByLocale = {
      la: new Set([
        "Gems/Agate", "Gems/Amethyst", "Gems/Beryl", "Gems/Corvina",
        "Gems/Crystal", "Gems/Galactite", "Gems/Hyacinth", "Gems/Lignites",
        "Gems/Onyx", "Gems/Sapphire", "Gems/Silenite",
      ]),
    };
    const localeGemExclusions = unflaggedGemPagesByLocale[locale] || new Set();
    const gemWarningApplies = flaggedGemPages.has(articlePage.id)
      && !localeGemExclusions.has(articlePage.id);
    if (gemWarningApplies || flaggedPowerPages.has(originalArticlePage.id)) {
      notices.push(makeNotice(
        "warning",
        words.warningTitle || "Warning! The page contents may contradict the Catholic Faith!",
        words.warningBody || "Read responsibly!",
      ));
    }

    if (notices.length) {
      const noticeGroup = document.createElement("div");
      noticeGroup.className = "article-notices";
      noticeGroup.setAttribute("aria-label", "Article notices");
      notices.forEach((notice) => noticeGroup.append(notice));
      articleContent.parentNode.insertBefore(noticeGroup, articleContent);
    }
  }
  if (articleContent) {
    const imageDialog = document.createElement("div");
    imageDialog.className = "image-lightbox";
    imageDialog.hidden = true;
    imageDialog.setAttribute("role", "dialog");
    imageDialog.setAttribute("aria-modal", "true");
    imageDialog.setAttribute("aria-label", locale === "pl" ? "Powiększony obraz" : "Enlarged image");

    const imagePanel = document.createElement("div");
    imagePanel.className = "image-lightbox-panel";
    const closeImageButton = document.createElement("button");
    closeImageButton.className = "image-lightbox-close";
    closeImageButton.type = "button";
    closeImageButton.textContent = "×";
    closeImageButton.setAttribute("aria-label", locale === "pl" ? "Zamknij obraz" : "Close image");
    const enlargedImage = document.createElement("img");
    enlargedImage.className = "image-lightbox-image";
    const imageCaption = document.createElement("div");
    imageCaption.className = "image-lightbox-caption";
    imagePanel.append(closeImageButton, enlargedImage, imageCaption);
    imageDialog.append(imagePanel);
    document.body.append(imageDialog);

    let activeArticleImage = null;
    const closeImageDialog = () => {
      if (imageDialog.hidden) return;
      imageDialog.hidden = true;
      document.body.classList.remove("image-lightbox-open");
      activeArticleImage?.focus();
      activeArticleImage = null;
    };
    const openImageDialog = (image) => {
      activeArticleImage = image;
      enlargedImage.src = image.currentSrc || image.src;
      enlargedImage.alt = image.alt || "";
      imageCaption.replaceChildren();
      const figure = image.closest("figure");
      const captionNode = figure?.querySelector("figcaption") || figure?.nextElementSibling;
      if (captionNode && ["P", "FIGCAPTION"].includes(captionNode.tagName)) imageCaption.append(captionNode.cloneNode(true));
      else if (image.alt && !/\.(?:jpe?g|png|gif|webp|svg|avif)$/i.test(image.alt.trim())) imageCaption.textContent = image.alt;
      imageDialog.hidden = false;
      document.body.classList.add("image-lightbox-open");
      closeImageButton.focus();
    };

    articleContent.querySelectorAll("img").forEach((image) => {
      image.tabIndex = 0;
      image.setAttribute("role", "button");
      image.setAttribute("aria-haspopup", "dialog");
      if (!image.hasAttribute("aria-label")) {
        const action = locale === "pl" ? "Powiększ obraz" : "Enlarge image";
        image.setAttribute("aria-label", image.alt ? `${action}: ${image.alt}` : action);
      }
      image.addEventListener("click", (event) => {
        if (image.closest("a")) event.preventDefault();
        openImageDialog(image);
      });
      image.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openImageDialog(image);
        }
      });
    });
    closeImageButton.addEventListener("click", closeImageDialog);
    imageDialog.addEventListener("click", (event) => {
      if (event.target === imageDialog) closeImageDialog();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeImageDialog();
    });
  }
  const navToggle = document.getElementById("mobile-nav-toggle");
  const nav = document.getElementById("left-rail");
  navToggle?.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(open));
  });
  nav?.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
    nav.classList.remove("open");
    navToggle?.setAttribute("aria-expanded", "false");
  }));

})();
