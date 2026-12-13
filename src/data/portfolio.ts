export interface MixCueItem {
  time: string;
  timeSec: number;
  artist: string;
  title: string;
}

export interface MixItem {
  id: string;
  num: string;
  title: string;
  series: string;
  genre: string;
  releaseDate: string;
  duration: string;
  durationSec: number;
  bpm: string;
  format: string;
  artworkSrc: string;
  artworkAlt: string;
  note: string;
  tracklist: MixCueItem[];
  audioUrl?: string;
  soundcloudUrl?: string;
  mixcloudUrl?: string;
  embedProvider: 'soundcloud' | 'mixcloud';
  embedUrl?: string;
  placeholder: boolean;
}

export interface GigItem {
  id: string;
  date: string;
  day: string;
  city: string;
  venue: string;
  event: string;
  category: 'club' | 'festival';
  billing: string;
  status: 'AVAILABLE' | 'LOW TICKETS' | 'GUESTLIST';
  placeholder: boolean;
}

export interface GalleryItem {
  id: string;
  frame: string;
  src: string;
  alt: string;
  caption: string;
  location: string;
  credit: string;
  objectPosition?: string;
  placeholder: boolean;
}

export const ABOUT_CONTENT = {
  eyebrow: '01 — ABOUT MONI',
  heading: 'Sculpted low-end tension, analog precision, and late-night propulsion.',
  lead: 'MONI is an electronic music artist, selector, and producer shaping club architecture around hypnotic techno, electro-percussive breaks, and dub-infused pressure.',
  paragraphs: [
    'PLACEHOLDER BIO — Emerging from late-night warehouse sessions and independent community radio, MONI built her sound at the intersection of raw hardware textures and surgical club pacing. Her sets reject predictable peaks in favor of patient, physical tension that evolves across three- and four-hour arcs.',
    'PLACEHOLDER BIO — Working across twin turntables, digital decks, and live modular effects, she treats every room as an acoustic instrument—balancing sub-bass weight with crisp, metallic percussion and stark negative space.',
  ],
  dossier: [
    { label: 'BASED IN', value: 'LONDON / BERLIN [PLACEHOLDER]' },
    { label: 'SONIC FOCUS', value: 'HYPNOTIC TECHNO · BREAKS · DUB' },
    { label: 'LIVE SETUP', value: '4-DECK HYBRID + ANALOG FX' },
    { label: 'REPRESENTATION', value: 'INDEPENDENT / WORLDWIDE' },
  ],
};

