export type LookupKind = "program" | "planet" | "signal" | "report" | "claim" | "fiction";

export type LookupEntry = {
  id: string;
  name: string;
  kind: LookupKind;
  when: string;
  where: string;
  summary: string;
  standing: string;
  source: string;
  href?: string;
};

export const LOOKUP_KINDS: { id: LookupKind | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "program", label: "Programs" },
  { id: "planet", label: "Planets" },
  { id: "signal", label: "Signals" },
  { id: "report", label: "Reports" },
  { id: "claim", label: "Claims" },
  { id: "fiction", label: "Fiction" },
];

export const LOOKUP: LookupEntry[] = [
  {
    id: "nasa-astrobiology",
    name: "NASA Astrobiology",
    kind: "program",
    when: "Ongoing",
    where: "Earth orbit and ground labs",
    summary:
      "Studies how life starts, how it survives, and how to look for it elsewhere. A research program, not a contact desk.",
    standing: "No confirmed life beyond Earth.",
    source: "NASA Astrobiology",
    href: "https://astrobiology.nasa.gov/",
  },
  {
    id: "exoplanet-archive",
    name: "NASA Exoplanet Archive",
    kind: "program",
    when: "Ongoing",
    where: "IPAC, Caltech",
    summary:
      "The public catalog of planets found around other stars. A planet is not an inhabitant. The archive counts worlds, not visitors.",
    standing: "Thousands of planets. No confirmed biosphere.",
    source: "NASA Exoplanet Archive",
    href: "https://exoplanetarchive.ipac.caltech.edu/",
  },
  {
    id: "seti",
    name: "SETI Institute",
    kind: "program",
    when: "Ongoing",
    where: "California, and telescopes worldwide",
    summary:
      "Listens and looks for technosignatures: radio or light that would be hard to explain as a natural star or a human transmitter.",
    standing: "No confirmed technosignature.",
    source: "SETI Institute",
    href: "https://www.seti.org/",
  },
  {
    id: "breakthrough-listen",
    name: "Breakthrough Listen",
    kind: "program",
    when: "2015–",
    where: "Green Bank, Parkes, MeerKAT, and others",
    summary:
      "A large survey of nearby stars and some galaxies for artificial radio or optical signals. It publishes non-detections as well as candidates that later fail.",
    standing: "No confirmed signal.",
    source: "Breakthrough Initiatives",
    href: "https://breakthroughinitiatives.org/initiative/1",
  },
  {
    id: "kepler",
    name: "Kepler space telescope",
    kind: "program",
    when: "2009–2018",
    where: "Earth-trailing orbit",
    summary:
      "Watched one patch of sky for planets crossing their stars. It showed that planets are common. It did not watch them for inhabitants.",
    standing: "A planet survey. No confirmed life.",
    source: "NASA Kepler",
  },
  {
    id: "tess",
    name: "TESS",
    kind: "program",
    when: "Launched 2018",
    where: "High Earth orbit, surveying nearby stars",
    summary:
      "The Transiting Exoplanet Survey Satellite looks for planets around brighter, nearer stars, so other telescopes can study those skies later.",
    standing: "A planet survey. No confirmed life.",
    source: "NASA TESS",
  },
  {
    id: "webb",
    name: "James Webb Space Telescope",
    kind: "program",
    when: "Launched 2021",
    where: "Sun–Earth L2",
    summary:
      "Measures the light of exoplanet atmospheres, among other work. A measurement of a gas is a clue. It is not, by itself, a detection of life.",
    standing: "A telescope. No confirmed life.",
    source: "NASA / ESA / CSA",
  },
  {
    id: "hydrogen-line",
    name: "Hydrogen line, 1420.4 MHz",
    kind: "signal",
    when: "Natural, always",
    where: "Wherever hydrogen is",
    summary:
      "A radio glow from neutral hydrogen. SETI listens near it because the band is quiet and every hydrogen-using observer would know the frequency. This ship sits on that number. Sitting there is not hearing anyone.",
    standing: "A natural line. Not a message.",
    source: "The same band named on the sky deck",
  },
  {
    id: "wow",
    name: "Wow! signal",
    kind: "signal",
    when: "15 August 1977",
    where: "Big Ear telescope, Ohio",
    summary:
      "A strong narrowband radio spike lasted about 72 seconds, the time for the sky to drift through the telescope. Jerry Ehman wrote “Wow!” on the printout. It has not repeated.",
    standing: "Unexplained. Not a confirmed message.",
    source: "Ohio State University Radio Observatory",
  },
  {
    id: "blc1",
    name: "BLC1",
    kind: "signal",
    when: "April–May 2019",
    where: "Parkes telescope, aimed near Proxima Centauri",
    summary:
      "A narrow radio candidate looked interesting because it sat near the nearest star. Follow-up work found the same sort of signal when the telescope was not on that star.",
    standing: "Judged most likely human interference. Not a confirmed signal.",
    source: "Breakthrough Listen, published 2021",
  },
  {
    id: "tabby",
    name: "Tabby's Star (KIC 8462852)",
    kind: "signal",
    when: "Noticed 2015",
    where: "About 1,470 light-years, Cygnus",
    summary:
      "The star dims in an odd, uneven way. A megastructure was one early speculation. Dust is the explanation that fits the later measurements.",
    standing: "Dust, not a structure. Not a detection of anyone.",
    source: "Kepler photometry and later studies",
  },
  {
    id: "frb",
    name: "Fast radio bursts",
    kind: "signal",
    when: "Known since 2007",
    where: "Other galaxies",
    summary:
      "Millisecond flashes of radio light. Some repeat. The leading explanation is natural, including magnetars, which are highly magnetic neutron stars.",
    standing: "Astrophysics. Not messages.",
    source: "Published radio surveys",
  },
  {
    id: "ozma",
    name: "Project Ozma",
    kind: "signal",
    when: "April 1960",
    where: "Green Bank, West Virginia",
    summary:
      "Frank Drake’s first search. The 85-foot telescope listened near the hydrogen line toward Tau Ceti and Epsilon Eridani. A loud hit turned out to be a secret aircraft radar.",
    standing: "No signal from either star.",
    source: "National Radio Astronomy Observatory",
  },
  {
    id: "arecibo-message",
    name: "Arecibo message",
    kind: "signal",
    when: "16 November 1974",
    where: "Sent toward the cluster M13",
    summary:
      "A three-minute picture of numbers, DNA, a human figure, and the telescope, beamed at a star cluster about 25,000 light-years away. It was a message from Earth. A reply, if any, would not arrive for tens of thousands of years.",
    standing: "We transmitted. Nothing has been received.",
    source: "Arecibo Observatory",
  },
  {
    id: "pioneer",
    name: "Pioneer plaques",
    kind: "signal",
    when: "1972 and 1973",
    where: "Aboard Pioneer 10 and Pioneer 11",
    summary:
      "A plaque on each craft shows a man and a woman, the solar system, and a map of pulsars. The craft are leaving the solar system. They are not a conversation.",
    standing: "A message we sent. No reply.",
    source: "NASA Pioneer",
  },
  {
    id: "voyager-record",
    name: "Voyager Golden Record",
    kind: "signal",
    when: "1977",
    where: "Aboard Voyager 1 and Voyager 2",
    summary:
      "Sounds and images of Earth, with a stylus and playing instructions. Both craft are in interstellar space. The record is a bottle in an ocean, not evidence that someone is holding the other end.",
    standing: "A message we sent. No reply.",
    source: "NASA Voyager",
  },
  {
    id: "oumuamua",
    name: "1I/‘Oumuamua",
    kind: "signal",
    when: "Discovered October 2017",
    where: "Passed through the inner solar system",
    summary:
      "The first known object from another star to be seen passing the Sun. It was small, tumbling, and sped up slightly as it left. The mainstream account is a natural body venting gas. An artificial-probe idea was published and not confirmed.",
    standing: "An interstellar object. Not a confirmed craft.",
    source: "Pan-STARRS and follow-up papers",
  },
  {
    id: "borisov",
    name: "2I/Borisov",
    kind: "signal",
    when: "Discovered August 2019",
    where: "Passed through the solar system",
    summary:
      "The second known interstellar visitor, and clearly a comet: coma, tail, and ices. It is the ordinary case next to the odd one.",
    standing: "An interstellar comet. Not a craft.",
    source: "Gennadiy Borisov, then observatories worldwide",
  },
  {
    id: "pegasi",
    name: "51 Pegasi b",
    kind: "planet",
    when: "Announced 1995",
    where: "About 50 light-years",
    summary:
      "The first planet found around a sun-like star. It is a hot giant, close to its star. It opened the catalog era. It is a poor place for life as we know it.",
    standing: "A planet. Not a habitat.",
    source: "Mayor and Queloz, 1995",
  },
  {
    id: "kepler-186f",
    name: "Kepler-186f",
    kind: "planet",
    when: "Announced 2014",
    where: "About 500 light-years",
    summary:
      "The first roughly Earth-sized planet found in the temperate zone of another star. “Temperate” means the starlight could allow liquid water. It does not mean water, air, or life are there.",
    standing: "A planet in a temperate zone. No confirmed life.",
    source: "NASA Kepler",
  },
  {
    id: "proxima-b",
    name: "Proxima Centauri b",
    kind: "planet",
    when: "Announced 2016",
    where: "4.2 light-years, the nearest star",
    summary:
      "A planet at least as massive as Earth, in the temperate zone of a red dwarf. The star flares. No atmosphere has been shown, and no life has been shown.",
    standing: "Nearest known exoplanet. No confirmed life.",
    source: "European Southern Observatory",
  },
  {
    id: "trappist",
    name: "TRAPPIST-1",
    kind: "planet",
    when: "Seven planets announced 2017",
    where: "About 40 light-years",
    summary:
      "Seven Earth-sized worlds around a small cool star. Several sit where liquid water could exist if they have the right air. Webb and other telescopes are still measuring those skies.",
    standing: "Seven planets. No confirmed life.",
    source: "NASA / ESO",
  },
  {
    id: "k2-18b",
    name: "K2-18 b",
    kind: "planet",
    when: "A disputed gas report in 2023, argued again later",
    where: "About 124 light-years",
    summary:
      "A planet larger than Earth, with a measured atmosphere. One team reported a possible trace of dimethyl sulfide, a gas life makes on Earth. Other teams have said the evidence is not strong enough.",
    standing: "Disputed. Not confirmed life.",
    source: "James Webb observations, more than one paper",
  },
  {
    id: "europa",
    name: "Europa",
    kind: "planet",
    when: "Ocean evidence from Galileo; Europa Clipper launched 2024",
    where: "Moon of Jupiter",
    summary:
      "A cracked ice shell over a deep salt ocean. That is a place liquid water can exist. Europa Clipper is going to study the moon. It is not a lander, and it is not a life detector that has already answered.",
    standing: "A possible habitat. No confirmed life.",
    source: "NASA Europa Clipper",
  },
  {
    id: "enceladus",
    name: "Enceladus",
    kind: "planet",
    when: "Plumes sampled by Cassini",
    where: "Moon of Saturn",
    summary:
      "Geysers at the south pole spray ocean water into space. Cassini found salts and organic molecules in that spray. Organic molecules are carbon chemistry. They are not organisms.",
    standing: "A possible habitat. No confirmed life.",
    source: "NASA / ESA Cassini",
  },
  {
    id: "mars-perseverance",
    name: "Mars, Perseverance",
    kind: "planet",
    when: "Landed 18 February 2021",
    where: "Jezero crater, Mars",
    summary:
      "The rover is caching rocks from a dried lake and river, for a possible later return to Earth. Ancient water is not the same as ancient life. No sample has been accepted as a fossil.",
    standing: "A search for past life. No confirmed fossil.",
    source: "NASA Mars 2020",
  },
  {
    id: "alh84001",
    name: "Allan Hills 84001",
    kind: "planet",
    when: "Found 1984; claim announced 1996",
    where: "A meteorite from Mars, found in Antarctica",
    summary:
      "A NASA team said tiny shapes and chemicals in the rock might be fossils of Martian microbes. Later work showed those clues have non-biological explanations. The claim did not become a consensus.",
    standing: "Not accepted as life.",
    source: "McKay and colleagues, Science, 1996, and the replies",
  },
  {
    id: "venus-phosphine",
    name: "Phosphine on Venus",
    kind: "planet",
    when: "Claimed 2020",
    where: "The cloud decks of Venus",
    summary:
      "A team reported phosphine, a gas that on Earth is mostly made by life. Later analyses disagreed about whether the gas was there, and how much. Venus’s surface is hot enough to melt lead. The clouds are a harsh acid.",
    standing: "Disputed detection. Not confirmed life.",
    source: "Greaves and colleagues, 2020, and the replies",
  },
  {
    id: "drake",
    name: "Drake equation",
    kind: "claim",
    when: "Written 1961",
    where: "A meeting at Green Bank",
    summary:
      "A way to arrange the unknowns: stars, planets, the fraction with life, the fraction that signal, and how long they do it. Every term after the star count is a guess.",
    standing: "A question written as a formula. Not a census.",
    source: "Frank Drake, 1961",
  },
  {
    id: "fermi",
    name: "Fermi's question",
    kind: "claim",
    when: "About 1950",
    where: "A conversation, later a literature",
    summary:
      "If life is common and some of it travels or signals, why is there no confirmed visit and no confirmed signal? The silence has many possible reasons. It is not evidence of a hidden fleet.",
    standing: "An open question. Not a cover-up finding.",
    source: "The question associated with Enrico Fermi",
  },
  {
    id: "blue-book",
    name: "Project Blue Book",
    kind: "report",
    when: "1952–1969",
    where: "United States Air Force",
    summary:
      "The Air Force logged 12,618 sightings. It left 701 unidentified. Its public close-out said the unexplained cases were not a defence threat and did not show extraterrestrial vehicles.",
    standing: "Closed. Unidentified is not the same as alien.",
    source: "U.S. Air Force Project Blue Book",
  },
  {
    id: "roswell",
    name: "Roswell debris",
    kind: "report",
    when: "July 1947, explained in Air Force reports of 1994 and 1997",
    where: "Near Roswell, New Mexico",
    summary:
      "A rancher found debris. The first press note said a flying disc, then a weather balloon. The 1994 Air Force report identified a Project Mogul balloon train. The 1997 report tied later “body” stories to crash-test dummies from the 1950s.",
    standing: "Official account: a balloon project. Not confirmed wreckage of a craft.",
    source: "U.S. Air Force, The Roswell Report",
  },
  {
    id: "navy-videos",
    name: "Three Navy videos",
    kind: "report",
    when: "Recorded 2004 and 2015, released 2020",
    where: "FLIR1, Gimbal, and GoFast",
    summary:
      "The Pentagon confirmed these are real Navy infrared recordings of objects the crews could not identify at the time. A real video of an unknown object is not an identification.",
    standing: "Authentic footage. Objects not identified as extraterrestrial.",
    source: "U.S. Department of Defense, April 2020",
  },
  {
    id: "nasa-uap",
    name: "NASA UAP independent study",
    kind: "report",
    when: "Report released 14 September 2023",
    where: "NASA",
    summary:
      "An outside team told NASA how to study unidentified anomalous phenomena with open data. It did not find evidence that the reports are extraterrestrial. It said the existing data are too poor to settle the question.",
    standing: "No evidence of an extraterrestrial origin in the study. Better data was the recommendation.",
    source: "NASA",
    href: "https://science.nasa.gov/uap/",
  },
  {
    id: "aaro",
    name: "AARO",
    kind: "report",
    when: "Office established July 2022",
    where: "U.S. Department of War",
    summary:
      "The All-domain Anomaly Resolution Office is the U.S. government office for unidentified anomalous phenomena. Most cases it resolves are balloons, satellites, birds, and similar. A September 2025 information paper says AARO has found no evidence of extraterrestrial beings or technology to date.",
    standing: "No evidence of extraterrestrial beings or technology, as of that paper.",
    source: "AARO",
    href: "https://www.aaro.mil/",
  },
  {
    id: "odni-2021",
    name: "ODNI preliminary assessment",
    kind: "report",
    when: "25 June 2021",
    where: "U.S. Office of the Director of National Intelligence",
    summary:
      "The public assessment covered 144 reports, mostly from U.S. Navy and other military sources between 2004 and 2021. One was identified with high confidence as a balloon. The rest lacked enough data to identify. Lack of an identification is not an identification.",
    standing: "Mostly unresolved for lack of data. Not a finding of extraterrestrial craft.",
    source: "ODNI, Preliminary Assessment: Unidentified Aerial Phenomena",
  },
  {
    id: "condon",
    name: "Condon Report",
    kind: "report",
    when: "1968",
    where: "University of Colorado, for the Air Force",
    summary:
      "Edward Condon’s study told the Air Force that further UFO study was unlikely to add to science, and that nothing in the cases showed extraterrestrial origin. Critics said the conclusion was written ahead of the case work. Blue Book closed the next year.",
    standing: "An official study with critics. Not a detection, and not the last word for all time.",
    source: "Scientific Study of Unidentified Flying Objects, 1968",
  },
  {
    id: "aaro-history",
    name: "AARO historical record",
    kind: "report",
    when: "Volume I, 8 March 2024",
    where: "Review of U.S. government UAP efforts since 1945",
    summary:
      "The office reviewed claimed secret programs to retrieve craft and bodies. It reported no empirical evidence that any U.S. investigation confirmed a sighting as extraterrestrial technology. Named allegations, it said, were ordinary programs misread.",
    standing: "No confirmed off-world technology in that historical review.",
    source: "AARO Historical Record Report, Volume I",
  },
  {
    id: "congress-2023",
    name: "2023 congressional hearing",
    kind: "report",
    when: "26 July 2023",
    where: "U.S. House Oversight Committee",
    summary:
      "Pilots described objects they could not identify. David Grusch testified that the government holds retrieved craft and biologics. He did not present those objects. Testimony under oath is a claim on the record. It is not the object itself.",
    standing: "Sworn claims. No public physical evidence at the hearing.",
    source: "U.S. House hearing, Unidentified Anomalous Phenomena",
  },
  {
    id: "greys",
    name: "Greys",
    kind: "claim",
    when: "A figure in stories from the later 20th century",
    where: "Books, films, and abduction accounts",
    summary:
      "A small grey humanoid with large dark eyes. The image is widespread. No body, tissue, or craft has been verified as belonging to such a being.",
    standing: "Folklore. Not a documented species.",
    source: "No verified specimen",
  },
  {
    id: "ancient-astronauts",
    name: "Ancient astronaut claims",
    kind: "claim",
    when: "Popular from the 1960s",
    where: "Readings of old art and buildings",
    summary:
      "The claim says old monuments and texts record visitors from other worlds. Archaeologists account for the same stones, paintings, and writing as human work. A hard thing to build is not a visitor.",
    standing: "Not confirmed contact.",
    source: "The claim, against the archaeological record",
  },
  {
    id: "federation-claim",
    name: "A galactic federation",
    kind: "claim",
    when: "A modern belief, and the name of this ship",
    where: "Spiritual and contactee literature",
    summary:
      "Some people say a council of other worlds is already in contact. Nothing in the public scientific record confirms that council. On this ship the name is a courtesy, and the kin deck says so.",
    standing: "A belief, and a fiction on this hull. Not a documented government.",
    source: "This ship’s own label",
  },
  {
    id: "kin-band",
    name: "The six kin on Lumen",
    kind: "fiction",
    when: "Written for this ship",
    where: "The Kin deck",
    summary:
      "Veyra Quill and the other five are courtesy voices. Their planets, poems, and bands were made for the story. They are not in any sky catalog.",
    standing: "Fiction. Not a sky contact.",
    source: "Kin deck, labeled on the hull",
  },
];
