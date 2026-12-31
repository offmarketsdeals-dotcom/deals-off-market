// The street field often already holds the full formatted address
// ("1 Center St, Newark, NJ 07102"). Only add city/state/zip when they are missing,
// so the line never repeats itself.
export const formatAddress = (address, { zip = true } = {}) => {
  if (!address) return '';
  const street = String(address.streetAddress || '').trim();
  const city = String(address.city || '').trim();
  const state = String(address.state || '').trim();
  const zipCode = String(address.zipCode || '').trim();
  const low = street.toLowerCase();
  const hasCity = city && low.includes(city.toLowerCase());
  const hasZip = zipCode && street.includes(zipCode);
  // Full address already in the street field: show it as typed.
  if (street && (hasZip || (hasCity && street.split(',').length >= 3))) return street;
  const parts = [street];
  if (city && !hasCity) parts.push(city);
  if (state && !low.includes(state.toLowerCase())) parts.push(state);
  let out = parts.filter(Boolean).join(', ');
  if (zip && zipCode && !hasZip) out += out ? ` ${zipCode}` : zipCode;
  return out;
};

// Visitors who are not signed in never see the house number. The server already
// masks its answers; these helpers keep the screen safe if a full value arrives.
export const HIDDEN_NUMBER = '••••';

const UNIT = /(?:,\s*)?(?:\b(?:apt|apartment|unit|suite|ste)\b\.?\s*#?\s*|#\s*)[\w-]*\d[\w-]*/gi;
// A leading house number ("4321", "12-34", "N2345", "22B"), but not an ordinal street ("130th St").
const HOUSE_NUMBER = /(^|,)(\s*)(?![NSEW]?\d+(?:st|nd|rd|th)\b)([NSEW]?\d[\w/-]*)(?=\s+[^\d\s,])/gi;

// "4321 W 130th St Apt 2" -> "•••• W 130th St". Safe to run twice.
export const maskStreet = (street) =>
  String(street || '')
    .replace(UNIT, '')
    .replace(HOUSE_NUMBER, `$1$2${HIDDEN_NUMBER}`)
    .trim();

// Map links and exact coordinates written into free text point at the building.
const LOCATORS = /(?:https?:\/\/)?(?:www\.)?(?:maps\.app\.goo\.gl|goo\.gl\/maps|maps\.google\.[a-z.]+|google\.[a-z.]+\/maps|maps\.apple\.com)\S*|-?(?<!\d)\d{1,3}\.\d{4,}(?!\d)/gi;

// Removes this listing's house number from titles, descriptions and other free text.
const scrubNumber = (value, street) => {
  const text = typeof value === 'string' ? value.replace(LOCATORS, HIDDEN_NUMBER) : value;
  const match = /^\s*([NSEW]?\d[\w/-]*)\s+([^\s,]+)/i.exec(String(street || ''));
  if (!text || !match || /^\d+(st|nd|rd|th)$/i.test(match[1])) return text;
  const [, number, word] = match;
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
  let out = String(text).replace(new RegExp(`\\b${esc(number)}(?=\\s+${esc(word)})`, 'gi'), HIDDEN_NUMBER);
  // One and two digit numbers are too common (beds, baths) to remove on their own.
  if (number.length > 2) out = out.replace(new RegExp(`(?<![$\\d,.])\\b${esc(number)}\\b(?![,.]\\d)`, 'gi'), HIDDEN_NUMBER);
  return out;
};

// Removes this listing's unit number too: "7B" anywhere, a plain number only after "unit"/"apt"/"#".
const scrubUnit = (value, address) => {
  if (typeof value !== 'string') return value;
  const found = [address?.unit, ...(String(address?.streetAddress || '').match(UNIT) || [])];
  return found.filter(Boolean).reduce((text, raw) => {
    const unit = String(raw).replace(UNIT, (m) => m.match(/[\w-]*\d[\w-]*$/)[0]).trim();
    if (!/^[\w-]*\d[\w-]*$/.test(unit)) return text;
    let out = text.replace(new RegExp(`(\\b(?:apt|apartment|unit|suite|ste)\\b\\.?\\s*#?\\s*|#\\s*)${unit}\\b`, 'gi'), `$1${HIDDEN_NUMBER}`);
    if (/[a-z]/i.test(unit)) out = out.replace(new RegExp(`\\b${unit}\\b`, 'gi'), HIDDEN_NUMBER);
    return out;
  }, value);
};

// The listing as a visitor may see it: no house or unit number, approximate map point.
export const maskPropertyForGuest = (property) => {
  if (!property) return property;
  const address = property.location?.address;
  const street = address?.streetAddress;
  const coords = property.location?.coordinates;
  return {
    ...property,
    title: scrubUnit(scrubNumber(property.title, street), address),
    description: scrubUnit(scrubNumber(property.description, street), address),
    location: property.location && {
      ...property.location,
      address: address && { ...address, streetAddress: maskStreet(street), unit: undefined },
      coordinates: Array.isArray(coords) ? coords.map((n) => Math.round(Number(n) * 100) / 100) : coords,
    },
  };
};

// "Cleveland, OH 44111"
export const cityStateZip = (address) =>
  [address?.city, [address?.state, address?.zipCode || address?.zip].filter(Boolean).join(' ')]
    .filter(Boolean)
    .join(', ');

// "•••• W 130th St, Cleveland, OH 44111"
export const guestAddress = (address) =>
  [maskStreet(address?.streetAddress).split(',')[0], cityStateZip(address)].filter(Boolean).join(', ');
