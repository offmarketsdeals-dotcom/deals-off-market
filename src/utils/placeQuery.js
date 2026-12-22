// Turns a picked Google Places suggestion into Browse URL params.
// The API's `search` is a text match against one address field at a time, so a
// full "Cleveland, OH, USA" string never matches. Cities and addresses are
// searched by coordinates (`lng`/`lat`); states, countries and ZIPs are too
// large or too exact for a radius, so their own name is text-searched instead.
// `place` is only the label shown in the search box.
export const placeToQuery = (place) => {
  const loc = place?.geometry?.location;
  if (!loc) return null; // Enter pressed on free text: keep what was typed
  const types = place.types || [];
  const textType = ['postal_code', 'administrative_area_level_1', 'country'].find((t) => types.includes(t));
  const name = textType && place.address_components?.find((c) => c.types.includes(textType))?.long_name;
  if (name) return { search: name };
  return {
    lng: String(loc.lng()),
    lat: String(loc.lat()),
    place: place.formatted_address || place.name || '',
  };
};
