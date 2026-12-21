const city = 'თბილისი, ვერა';
const street = 'სოფიკო ჭიაურელის ქ. 16';
const entrance = 'მეორე სადარბაზო';

/** About Us and new in-person meeting defaults share this location. */
export const tmCenterLocation = {
  city, street, entrance,
  address: `${city}, ${street}, ${entrance}`,
  mapsUrl: 'https://maps.app.goo.gl/W1US48i64FUsu7ps8',
  embedUrl: 'https://www.google.com/maps?q=41.7101393,44.7803032&z=17&output=embed',
  mapTitle: `თბილისი, ${street} — Google Maps`,
} as const;

/** Expand only the former default for display; custom meeting locations stay intact. */
export function meetingDisplayAddress(location: string | null) {
  return location === `${city}, ${street}` ? tmCenterLocation.address : location;
}
