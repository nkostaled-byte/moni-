export const MODEL_IMAGE_URL =
  '/assets/aistudio/Photo_13-2-2023__7_49_48_pm__3_.jpg_ddd936db.png';

export const MODEL_ALT =
  'MONI, electronic music artist and DJ, portrait in profile';

export interface ArtistCard {
  id: string;
  title: string;
  lines: [string, string, string];
}

export const ARTIST_CARDS: Record<string, ArtistCard> = {
  profile: {
    id: 'profile',
    title: 'MONI · ARTIST',
    lines: [
      'Electronic music artist',
      'Hardware & vinyl selector',
      'Resident DJ & producer',
    ],
  },
  sets: {
    id: 'sets',
    title: 'LIVE SETS',
    lines: [
      'Hypnotic techno & breaks',
      'Hybrid four-deck sessions',
      'Club & festival bookings',
    ],
  },
  releases: {
    id: 'releases',
    title: 'RELEASES',
    lines: [
      'Original club productions',
      'Analog synth & dub edits',
      'Limited vinyl pressings',
    ],
  },
};

export const NAV_CARDS: Record<string, ArtistCard> = {
  music: {
    id: 'music',
    title: 'DISCOGRAPHY',
    lines: [
      'Afterglow EP · Out now',
      'Subsurface 12" · Vinyl',
      'Selected club mixes',
    ],
  },
  shows: {
    id: 'shows',
    title: 'TOUR DATES',
    lines: [
      'London · Fabric Room 2',
      'Berlin · Tresor',
      'Amsterdam · Garage Noord',
    ],
  },
  bio: {
    id: 'bio',
    title: 'MONI · STUDIO',
    lines: [
      'Independent DJ & producer',
      'Live hardware & vinyl sets',
      'Bookings · management@moni.fm',
    ],
  },
};

export function hitTestArtist(x: number, y: number): ArtistCard | null {
  if (x >= 592 && x <= 872 && y >= 65 && y <= 335) {
    return ARTIST_CARDS.profile;
  }
  if (x >= 562 && x <= 952 && y > 335 && y <= 590) {
    return ARTIST_CARDS.sets;
  }
  if (x >= 562 && x <= 952 && y > 590 && y <= 875) {
    return ARTIST_CARDS.releases;
  }
  return null;
}
