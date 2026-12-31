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

// Heading block and dark form card shared by the password-recovery pages.
export const Heading = ({ eyebrow, title, children }) => (
  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
    <Box component="span" sx={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.1em', color: INK_SOFT }}>{eyebrow}</Box>
    <Box component="h1" sx={{ m: 0, fontFamily: HEAD, fontWeight: 700, fontSize: { xs: 28, md: 40 }, lineHeight: { xs: '36px', md: '48px' }, letterSpacing: '-0.5px' }}>{title}</Box>
    <Box component="p" sx={{ m: 0, fontSize: 16, lineHeight: '24px', color: INK_SOFT, overflowWrap: 'anywhere' }}>{children}</Box>
  </Box>
);

export const cardSx = { bgcolor: '#121215', border: '1px solid #2E2E35', borderRadius: '16px', p: { xs: 2.5, sm: 4 }, color: ON_DARK, boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)', display: 'flex', flexDirection: 'column', gap: 2 };

export const submitSx = { width: '100%', height: 48, gap: 1, borderRadius: '10px', background: GOLD, color: INK, fontFamily: BODY, fontSize: 14, fontWeight: 600, '&:hover': { filter: 'brightness(1.05)' }, '&.Mui-focusVisible': { outline: '2px solid #F5DF9B', outlineOffset: 2 } };
