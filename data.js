/* The Werremeyer Journey — content transcribed from the Page "The Werremeyer Journey". */
window.WJ = (function () {
  var STEPHEN = { label: "Find a Grave: Stephen Heinrich Werremeyer", href: "https://www.findagrave.com/memorial/122632761/stephen-heinrich-werremeyer" };
  var ERNST = { label: "Find a Grave: Ernst Friedrich William Werremeyer", href: "https://www.findagrave.com/memorial/57606798/ernst-freidrich_william-werremeyer" };
  var OTTO = { label: "Find a Grave: Otto Herman Heinrich Werremeyer", href: "https://www.findagrave.com/memorial/57605850/otto-herman_heinrich-werremeyer" };
  var VIOLA = { label: "Find a Grave: Viola Mary Werremeyer", href: "https://www.findagrave.com/memorial/57606647/viola-mary-werremeyer" };
  var KERMITH = { label: "Find a Grave: Kermith Aloysious Werremeyer", href: "https://www.findagrave.com/memorial/88886304/kermith-aloysious-werremeyer" };
  var CENSUS = { label: "1950 U.S. census, Burnham, Illinois (original page)", href: "https://1950census.archives.gov/iiif/2/1950census%2F43290879-Illinois%2F43290879-Illinois-233527%2F43290879-Illinois-233527-0027.jpg/full/full/0/default.jpg" };
  var CHAPMAN = { label: "Portrait and Biographical Record of St. Charles, Lincoln and Warren Counties, Missouri (Chapman, 1895)", href: "https://archive.org/details/portraitbiographica00chap" };
  var WN = { label: "Westfälische Nachrichten: names in the Tecklenburger Land", href: "https://www.wn.de/muensterland/kreis-steinfurt/westerkappeln/namen-im-tecklenburger-land/wohnte-der-erste-wermeyer-an-einer-landwehr-1724101" };
  var STJOHN = { label: "St. John UCC, Index of Official Acts 1868–1952, introduction", href: "https://faithconnector.s3.amazonaws.com/2302/files/st._john_ucc_index_of_official_acts_1868-1952_introduction.pdf" };
  var MURRAY = { label: "NWI Times, 1995 Murray obituary", href: "https://www.nwitimes.com/uncategorized/obituaries/article_e8434769-6378-53c0-b9d0-24e8c65511e2.html" };

  var STOPS = [
    {
      id: "westerkappeln", n: "1", when: "30 Jul 1809", place: "Westerkappeln, Tecklenburg, Westphalia",
      title: "Stephen Heinrich Werremeyer is born",
      detail: "Born in Westerkappeln in the Tecklenburger Land. He became a cabinet maker and is reportedly the twin of Herman Heinrich.",
      kind: "likely", sources: [STEPHEN], pins: ["westerkappeln"], views: ["atlantic", "germany"]
    },
    {
      id: "ports", n: "2", when: "about 1833", place: "Bremen or Bremerhaven, Germany",
      title: "Possible departure ports",
      detail: "Stephen emigrated about 1833. His ship and port are unknown; Bremen and Bremerhaven were the usual departure ports for German emigrants, so both are shown as possibilities only.",
      kind: "story", sources: [STEPHEN], pins: ["bremen", "bremerhaven"], views: ["atlantic", "germany"]
    },
    {
      id: "neworleans", n: "3", when: "about 1833", place: "New Orleans, Louisiana",
      title: "Possible port of entry: New Orleans",
      detail: "The family story says the Werremeyers entered through New Orleans. In the 1830s it was a common route for Germans heading up the Mississippi to Missouri, but no arrival record has been found yet.",
      kind: "story", sources: [], pins: ["neworleans"], views: ["atlantic", "america"]
    },
    {
      id: "stlouis", n: "4", when: "about 1833", place: "St. Louis, Missouri",
      title: "Up the Mississippi",
      detail: "On the typical route, immigrants travelled up the Mississippi from New Orleans to St. Louis, then on to St. Charles. This leg is a typical route, not a documented one.",
      kind: "story", sources: [], pins: ["stlouis"], views: ["atlantic", "america"]
    },
    {
      id: "stcharles", n: "5", when: "about 1833 – 1919", place: "St. Charles County, Missouri",
      title: "Stephen settles in St. Charles County",
      detail: "Stephen settled in St. Charles County about 1833 and married Katharina Wilhelmina Sophia \"Mena\" Westenkuehler (1823–1885). He died 3 Mar 1888 in St. Charles. His son Ernst Friedrich William was born there 10 May 1855 and married Catharina Moeller (1859–1899) there on 13 May 1879. Ernst's son Otto was born there 25 Nov 1890, Otto's wife Viola Mary Borgilt on 17 Jul 1897, and their son Kermith on 17 Aug 1919.",
      kind: "likely", sources: [STEPHEN, ERNST, OTTO, VIOLA, KERMITH], pins: ["stcharles"], views: ["atlantic", "america"]
    },
    {
      id: "burnham", n: "6", when: "by 1931 – 1961", place: "Burnham, Cook County, Illinois",
      title: "The family moves to the Chicago area",
      detail: "Ernst died 10 Jun 1931 in Burnham. Otto died there 17 May 1961 and Viola on 23 Mar 1961. In April 1950, Kermith (30) and Loretta (27) lived in Burnham with sons Kermith (4) and Jack R. (2); Kermith was a division manager at a retail department store, and Otto and Viola lived next door.",
      kind: "confirmed", sources: [CENSUS, ERNST, OTTO, VIOLA], pins: ["burnham"], views: ["atlantic", "america"]
    },
    {
      id: "hammond", n: "7", when: "1931", place: "Elmwood Cemetery, Hammond, Indiana",
      title: "Ernst is buried in Hammond",
      detail: "Ernst Friedrich William Werremeyer is buried in Elmwood Cemetery in Hammond, Indiana, just across the state line from Burnham.",
      kind: "likely", sources: [ERNST], pins: ["hammond"], views: ["america"]
    },
    {
      id: "indiana", n: "–", when: "late 1940s", place: "Indiana, town unknown",
      title: "Kermith's family in Indiana",
      detail: "Kermith's sons Kermith Jr. (born about 1946) and Jack R. (born about 1948) were born in Indiana, and Loretta was born in Indiana too. The town is not known, so this stop has no pin.",
      kind: "confirmed", sources: [CENSUS], pins: [], views: []
    },
    {
      id: "bourbonnais", n: "8", when: "1995", place: "Bourbonnais, Illinois",
      title: "Uncle Kermith Jr. and Marilyn",
      detail: "A 1995 obituary names \"Marilyn J. (Kermit) Werremeyer of Bourbonnais, Illinois\".",
      kind: "confirmed", sources: [MURRAY], pins: ["bourbonnais"], views: ["atlantic", "america"]
    },
    {
      id: "brandon", n: "9", when: "18 Nov 2003", place: "Brandon, Florida",
      title: "Grandfather Kermith dies in Brandon",
      detail: "Kermith Aloysious Werremeyer died 18 Nov 2003 in Brandon, Florida, and is buried at Hillsboro Memorial Cemetery. Loretta Mary Kohler (1922–2009) was his wife.",
      kind: "likely", sources: [KERMITH], pins: ["brandon"], views: ["atlantic", "america"]
    },
    {
      id: "w_baltimore", n: "W1", when: "1834", place: "Baltimore, Maryland",
      title: "The Westenkuehler family lands at Baltimore",
      detail: "Mena's parents, Hermann Henry Westenkuehler (born in Prussia 1796, died 21 Dec 1869) and Mary (born 1800, died 23 Sep 1844), came from Prussia in 1834 and landed at Baltimore. Their son Henry William was born 22 Dec 1832 in Prussia. This comes from a published biography of 1895, not an original record.",
      kind: "likely", sources: [CHAPMAN], pins: ["baltimore"], views: ["atlantic", "america"], group: "westen"
    },
    {
      id: "w_newyork", n: "W2", when: "1834", place: "New York",
      title: "On to New York",
      detail: "From Baltimore the Westenkuehlers went to New York, and from there by steamboat to St. Louis.",
      kind: "likely", sources: [CHAPMAN], pins: ["newyork"], views: ["atlantic", "america"], group: "westen"
    },
    {
      id: "w_stlouis", n: "W3", when: "1834", place: "St. Louis, Missouri",
      title: "By steamboat to St. Louis",
      detail: "The family travelled by steamboat from New York to St. Louis, then went on to St. Charles County.",
      kind: "likely", sources: [CHAPMAN], pins: ["stlouis"], views: ["atlantic", "america"], group: "westen"
    },
    {
      id: "w_farm", n: "W4", when: "1834", place: "Farm in St. Charles County, Missouri",
      title: "A farm in township 46, range 4",
      detail: "The Westenkuehlers settled on a farm in St. Charles County, in township 46, range 4. The sketch says \"Minnie married Stephen H. Wermeier, and with her husband is deceased.\" The exact spot of the farm is not mapped. Their route went through Baltimore, while Stephen's own port is still unknown, so the New Orleans story is still possible for him.",
      kind: "likely", sources: [CHAPMAN], pins: ["stcharles"], views: ["atlantic", "america"], group: "westen"
    },
    {
      id: "lotte", n: "S", when: "1580", place: "Lotte, Tecklenburg, next to Westerkappeln",
      title: "\"Steffan Wermeiers\" named in 1580",
      detail: "Records from 1580 name a \"Steffan Wermeiers\" in Lotte, right next to Westerkappeln. This is surname history only; no link to Stephen's family is proven. See Europe before 1833 below.",
      kind: "story", sources: [WN], pins: ["lotte"], views: ["germany"], group: "surname"
    }
  ];

  var KIND_LABEL = { likely: "Likely", confirmed: "Confirmed", story: "Family story, unconfirmed" };

  /* Coordinates [lat, lon]; the same places plotted on the Page. */
  var PLACES = {
    westerkappeln: [52.3141716, 7.8772237],
    bremen: [53.0758196, 8.8071646],
    bremerhaven: [53.5505392, 8.5851945],
    neworleans: [29.9574657, -90.0629493],
    stlouis: [38.6254063, -90.1900090],
    stcharles: [38.789, -90.514],
    burnham: [41.6389240, -87.5567108],
    hammond: [41.6173959, -87.5220108],
    bourbonnais: [41.1639309, -87.8839693],
    brandon: [27.9378010, -82.2859247],
    herford: [52.1152245, 8.6711118],
    badsalzuflen: [52.0836900, 8.7461583],
    lohne: [52.1965102, 8.7139521],
    badoeynhausen: [52.2014399, 8.7981244],
    lotte: [52.2755, 7.9157],
    baltimore: [39.2908, -76.6108],
    newyork: [40.7126, -74.0063]
  };

  var PINS = [
    { id: "westerkappeln", stop: "westerkappeln", n: "1", label: "Westerkappeln", kind: "likely", views: ["atlantic", "germany"], dir: { germany: "left", atlantic: "bottom" } },
    { id: "bremen", stop: "ports", n: "2", label: "Bremen", kind: "story", views: ["atlantic", "germany"], dir: { germany: "right", atlantic: "right" } },
    { id: "bremerhaven", stop: "ports", n: "2", label: "Bremerhaven", kind: "story", views: ["atlantic", "germany"], dir: { germany: "left", atlantic: "top" } },
    { id: "neworleans", stop: "neworleans", n: "3", label: "New Orleans", kind: "story", views: ["atlantic", "america"], dir: { america: "right", atlantic: "left" } },
    { id: "stlouis", stop: "stlouis", n: "4", label: "St. Louis", kind: "story", views: ["atlantic", "america"], dir: { america: "right", atlantic: "right" } },
    { id: "stcharles", stop: "stcharles", n: "5", label: "St. Charles", kind: "likely", views: ["atlantic", "america"], dir: { america: "left", atlantic: "off" } },
    { id: "burnham", stop: "burnham", n: "6", label: "Burnham", kind: "confirmed", views: ["atlantic", "america"], dir: { america: "top", atlantic: "top" } },
    { id: "hammond", stop: "hammond", n: "7", label: "Hammond", kind: "likely", views: ["america"], dir: { america: "right" } },
    { id: "bourbonnais", stop: "bourbonnais", n: "8", label: "Bourbonnais", kind: "confirmed", views: ["atlantic", "america"], dir: { america: "left", atlantic: "off" } },
    { id: "brandon", stop: "brandon", n: "9", label: "Brandon", kind: "likely", views: ["atlantic", "america"], dir: { america: "right", atlantic: "right" } },
    { id: "baltimore", stop: "w_baltimore", n: "W1", label: "Baltimore", kind: "likely", views: ["atlantic", "america"], dir: { america: "bottom", atlantic: "bottom" }, route: "westen" },
    { id: "newyork", stop: "w_newyork", n: "W2", label: "New York", kind: "likely", views: ["atlantic", "america"], dir: { america: "right", atlantic: "top" }, route: "westen" }
  ];

  var WERRE = [
    { id: "herford", label: "Herford", dir: "left" },
    { id: "badsalzuflen", label: "Bad Salzuflen", dir: "right" },
    { id: "lohne", label: "Löhne", dir: "left" },
    { id: "badoeynhausen", label: "Bad Oeynhausen", dir: "right" }
  ];

  /* Mississippi, New Orleans -> St. Louis (Natural Earth river centreline, as on the Page). */
  var MISSISSIPPI = [[29.9313,-90.0424],[29.9423,-90.2506],[29.9751,-90.3895],[30.0324,-90.4652],[30.0488,-90.5819],[30.0242,-90.7429],[30.0406,-90.8501],[30.098,-90.8975],[30.1253,-90.989],[30.2862,-91.1783],[30.4032,-91.2351],[30.5039,-91.2256],[30.7048,-91.3392],[30.7537,-91.4212],[30.7564,-91.5285],[30.7808,-91.5569],[30.8539,-91.5222],[30.9081,-91.5443],[30.9731,-91.661],[31.1109,-91.5979],[31.2189,-91.6295],[31.2783,-91.6169],[31.2891,-91.5601],[31.3457,-91.5285],[31.518,-91.5064],[31.6389,-91.4149],[31.7731,-91.3739],[31.8831,-91.2856],[31.9714,-91.1562],[32.0463,-91.0931],[32.1319,-91.0742],[32.2414,-90.9479],[32.2761,-90.9385],[32.3294,-90.9448],[32.4892,-91.1026],[32.5424,-91.0994],[32.6249,-91.1499],[32.6939,-91.0931],[32.808,-91.1373],[32.9379,-91.0962],[32.967,-91.1436],[33.0411,-91.153],[33.2181,-91.1057],[33.2946,-91.1625],[33.4396,-91.1404],[33.5843,-91.2161],[33.6158,-91.172],[33.6762,-91.2067],[33.8284,-91.0521],[33.9881,-91.0615],[34.0483,-90.9132],[34.1293,-90.9416],[34.1893,-90.9101],[34.2519,-90.8186],[34.3562,-90.7618],[34.4135,-90.6356],[34.5045,-90.5851],[34.7279,-90.5378],[34.759,-90.4747],[34.8056,-90.4683],[34.8522,-90.4147],[34.8988,-90.3201],[34.9454,-90.2822],[35.0049,-90.2948],[35.1133,-90.1434],[35.2036,-90.0929],[35.3144,-90.1086],[35.4148,-90.0645],[35.5021,-89.9667],[35.592,-89.9256],[35.6792,-89.9446],[35.7509,-89.8941],[35.8047,-89.7805],[35.8891,-89.7647],[35.9197,-89.689],[35.9836,-89.7079],[36.1672,-89.6354],[36.2207,-89.6732],[36.2716,-89.5849],[36.3224,-89.6133],[36.3529,-89.6038],[36.3733,-89.5565],[36.4266,-89.5407],[36.5534,-89.5502],[36.556,-89.5186],[36.49,-89.4713],[36.5889,-89.3987],[36.6168,-89.3293],[36.594,-89.2567],[36.6244,-89.2031],[36.8115,-89.1305],[36.9125,-89.1211],[36.9932,-89.1558],[37.0788,-89.2725],[37.0134,-89.2914],[37.036,-89.3514],[37.2121,-89.4871],[37.3,-89.5028],[37.3653,-89.4618],[37.4329,-89.4618],[37.5756,-89.5249],[37.6456,-89.5249],[37.748,-89.6227],[37.8851,-89.8215],[38.0691,-90.1749],[38.2552,-90.3642],[38.3097,-90.3737],[38.4581,-90.3169],[38.781,-90.1497]];

  var LINE = [
    { lead: "1", title: "Stephen Heinrich Werremeyer (1809–1888)", detail: "Born 30 Jul 1809 in Westerkappeln, Westphalia; cabinet maker; emigrated about 1833 and settled in St. Charles County, Missouri. Married Katharina Wilhelmina Sophia \"Mena\" Westenkuehler (1823–1885). Died 3 Mar 1888 in St. Charles.", status: "Likely", href: STEPHEN.href, link: STEPHEN.label },
    { lead: "2", title: "Ernst Friedrich William Werremeyer (1855–1931)", detail: "Born 10 May 1855 in St. Charles, Missouri. Married Catharina Moeller (1859–1899) on 13 May 1879 in St. Charles. Died 10 Jun 1931 in Burnham, Illinois; buried in Elmwood Cemetery, Hammond, Indiana.", status: "Likely", href: ERNST.href, link: ERNST.label },
    { lead: "3", title: "Otto Herman Heinrich Werremeyer (1890–1961)", detail: "Born 25 Nov 1890 in St. Charles, Missouri; died 17 May 1961 in Burnham, Illinois. Wife Viola Mary Borgilt (born 17 Jul 1897 in St. Charles, died 23 Mar 1961 in Burnham). Both lived next door to Kermith in the 1950 census.", status: "Likely", href: OTTO.href, link: OTTO.label },
    { lead: "4", title: "Kermith Aloysious Werremeyer (1919–2003), grandfather", detail: "Born 17 Aug 1919 in St. Charles, Missouri. Managed a Sears store in Illinois, according to the family. In 1950 he lived in Burnham, Illinois, as a division manager at a retail department store (confirmed). Wife Loretta Mary Kohler (1922–2009, born Indiana). Died 18 Nov 2003 in Brandon, Florida.", status: "Likely", href: KERMITH.href, link: KERMITH.label },
    { lead: "5", title: "Mark Werremeyer, father", detail: "Son of Kermith and Loretta.", meta: "Places not recorded yet" },
    { lead: "6", title: "Mark Werremeyer", detail: "The family historian behind this page.", meta: "Places not recorded yet" }
  ];

  var MENA_PARENTS = { lead: "M", title: "Mena's parents: Hermann Henry Westenkuehler (1796–1869) and Mary (1800–1844)", detail: "Hermann Henry was born in Prussia in 1796 and died 21 Dec 1869; Mary was born in 1800 and died 23 Sep 1844. In 1834 they came from Prussia to Baltimore, then to New York, then by steamboat to St. Louis, and settled on a farm in St. Charles County (township 46, range 4). Their son Henry William was born 22 Dec 1832 in Prussia. The sketch says \"Minnie married Stephen H. Wermeier, and with her husband is deceased.\" From a published biography of 1895, not an original record.", status: "Likely", href: CHAPMAN.href, link: CHAPMAN.label };

  var SOURCES = [
    { title: STEPHEN.label, href: STEPHEN.href, site: "Find a Grave" },
    { title: ERNST.label, href: ERNST.href, site: "Find a Grave" },
    { title: OTTO.label, href: OTTO.href, site: "Find a Grave" },
    { title: VIOLA.label, href: VIOLA.href, site: "Find a Grave" },
    { title: KERMITH.label, href: KERMITH.href, site: "Find a Grave" },
    { title: "1950 U.S. census, Burnham, Illinois", href: CENSUS.href, site: "National Archives" },
    { title: "1995 Murray obituary, naming Marilyn J. (Kermit) Werremeyer of Bourbonnais", href: MURRAY.href, site: "NWI Times" },
    { title: "Portrait and Biographical Record of St. Charles, Lincoln and Warren Counties, Missouri (1895), Westenkuehler sketch", href: CHAPMAN.href, site: "Internet Archive" },
    { title: "St. John UCC, Index of Official Acts 1868–1952: introduction (founding of the congregation)", href: STJOHN.href, site: "St. John United Church of Christ, St. Charles" },
    { title: "Names in the Tecklenburger Land: did the first Wermeyer live by a Landwehr?", href: WN.href, site: "Westfälische Nachrichten" }
  ];


  /* ---------- Family tree people ---------- */
  var FAMILY = { label: "Family information from Mark" };
  var PEOPLE = [
    { id: "mark", name: "Mark Werremeyer", gen: 1, group: "direct", shortRel: "You", rel: "Mark, the family historian",
      living: true, parents: ["father", "kathleen"], status: "Family account", statusClass: "badge-family",
      birth: null, notes: ["Places and dates are not recorded on this page yet."] },
    { id: "melissa", name: "Melissa", gen: 1, group: "direct", shortRel: "Sister", rel: "Mark's sister",
      parents: ["father", "kathleen"], status: "Family account", statusClass: "badge-family",
      birth: null, childrenNote: "Not recorded yet" },

    { id: "father", name: "Mark Werremeyer", gen: 2, group: "direct", shortRel: "Father", rel: "Mark's father",
      lifespan: "Dates not recorded yet", parents: ["kermith", "loretta"], spouses: ["kathleen"], status: "Family account", statusClass: "badge-family",
      notes: ["Son of Kermith and Loretta."] },
    { id: "kathleen", name: "Kathleen (Mitoraj) Werremeyer", gen: 2, group: "direct", shortRel: "Mother", rel: "Mark's mother",
      lifespan: "Dates not recorded yet", spouses: ["father"], status: "Family account", statusClass: "badge-family",
      parents: ["richard", "shirley"],
      notes: ["Maiden name Mitoraj.", "Her parents, Richard and Shirley Mitoraj, are named from Mark's family account. The Mitoraj line is being researched, and earlier generations will be added as they are found."] },

    { id: "richard", name: "Richard Mitoraj", gen: 3, group: "maternal", shortRel: "Maternal grandfather", rel: "Mark's maternal grandfather, Kathleen's father",
      spouses: ["shirley"], status: "Family account", statusClass: "badge-family",
      birth: null, death: null,
      notes: ["Named by Mark as one of Kathleen's parents.", "Dates, places and earlier ancestors are not recorded yet; the Mitoraj line is being researched."] },
    { id: "shirley", name: "Shirley Mitoraj", gen: 3, group: "maternal", shortRel: "Maternal grandmother", rel: "Mark's maternal grandmother, Kathleen's mother",
      spouses: ["richard"], status: "Family account", statusClass: "badge-family",
      birth: null, death: null,
      notes: ["Named by Mark as one of Kathleen's parents.", "Her maiden name, dates, places and earlier ancestors are not recorded yet; the Mitoraj line is being researched."] },

    { id: "kermith", name: "Kermith Aloysious Werremeyer", gen: 3, group: "direct", shortRel: "Grandfather", rel: "Mark's paternal grandfather",
      born: "1919", died: "2003", parents: ["otto", "viola"], spouses: ["loretta"], status: "Confirmed", statusClass: "badge-confirmed",
      birth: "17 Aug 1919, St. Charles, Missouri", death: "18 Nov 2003, Brandon, Florida",
      notes: ["Managed a Sears store in Illinois, according to the family.", "In April 1950 he lived in Burnham, Illinois, age 30, as a division manager at a retail department store, with Loretta and sons Kermith (4) and Jack R. (2).", "Buried at Hillsboro Memorial Cemetery.", "The 1950 census and the family account are confirmed; the exact dates come from Find a Grave, which is marked likely."],
      sources: [KERMITH, CENSUS], mapStop: "brandon", mapLabel: "Brandon, Florida, 2003" },
    { id: "loretta", name: "Loretta Mary Kohler", gen: 3, group: "direct", shortRel: "Grandmother", rel: "Mark's paternal grandmother",
      born: "1922", died: "2009", spouses: ["kermith"], status: "Confirmed", statusClass: "badge-confirmed",
      birth: "20 Aug 1922, Indiana", death: "16 Jun 2009",
      notes: ["In April 1950 she lived in Burnham, Illinois, age 27, and worked as a cashier at a dress store."],
      sources: [CENSUS, KERMITH], mapStop: "burnham", mapLabel: "Burnham, Illinois, 1950" },
    { id: "kjr", name: "Kermith Werremeyer Jr.", gen: 2, group: "sibling", shortRel: "Uncle", rel: "Mark's uncle, son of Kermith and Loretta",
      born: "c. 1946", parents: ["kermith", "loretta"], spouses: ["marilyn"], status: "Confirmed", statusClass: "badge-confirmed",
      birth: "about 1946, Indiana", death: null,
      notes: ["Age 4 in the April 1950 census, born in Indiana; the town is not known."],
      sources: [CENSUS, MURRAY], mapStop: "bourbonnais", mapLabel: "Bourbonnais, Illinois, 1995" },
    { id: "marilyn", name: "Marilyn J. Murray", gen: 2, group: "sibling", shortRel: "Aunt", rel: "Mark's aunt, wife of Kermith Jr.",
      spouses: ["kjr"], status: "Confirmed", statusClass: "badge-confirmed",
      birth: null, death: null,
      notes: ["A 1995 obituary names \"Marilyn J. (Kermit) Werremeyer of Bourbonnais, Illinois\"."],
      sources: [MURRAY], mapStop: "bourbonnais", mapLabel: "Bourbonnais, Illinois, 1995" },
    { id: "jack", name: "Jack R. Werremeyer", gen: 2, group: "sibling", shortRel: "Uncle", rel: "Mark's uncle, son of Kermith and Loretta",
      born: "c. 1948", parents: ["kermith", "loretta"], status: "Confirmed", statusClass: "badge-confirmed",
      birth: "about 1948, Indiana", death: null,
      notes: ["Age 2 in the April 1950 census, born in Indiana; the town is not known."],
      sources: [CENSUS], mapStop: "indiana", mapLabel: "Indiana, late 1940s (timeline)" },

    { id: "otto", name: "Otto Herman Heinrich Werremeyer", gen: 4, group: "direct", shortRel: "Great-grandfather", rel: "Mark's paternal great-grandfather",
      born: "1890", died: "1961", parents: ["ernst", "catharina"], spouses: ["viola"], status: "Confirmed", statusClass: "badge-confirmed",
      birth: "25 Nov 1890, St. Charles, Missouri", death: "17 May 1961, Burnham, Illinois",
      notes: ["In April 1950 he lived in Burnham, Illinois, age 59, next door to Kermith, and worked as a saw operator for a bus builder.", "That he was Kermith's father comes from Find a Grave and the family, and is marked likely."],
      sources: [OTTO, CENSUS], mapStop: "burnham", mapLabel: "Burnham, Illinois" },
    { id: "viola", name: "Viola Mary Borgilt", gen: 4, group: "direct", shortRel: "Great-grandmother", rel: "Mark's paternal great-grandmother",
      born: "1897", died: "1961", parents: ["franz", "fredelina"], spouses: ["otto"], status: "Confirmed", statusClass: "badge-confirmed",
      birth: "17 Jul 1897, St. Charles, Missouri", death: "23 Mar 1961, Burnham, Illinois",
      notes: ["In April 1950 she lived in Burnham, Illinois, age 62, next door to Kermith."],
      sources: [VIOLA, CENSUS], mapStop: "burnham", mapLabel: "Burnham, Illinois" },

    { id: "ernst", name: "Ernst Friedrich William Werremeyer", gen: 5, group: "direct", shortRel: "2× great-grandfather", rel: "Mark's paternal 2× great-grandfather",
      born: "1855", died: "1931", parents: ["stephen", "mena"], spouses: ["catharina"], status: "Likely", statusClass: "badge-likely",
      birth: "10 May 1855, St. Charles, Missouri", death: "10 Jun 1931, Burnham, Illinois",
      notes: ["Married Catharina Moeller on 13 May 1879 in St. Charles.", "Buried in Elmwood Cemetery, Hammond, Indiana."],
      sources: [ERNST], mapStop: "hammond", mapLabel: "Hammond, Indiana, 1931" },
    { id: "catharina", name: "Catharina Marie Wilhelmina Moeller", gen: 5, group: "direct", shortRel: "2× great-grandmother", rel: "Mark's paternal 2× great-grandmother",
      born: "1859", died: "1899", spouses: ["ernst"], status: "Likely", statusClass: "badge-likely",
      birth: "31 Mar 1859", death: "9 Oct 1899, St. Charles, Missouri",
      sources: [ERNST], mapStop: "stcharles", mapLabel: "St. Charles, Missouri" },
    { id: "franz", name: "Franz Adolph Borgilt", gen: 5, group: "collateral", shortRel: "Viola's father", rel: "Viola's father, Mark's paternal 2× great-grandfather",
      born: "1854", died: "1906", spouses: ["fredelina"], status: "Likely", statusClass: "badge-likely",
      birth: "1854", death: "1906", sources: [VIOLA] },
    { id: "fredelina", name: "Fredelina Kuhlman", gen: 5, group: "collateral", shortRel: "Viola's mother", rel: "Viola's mother, Mark's paternal 2× great-grandmother",
      born: "1859", died: "1937", spouses: ["franz"], status: "Likely", statusClass: "badge-likely",
      birth: "1859", death: "1937", sources: [VIOLA] },

    { id: "stephen", name: "Stephen Heinrich Werremeyer", gen: 6, group: "direct", shortRel: "3× great-grandfather", rel: "Mark's paternal 3× great-grandfather, the immigrant",
      born: "1809", died: "1888", spouses: ["mena"], status: "Likely", statusClass: "badge-likely",
      birth: "30 Jul 1809, Westerkappeln, Westphalia, Germany", death: "3 Mar 1888, St. Charles, Missouri",
      notes: ["Cabinet maker. Emigrated about 1833 and settled in St. Charles County, Missouri.", "Reportedly the twin of Herman Heinrich.", "His ship and port of arrival are not known yet; the family story says New Orleans.",
        "On 1 Mar 1868 he chaired the founding meeting of St. John's Evangelical Congregation (St. John UCC) in St. Charles, Missouri, at Third and Madison, and served as one of its first four trustees and a charter member."],
      sources: [STEPHEN, STJOHN], mapStop: "westerkappeln", mapLabel: "Westerkappeln, 1809" },
    { id: "mena", name: "Katharina Wilhelmina Sophia \"Mena\" Westenkuehler", gen: 6, group: "direct", shortRel: "3× great-grandmother", rel: "Mark's paternal 3× great-grandmother",
      born: "1823", died: "1885", parents: ["hermann", "maryw"], spouses: ["stephen"], status: "Likely", statusClass: "badge-likely",
      birth: "16 Aug 1823", death: "25 Apr 1885, St. Charles, Missouri",
      notes: ["An 1895 biography of her brother says \"Minnie married Stephen H. Wermeier, and with her husband is deceased.\""],
      sources: [STEPHEN, CHAPMAN], mapStop: "stcharles", mapLabel: "St. Charles, Missouri" },

    { id: "hermann", name: "Hermann Henry Westenkuehler", gen: 7, group: "collateral", shortRel: "Mena's father", rel: "Mena's father, Mark's paternal 4× great-grandfather",
      born: "1796", died: "1869", spouses: ["maryw"], status: "Likely: published biography, 1895", statusClass: "badge-westen",
      birth: "1796, Prussia", death: "21 Dec 1869",
      notes: ["In 1834 he and Mary came from Prussia to Baltimore, went on to New York, took a steamboat to St. Louis, and settled on a farm in St. Charles County.", "Their son Henry William was born 22 Dec 1832 in Prussia.", "From a published biography of 1895, not an original record."],
      sources: [CHAPMAN], mapStop: "w_baltimore", mapLabel: "Baltimore, 1834" },
    { id: "maryw", name: "Mary (Mena's mother)", gen: 7, group: "collateral", shortRel: "Mena's mother", rel: "Mena's mother, Mark's paternal 4× great-grandmother",
      born: "1800", died: "1844", spouses: ["hermann"], status: "Likely: published biography, 1895", statusClass: "badge-westen",
      birth: "1800", death: "23 Sep 1844",
      notes: ["Her maiden name is not recorded in the biography.", "Came to America with Hermann in 1834 by way of Baltimore."],
      sources: [CHAPMAN], mapStop: "w_baltimore", mapLabel: "Baltimore, 1834" }
  ];

  return { PEOPLE: PEOPLE, STOPS: STOPS, KIND_LABEL: KIND_LABEL, PLACES: PLACES, PINS: PINS, WERRE: WERRE, MISSISSIPPI: MISSISSIPPI, LINE: LINE, MENA_PARENTS: MENA_PARENTS, SOURCES: SOURCES, WN: WN };
})();
