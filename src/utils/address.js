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
