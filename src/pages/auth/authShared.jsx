import React from 'react';
import { Box, InputBase } from '@mui/material';

// The client's account-page design: dark photo panel on the left, form on white.
export const GOLD = 'linear-gradient(90deg, #B88932 0%, #D9B65E 25%, #F5DF9B 50%, #D9B65E 75%, #B88932 100%)';
export const GOLD_ACCENT = '#D9B65E';
export const GOLD_DEEP = '#B88932';
export const INK = '#111113';
export const INK_SOFT = '#52525B';
export const ON_DARK = '#FAFAFA';
export const ON_DARK_SOFT = '#B4B4BC';
export const HEAD = '"Mulish", sans-serif';
export const BODY = '"Instrument Sans", sans-serif';
export const FONTS = 'https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600;700&family=Mulish:wght@600;700;800&display=swap';
export const GOOGLE_CLIENT_ID = '851212145505-cuf9u2dvcpme1kgjeqb4bcesu3ffe8vr.apps.googleusercontent.com';

export const Field = ({ label, icon, ...input }) => (
  <Box component="label" sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, minWidth: 0 }}>
    <Box component="span" sx={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.2px', lineHeight: '16px' }}>
      {label} <Box component="span" sx={{ color: GOLD_ACCENT }}>*</Box>
    </Box>
    <InputBase
      required
      fullWidth
      {...input}
      startAdornment={<Box aria-hidden sx={{ display: 'flex', color: ON_DARK_SOFT, mr: 1.25, '& svg': { fontSize: 16 } }}>{icon}</Box>}
      sx={{
        px: 1.5, height: 47, borderRadius: '10px', bgcolor: '#1E1E22', border: '1px solid #2E2E35', color: ON_DARK,
        fontFamily: BODY, fontSize: 14,
        '&.Mui-focused': { borderColor: GOLD_ACCENT, boxShadow: `0 0 0 1px ${GOLD_ACCENT}` },
        '& input::placeholder': { color: ON_DARK_SOFT, opacity: 1 },
        // Keep autofilled boxes dark.
        '& input:-webkit-autofill': { WebkitBoxShadow: '0 0 0 100px #1E1E22 inset', WebkitTextFillColor: ON_DARK },
      }}
    />
  </Box>
);

