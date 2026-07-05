// Canonical gold palette — matches Home page (HeroSection, SectionHeader, Navbar)
export const GOLD = '#B68A37';
export const GOLD_HIGHLIGHT = '#EFD58A';
export const GOLD_BRIGHT = '#D9B45F';
export const GOLD_DEEP = '#7B5A1F';
export const GOLD_INK = '#1B1408';

export const PAGE_BG = '#F7F3E9';
export const CREAM = '#FBF7EC';
export const CREAM_SOFT = '#FBFAF7';

export const INK_HEADING = '#161616';
export const INK_BODY = '#3A3A3A';
export const INK_MUTED = '#7C786E';

export const goldText =
  'linear-gradient(135deg, #EFD58A 0%, #C9A14E 45%, #8C6920 100%)';

export const goldButtonShine = `linear-gradient(
  90deg,
  #8C6920 0%,
  #F5DC9A 25%,
  #B68A37 50%,
  #F5DC9A 75%,
  #8C6920 100%
)`;

export const goldRing = 'linear-gradient(135deg, #7B5A1F 0%, #EFD58A 50%, #B68A37 100%)';
export const goldBar = 'linear-gradient(90deg, #7B5A1F 0%, #EFD58A 50%, #7B5A1F 100%)';

export const goldChip = {
  bgcolor: 'rgba(182, 138, 55, 0.12)',
  color: GOLD_DEEP,
  fontWeight: 700,
};

export const goldCard = {
  backgroundColor: '#fff',
  borderRadius: 3,
  border: '1px solid rgba(182, 138, 55, 0.15)',
  boxShadow: '0 4px 20px rgba(123, 90, 31, 0.06)',
};

export const goldButtonSx = {
  background: goldButtonShine,
  color: GOLD_INK,
  fontWeight: 800,
  textTransform: 'none',
  borderRadius: 999,
  px: 3.5,
  py: 1.2,
  boxShadow: '0 8px 24px -8px rgba(182, 138, 55, 0.55), inset 0 1px 0 rgba(255,255,255,0.35)',
  transition: 'transform 0.2s ease, box-shadow 0.2s ease',
  '&:hover': {
    background: goldButtonShine,
    transform: 'translateY(-2px)',
    boxShadow: '0 12px 28px -6px rgba(182, 138, 55, 0.65), inset 0 1px 0 rgba(255,255,255,0.35)',
  },
  '&.Mui-disabled': {
    background: 'rgba(182, 138, 55, 0.35)',
    color: 'rgba(27, 20, 8, 0.5)',
  },
};

export const goldOutlineButtonSx = {
  color: GOLD,
  borderColor: 'rgba(182, 138, 55, 0.45)',
  fontWeight: 700,
  textTransform: 'none',
  borderRadius: 999,
  '&:hover': {
    borderColor: GOLD,
    bgcolor: 'rgba(182, 138, 55, 0.08)',
  },
};

export const sectionEyebrowSx = {
  fontSize: '0.72rem',
  fontWeight: 700,
  letterSpacing: '0.18em',
  textTransform: 'uppercase',
  color: GOLD,
  mb: 0.75,
};

export const sectionTitleSx = {
  fontFamily: '"Sora", "Inter", -apple-system, system-ui, sans-serif',
  fontWeight: 800,
  fontSize: '1.15rem',
  color: INK_HEADING,
  letterSpacing: '-0.015em',
};
