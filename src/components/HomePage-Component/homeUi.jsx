// Shared pieces of the homepage, taken from the client's homepage mockup.
import { Box, Typography, Button, Skeleton } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import cardImg from '../../assets/cardimg.png';

export const C = {
  ink: '#111315',
  inkMuted: '#525866',
  surface: '#FFFFFF',
  band: '#F7F8FA',
  line: '#E2E5EB',
  dark: '#111315',
  darkRaised: '#1A1D21',
  darkLine: '#2C3038',
  onDark: '#F8F9FA',
  onDarkMuted: '#9CA3AF',
  gold: '#C9A14E',
  goldText: '#8C6920',
  goldLight: '#EFD58A',
  goldSubtle: '#FAF6EB',
};

export const headFont = '"Sora", "Inter", system-ui, sans-serif';
export const goldGradient = 'linear-gradient(135deg, #EFD58A 0%, #C9A14E 45%, #8C6920 100%)';
export const goldShine =
  'linear-gradient(90deg, #B68A37 0%, #F5DC9A 25%, #C9A14E 50%, #F5DC9A 75%, #B68A37 100%)';

const headline = (mobile, desktop) => ({
  fontFamily: headFont,
  fontWeight: 700,
  fontSize: { xs: mobile, md: desktop },
  lineHeight: 1.25,
  letterSpacing: '-0.5px',
});
export const h2Sx = headline('26px', '36px');
export const h3Sx = { fontFamily: headFont, fontWeight: 600, fontSize: '24px', lineHeight: '32px', letterSpacing: '-0.25px' };
export const titleSx = { fontFamily: headFont, fontWeight: 600, fontSize: '16px', lineHeight: '24px' };
export const eyebrowSx = {
  fontSize: '12px',
  lineHeight: '16px',
  fontWeight: 600,
  letterSpacing: '1.2px',
  textTransform: 'uppercase',
};

export const Wrap = ({ children, sx }) => (
  <Box sx={{ maxWidth: 1280, mx: 'auto', px: 3, ...sx }}>{children}</Box>
);

export const SectionHead = ({ eyebrow, title, text, dark, center }) => (
  <Box
    sx={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: center ? 'center' : 'flex-start',
      textAlign: center ? 'center' : 'left',
      gap: center ? 1 : 0.5,
    }}
  >
    <Typography sx={{ ...eyebrowSx, color: dark ? C.goldLight : C.goldText }}>{eyebrow}</Typography>
    <Typography component="h2" sx={{ ...h2Sx, color: dark ? C.onDark : C.ink }}>{title}</Typography>
    <Typography sx={{ fontSize: '15px', lineHeight: '24px', color: dark ? C.onDarkMuted : C.inkMuted, maxWidth: 672 }}>
      {text}
    </Typography>
  </Box>
);

export const goldButtonSx = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 1,
  px: 3,
  py: 1.5,
  borderRadius: '9999px',
  background: goldShine,
  color: C.ink,
  fontSize: '14px',
  lineHeight: '20px',
  fontWeight: 600,
  letterSpacing: '0.2px',
  textTransform: 'none',
  flexShrink: 0,
  transition: 'filter 0.2s ease',
  '&:hover': { background: goldShine, filter: 'brightness(1.06)' },
};

export const GoldButton = ({ to, href, arrow = true, icon, children, sx, ...rest }) => (
  <Button
    {...(to ? { component: RouterLink, to } : href ? { href } : {})}
    disableElevation
    sx={{ ...goldButtonSx, ...sx }}
    {...rest}
  >
    {icon}
    {children}
    {arrow && <ArrowRight size={16} />}
  </Button>
);

const fmtPrice = (n) => (n || n === 0 ? `$${Number(n).toLocaleString()}` : 'Price on request');

// Guests see only city and state, never the street address.
const addressLine = (location) => {
  const a = location?.address || {};
  const cityState = [a.city, a.state].filter(Boolean).join(', ');
  const signedIn = Boolean(localStorage.getItem('token'));
  return [signedIn && a.streetAddress, cityState].filter(Boolean).join(' • ') || 'Off-market property';
};

const gridSx = {
  display: 'grid',
  gridAutoFlow: { xs: 'column', sm: 'row' },
  gridAutoColumns: { xs: '82%', sm: 'auto' },
  gridTemplateColumns: { xs: 'none', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' },
  gap: { xs: 2, sm: 3 },
  overflowX: { xs: 'auto', sm: 'visible' },
  scrollSnapType: { xs: 'x mandatory', sm: 'none' },
  scrollbarWidth: 'none',
  '& > *': { scrollSnapAlign: 'start' },
};

// Four listing cards in a row. `label` and `detail` pick what each section shows.
export const DealGrid = ({ query, label, detail, outlined, dark, imageHeight = 176 }) => {
  const items = (query.data?.data || []).slice(0, 4);
  const note = { fontSize: '15px', color: dark ? C.onDarkMuted : C.inkMuted };

  if (query.isLoading) {
    return (
      <Box sx={gridSx}>
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} variant="rectangular" height={imageHeight + 130} sx={{ borderRadius: '16px', bgcolor: 'rgba(182,138,55,0.12)' }} />
        ))}
      </Box>
    );
  }
  if (query.isError) return <Typography color="error">{query.error?.message || 'Failed to load.'}</Typography>;
  if (!items.length) return <Typography sx={note}>No properties yet.</Typography>;

  return (
    <Box sx={gridSx}>
      {items.map((p) => (
        <Box
          key={p._id}
          component={RouterLink}
          to={`/property/${p._id}`}
          sx={{
            display: 'flex',
            flexDirection: 'column',
            bgcolor: C.surface,
            border: outlined ? `1px solid ${C.line}` : 'none',
            borderRadius: '16px',
            overflow: 'hidden',
            textDecoration: 'none',
            minWidth: 0,
          }}
        >
          <Box
            component="img"
            src={p.images?.[p.mainPhotoIndex || 0] || cardImg}
            onError={(e) => { if (e.currentTarget.dataset.fb) return; e.currentTarget.dataset.fb = '1'; e.currentTarget.src = cardImg; }}
            alt={addressLine(p.location)}
            sx={{ width: '100%', height: imageHeight, objectFit: 'cover', display: 'block' }}
          />
          <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
            <Typography sx={{ ...eyebrowSx, color: C.goldText }}>{label(p)}</Typography>
            <Typography component="h3" sx={{ fontFamily: headFont, fontWeight: 600, fontSize: '20px', lineHeight: '28px', color: C.ink }}>
              {fmtPrice(p.price)}
            </Typography>
            <Typography sx={{ fontSize: '13px', lineHeight: '20px', color: C.inkMuted }}>{addressLine(p.location)}</Typography>
            <Typography sx={{ fontSize: '13px', lineHeight: '20px', color: C.ink, pt: 0.5 }}>{detail(p)}</Typography>
          </Box>
        </Box>
      ))}
    </Box>
  );
};

export const specs = (p) =>
  [
    p.bedrooms ? `${p.bedrooms} bd` : null,
    p.bathrooms ? `${p.bathrooms} ba` : null,
    p.area ? `${Number(p.area).toLocaleString()} sqft` : null,
  ]
    .filter(Boolean)
    .join(' • ');