export const MIXES_LIST: MixItem[] = [
  {
    id: 'mix-01',
    num: '01',
    title: 'SUBSURFACE SESSION 04',
    series: 'MONI RADIO ARCHIVE · PLACEHOLDER',
    genre: 'Hypnotic Techno',
    releaseDate: '18 OCT 2026',
    duration: '62:14',
    durationSec: 3734,
    bpm: '134 BPM',
    format: 'Vinyl + Digital',
    artworkSrc: '/src/assets/images/mix_cover_subsurface_1797203261695.jpg',
    artworkAlt: 'Placeholder sleeve artwork for Subsurface Session 04 featuring concentric dark acoustic ripples and a single crimson line',
    note: 'Recorded live in one take during an unannounced late-night warehouse broadcast. Unreleased dubs and stripped percussion tools.',
    tracklist: [
      { time: '00:00', timeSec: 0, artist: 'Placeholder Artist 01', title: 'Opening Sub Pulse (Dub Mix)' },
      { time: '14:40', timeSec: 880, artist: 'Placeholder Artist 02', title: 'Metallic Tension Study' },
      { time: '33:15', timeSec: 1995, artist: 'Placeholder Artist 03', title: 'Concrete Resonance IV' },
      { time: '49:50', timeSec: 2990, artist: 'Placeholder Artist 04', title: 'Closing Drift (Unreleased)' },
    ],
    embedProvider: 'soundcloud',
    placeholder: true,
  },
  {
    id: 'mix-02',
    num: '02',
    title: 'CONCRETE ROOM // LIVE AT NIGHTFALL',
    series: 'CLUB RECORDING · PLACEHOLDER',
    genre: 'Electro Breaks',
    releaseDate: '29 AUG 2026',
    duration: '78:40',
    durationSec: 4720,
    bpm: '138 BPM',
    format: 'Peak Hour Rotary Capture',
    artworkSrc: '/src/assets/images/mix_cover_concrete_1797203261396.jpg',
    artworkAlt: 'Placeholder sleeve artwork for Concrete Room featuring dark textured concrete monolith and crimson aluminum block',
    note: 'Peak-hour excerpt captured directly from the rotary console. Heavy sub pressure layered with broken industrial rhythms.',
    tracklist: [
      { time: '00:00', timeSec: 0, artist: 'Placeholder Artist 05', title: 'Nightfall Intro Signal' },
      { time: '19:10', timeSec: 1150, artist: 'Placeholder Artist 06', title: 'Broken Wire Percussion' },
      { time: '42:05', timeSec: 2525, artist: 'Placeholder Artist 07', title: 'Rotary Pressure System' },
      { time: '64:30', timeSec: 3870, artist: 'Placeholder Artist 08', title: '04:00 AM Warehouse Exit' },
    ],
    embedProvider: 'mixcloud',
    placeholder: true,
  },
  {
    id: 'mix-03',
    num: '03',
    title: 'AFTERGLOW STUDIO SKETCHBOOK',
    series: 'ORIGINAL PRODUCTIONS · PLACEHOLDER',
    genre: 'Dub Techno',
    releaseDate: '12 JUN 2026',
    duration: '45:08',
    durationSec: 2708,
    bpm: '128 BPM',
    format: 'Analog Hardware Session',
    artworkSrc: '/src/assets/images/mix_cover_afterglow_1797203262452.jpg',
    artworkAlt: 'Placeholder sleeve artwork for Afterglow Studio Sketchbook showing matte black modular patch cables with crimson LED reflection',
    note: 'All-original studio hardware sketch blending analog chord stabs, tape delay feedback, and minimal modular basslines.',
    tracklist: [
      { time: '00:00', timeSec: 0, artist: 'MONI [Placeholder]', title: 'Tape Loop Sketch 01' },
      { time: '11:25', timeSec: 685, artist: 'MONI [Placeholder]', title: 'Submerged Chord Matrix' },
      { time: '24:50', timeSec: 1490, artist: 'MONI [Placeholder]', title: 'Modular Delay Feedback' },
      { time: '36:15', timeSec: 2175, artist: 'MONI [Placeholder]', title: 'Afterglow Fadeout' },
    ],
    embedProvider: 'soundcloud',
    placeholder: true,
  },
  {
    id: 'mix-04',
    num: '04',
    title: 'ZERO HOUR TRANSMISSION',
    series: 'GUEST MIX SERIES · PLACEHOLDER',
    genre: 'Deep Electro',
    releaseDate: '04 APR 2026',
    duration: '59:52',
    durationSec: 3592,
    bpm: '132 BPM',
    format: 'Vinyl Only',
    artworkSrc: '/src/assets/images/mix_cover_zerohour_1797203262899.jpg',
    artworkAlt: 'Placeholder sleeve artwork for Zero Hour Transmission showing dark vinyl record grooves with crimson geometric arc',
    note: 'All-vinyl warm-up study moving from atmospheric polyrhythms into crisp, driving club minimalism.',
    tracklist: [
      { time: '00:00', timeSec: 0, artist: 'Placeholder Artist 09', title: 'Zero Hour Warm-Up' },
      { time: '16:30', timeSec: 990, artist: 'Placeholder Artist 10', title: 'Polyrhythm Tool 02' },
      { time: '34:45', timeSec: 2085, artist: 'Placeholder Artist 11', title: 'Subsurface Groove' },
      { time: '48:10', timeSec: 2890, artist: 'Placeholder Artist 12', title: 'Transmission Close' },
    ],
    embedProvider: 'mixcloud',
    placeholder: true,
  },
];

