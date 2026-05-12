import React from 'react';
import { Box, Typography } from '@mui/material';
import LocationOnIcon from '@mui/icons-material/LocationOn';

// Mobile card used by both ComparableSalesTable and RegularRentTable.
// Replaces the 6-column table on small screens so users don't have to
// scroll horizontally. Lays out address + city up top, then a divider,
// then price + specs (beds/baths/sqft) as compact chips below.
export default function CompCard({
  address,
  city,
  priceLabel,
  price,
  bedrooms,
  bathrooms,
  area,
}) {
  const priceDisplay = price ? `$${Number(price).toLocaleString()}` : '—';
  const specs = [
    bedrooms ? { label: 'Bed', value: bedrooms } : null,
    bathrooms ? { label: 'Bath', value: bathrooms } : null,
    area ? { label: 'SqFt', value: Number(area).toLocaleString() } : null,
  ].filter(Boolean);

  return (
    <Box
      sx={{
        position: 'relative',
        bgcolor: '#fff',
        border: '1px solid rgba(182, 138, 55, 0.22)',
        borderRadius: '12px',
        p: 1.75,
        boxShadow:
          '0 6px 14px -8px rgba(123, 90, 31, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.6)',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          bottom: 0,
          width: '3px',
          borderTopLeftRadius: '12px',
          borderBottomLeftRadius: '12px',
          background:
            'linear-gradient(180deg, #EFD58A 0%, #B68A37 60%, #7B5A1F 100%)',
        },
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.25, mb: 1 }}>
        <Box
          sx={{
            flexShrink: 0,
            mt: 0.25,
            width: 22,
            height: 22,
            borderRadius: '50%',
            bgcolor: 'rgba(182, 138, 55, 0.12)',
            color: '#7B5A1F',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <LocationOnIcon sx={{ fontSize: 14 }} />
        </Box>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            sx={{
              fontSize: '0.92rem',
              fontWeight: 700,
              color: '#161616',
              lineHeight: 1.3,
              wordBreak: 'break-word',
            }}
          >
            {address || '—'}
          </Typography>
          {city && (
            <Typography
              sx={{
                fontSize: '0.72rem',
                fontWeight: 600,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                color: '#7C786E',
                mt: 0.25,
              }}
            >
              {city}
            </Typography>
          )}
        </Box>
      </Box>

      <Box
        sx={{
          height: '1px',
          background:
            'linear-gradient(90deg, transparent 0%, rgba(182, 138, 55, 0.3) 50%, transparent 100%)',
          my: 1,
        }}
      />

      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1.5,
          flexWrap: 'wrap',
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography
            sx={{
              fontSize: '0.6rem',
              fontWeight: 700,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: '#7C786E',
              lineHeight: 1,
              mb: 0.4,
            }}
          >
            {priceLabel}
          </Typography>
          <Typography
            sx={{
              fontSize: '1.05rem',
              fontWeight: 800,
              color: '#7B5A1F',
              lineHeight: 1,
            }}
          >
            {priceDisplay}
          </Typography>
        </Box>
        {specs.length > 0 && (
          <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap' }}>
            {specs.map((s) => (
              <Box
                key={s.label}
                sx={{
                  display: 'inline-flex',
                  alignItems: 'baseline',
                  gap: 0.4,
                  px: 0.85,
                  py: 0.4,
                  borderRadius: '999px',
                  bgcolor: 'rgba(182, 138, 55, 0.08)',
                  border: '1px solid rgba(182, 138, 55, 0.18)',
                }}
              >
                <Typography
                  sx={{ fontSize: '0.78rem', fontWeight: 700, color: '#161616', lineHeight: 1 }}
                >
                  {s.value}
                </Typography>
                <Typography
                  sx={{
                    fontSize: '0.6rem',
                    fontWeight: 700,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    color: '#7B5A1F',
                    lineHeight: 1,
                  }}
                >
                  {s.label}
                </Typography>
              </Box>
            ))}
          </Box>
        )}
      </Box>
    </Box>
  );
}
