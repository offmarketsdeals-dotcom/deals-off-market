import React from 'react';
import { Box } from '@mui/material';
import { US_STATE_PATHS } from './_us_state_paths';

// Two-letter code lookup for "City, State" or full-name "City, New York"
// strings coming back from topLocations. Falls back to null when nothing
// in the string maps to a US state — those locations simply don't get a
// dot on the map (the legend below still lists them).
const US_STATE_FROM_NAME = {
  alabama: 'AL', alaska: 'AK', arizona: 'AZ', arkansas: 'AR', california: 'CA',
  colorado: 'CO', connecticut: 'CT', delaware: 'DE', florida: 'FL', georgia: 'GA',
  hawaii: 'HI', idaho: 'ID', illinois: 'IL', indiana: 'IN', iowa: 'IA',
  kansas: 'KS', kentucky: 'KY', louisiana: 'LA', maine: 'ME', maryland: 'MD',
  massachusetts: 'MA', michigan: 'MI', minnesota: 'MN', mississippi: 'MS', missouri: 'MO',
  montana: 'MT', nebraska: 'NE', nevada: 'NV', 'new hampshire': 'NH', 'new jersey': 'NJ',
  'new mexico': 'NM', 'new york': 'NY', 'north carolina': 'NC', 'north dakota': 'ND', ohio: 'OH',
  oklahoma: 'OK', oregon: 'OR', pennsylvania: 'PA', 'rhode island': 'RI', 'south carolina': 'SC',
  'south dakota': 'SD', tennessee: 'TN', texas: 'TX', utah: 'UT', vermont: 'VT',
  virginia: 'VA', washington: 'WA', 'west virginia': 'WV', wisconsin: 'WI', wyoming: 'WY',
};

const codeFromLocationName = (raw) => {
  if (!raw) return null;
  const parts = String(raw).split(',').map((x) => x.trim()).filter(Boolean);
  for (const piece of [...parts].reverse()) {
    if (/^[A-Za-z]{2}$/.test(piece)) return piece.toUpperCase();
    const named = US_STATE_FROM_NAME[piece.toLowerCase()];
    if (named) return named;
  }
  return null;
};

// Real-data choropleth — every state in the lower-48 (plus AK/HI repositioned
// Albers-style) is drawn from the public-domain US states GeoJSON. Fill
// intensity is proportional to the per-state buyer count from topLocations.
// No dummy data: states with zero buyers stay on the cream base.
const USStatesMap = ({
  topLocations = [],
  gold = '#B68A37',
  goldDark = '#7B5A1F',
  base = '#F2EDDF',
}) => {
  // Aggregate buyer counts per state code.
  const perState = {};
  topLocations.forEach((l) => {
    const code = codeFromLocationName(l.name);
    if (!code) return;
    perState[code] = (perState[code] || 0) + (l.count || 0);
  });
  const maxPerState = Math.max(1, ...Object.values(perState));

  return (
    <Box sx={{ position: 'relative', width: '100%', aspectRatio: '1.6 / 1' }}>
      <svg viewBox="0 0 960 600" preserveAspectRatio="xMidYMid meet" width="100%" height="100%" style={{ display: 'block' }}>
        {Object.entries(US_STATE_PATHS).map(([code, d]) => {
          const count = perState[code] || 0;
          if (count === 0) {
            return (
              <path
                key={code}
                d={d}
                fill={base}
                stroke="rgba(255,255,255,0.85)"
                strokeWidth={0.7}
              >
                <title>{`${code}`}</title>
              </path>
            );
          }
          // Active state — scale opacity 0.35 → 1 by relative count so the
          // hottest state reads darkest; weakest still clearly differentiated
          // from the cream base.
          const intensity = 0.35 + 0.65 * (count / maxPerState);
          return (
            <path
              key={code}
              d={d}
              fill={count === maxPerState ? goldDark : gold}
              fillOpacity={intensity}
              stroke="rgba(255,255,255,0.85)"
              strokeWidth={0.7}
            >
              <title>{`${code}: ${count} buyer${count === 1 ? '' : 's'}`}</title>
            </path>
          );
        })}
      </svg>
    </Box>
  );
};

export default USStatesMap;