export const GIGS_LIST: GigItem[] = [
  {
    id: 'gig-01',
    date: '16 JAN 2027',
    day: 'SAT',
    city: 'LONDON, UK',
    venue: 'VENUE PLACEHOLDER 01',
    event: 'WINTER SYSTEM · ROOM 2 (ALL NIGHT)',
    category: 'club',
    billing: 'HEADLINE · 4HR SET',
    status: 'AVAILABLE',
    placeholder: true,
  },
  {
    id: 'gig-02',
    date: '30 JAN 2027',
    day: 'SAT',
    city: 'BERLIN, DE',
    venue: 'WAREHOUSE PLACEHOLDER 02',
    event: 'SUBTERRANEAN EDITION 14',
    category: 'club',
    billing: 'MAIN FLOOR',
    status: 'LOW TICKETS',
    placeholder: true,
  },
  {
    id: 'gig-03',
    date: '14 FEB 2027',
    day: 'SUN',
    city: 'AMSTERDAM, NL',
    venue: 'CLUB PLACEHOLDER 03',
    event: 'CLOSING SUNDAY SERIES',
    category: 'club',
    billing: 'CLOSING SET',
    status: 'AVAILABLE',
    placeholder: true,
  },
  {
    id: 'gig-04',
    date: '06 MAR 2027',
    day: 'SAT',
    city: 'PARIS, FR',
    venue: 'FESTIVAL PLACEHOLDER 04',
    event: 'NOCTURNE ELECTRONIC ARTS',
    category: 'festival',
    billing: 'HYBRID LIVE / DJ',
    status: 'AVAILABLE',
    placeholder: true,
  },
  {
    id: 'gig-05',
    date: '27 MAR 2027',
    day: 'SAT',
    city: 'TOKYO, JP',
    venue: 'BASEMENT PLACEHOLDER 05',
    event: 'PACIFIC NIGHTS · EXTENDED',
    category: 'club',
    billing: 'SPECIAL GUEST',
    status: 'GUESTLIST',
    placeholder: true,
  },
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal-01',
    frame: 'FRAME 01',
    src: '/assets/aistudio/Photo_22-3-2026__6_27_13_pm__8__c4b7f582.jpg',
    alt: 'MONI performing behind the DJ booth framed by vertical red stage lasers and an overhead MONI LED display',
    caption: 'RED LASER STAGE · MAIN ROOM SET',
    location: 'LIVE PERFORMANCE ARCHIVE · 12 08 24',
    credit: 'MONI LIVE ARCHIVE',
    objectPosition: '50% 48%',
    placeholder: false,
  },
  {
    id: 'gal-02',
    frame: 'FRAME 02',
    src: '/assets/aistudio/Photo_5-3-2026__12_43_40_pm_81c2cb7d.jpg',
    alt: 'MONI behind Pioneer CDJ decks surrounded by floral booth arrangements and an intimate late-night crowd',
    caption: 'BOOTH SESSION · PIONEER CDJ SETUP',
    location: 'OPEN-AIR CLUB SET · LIVE FRAME',
    credit: 'MONI LIVE ARCHIVE',
    objectPosition: '50% 44%',
    placeholder: false,
  },
  {
    id: 'gal-03',
    frame: 'FRAME 03',
    src: '/assets/aistudio/Photo_2-3-2024__4_35_07_pm_bf569e62.jpg',
    alt: 'MONI cueing tracks on headphones over a Pioneer DJ mixer inside an industrial concrete stadium booth',
    caption: 'STADIUM CONSOLE · HEADPHONE CUE',
    location: 'CONCRETE BOOTH · LIVE SESSION',
    credit: 'MONI LIVE ARCHIVE',
    objectPosition: '50% 25%',
    placeholder: false,
  },
  {
    id: 'gal-04',
    frame: 'FRAME 04',
    src: '/assets/aistudio/Photo_22-3-2026__6_27_13_pm__12__1f7394d6.jpg',
    alt: 'MONI mixing at a daytime waterfront booth surrounded by a celebrating dancefloor crowd',
    caption: 'HARBOUR SESSION · DAYTIME DECKS',
    location: 'WATERFRONT BOOTH · LIVE FRAME',
    credit: 'MONI LIVE ARCHIVE',
    objectPosition: '50% 36%',
    placeholder: false,
  },
];
