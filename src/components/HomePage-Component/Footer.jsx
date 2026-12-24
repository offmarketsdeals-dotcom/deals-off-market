import { Box, Typography, Stack } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import OffMarketLogo from '../../assets/offmarket-logo.png';

// Footer exactly as in the client's design.
const FOOTER_BG = '#1A1408';
const INK_HEADING = '#F5F2EC';
const INK_BODY = '#A7AFBB';
const GOLD_HIGHLIGHT = '#EFD58A';

const goldGradient = 'linear-gradient(90deg, #8C6920 0%, #D9B65E 50%, #8C6920 100%)';

// States are matched by name; cities also search around their centre.
const cityData = [
  { name: 'Chicago', coords: { lng: -87.6298, lat: 41.8781 } },
  { name: 'Los Angeles', coords: { lng: -118.2437, lat: 34.0522 } },
  { name: 'New Jersey' },
  { name: 'New York', coords: { lng: -74.006, lat: 40.7128 } },
  { name: 'California' },
];

const ColumnHeader = ({ children }) => (
  <Box sx={{ mb: '14px' }}>
    <Typography sx={{ color: INK_HEADING, fontSize: '1rem', fontWeight: 700, lineHeight: 1.3, mb: '8px' }}>{children}</Typography>
    <Box sx={{ width: 28, height: 2, background: goldGradient, borderRadius: '2px' }} />
  </Box>
);

const FooterLink = ({ children, onClick, href }) => {
  const sharedSx = {
    color: INK_BODY,
    fontSize: '0.82rem',
    fontWeight: 400,
    lineHeight: '20px',
    cursor: 'pointer',
    textDecoration: 'none',
    display: 'inline-block',
    width: 'fit-content',
    background: 'transparent',
    border: 'none',
    outline: 'none',
    padding: 0,
    fontFamily: 'inherit',
    textAlign: 'left',
    WebkitTapHighlightColor: 'transparent',
    transition: 'color 0.2s ease, transform 0.2s ease',
    '&:hover': { color: GOLD_HIGHLIGHT, transform: 'translateX(2px)' },
    '&:focus, &:focus-visible, &:active': {
      outline: 'none',
      background: 'transparent',
      color: GOLD_HIGHLIGHT,
    },
  };

  if (href) {
    return (
      <Box component="a" href={href} sx={sharedSx}>
        {children}
      </Box>
    );
  }
  return (
    <Box
      component="span"
      role="link"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (onClick && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick(e);
        }
      }}
      sx={sharedSx}
    >
      {children}
    </Box>
  );
};

const Footer = () => {
  const navigate = useNavigate();

  const goTo = (path) => {
    navigate(path);
    window.scrollTo(0, 0);
  };

  const handleCityClick = (city) => {
    const params = new URLSearchParams({
      search: city.name,
      ...(city.coords && { longitude: city.coords.lng, latitude: city.coords.lat }),
      page: 1,
      limit: 10,
    });
    navigate(`/search?${params.toString()}`);
    window.scrollTo(0, 0);
  };

  return (
    <Box component="footer" sx={{ position: 'relative', bgcolor: FOOTER_BG, color: INK_BODY }}>
      <Box
        aria-hidden
        sx={{ position: 'absolute', top: 24, left: '50%', transform: 'translateX(-50%)', width: 96, height: 2, background: goldGradient }}
      />

      <Box
        sx={{
          maxWidth: 1280,
          mx: 'auto',
          px: { xs: 3, md: 4 },
          pt: '64px',
          pb: '40px',
          display: 'grid',
          gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', sm: 'repeat(3, minmax(0, 1fr))', md: 'repeat(6, minmax(0, 1fr))' },
          alignItems: 'start',
          gap: { xs: 4, md: '32px' },
        }}
      >
        <Stack spacing="10px" alignItems="flex-start" sx={{ textAlign: 'left', gridColumn: { xs: '1 / -1', sm: 'auto' } }}>
          <Box component="img" src={OffMarketLogo} alt="Deals Off Market" sx={{ display: 'block', height: 56, width: 'auto', objectFit: 'contain', borderRadius: '10px' }} />
          <Typography sx={{ color: INK_BODY, fontSize: '0.82rem', lineHeight: '21px', maxWidth: 190 }}>
            Off-Market Real Estate Acquisition Marketplace.
          </Typography>
        </Stack>

        <Box>
          <ColumnHeader>Quick Links</ColumnHeader>
          <Stack spacing="4px">
            <FooterLink onClick={() => goTo('/terms-of-use')}>Terms of Use</FooterLink>
            <FooterLink onClick={() => goTo('/privacy-policy')}>Privacy Policy</FooterLink>
            <FooterLink onClick={() => goTo('/refund-policy')}>Refund Policy</FooterLink>
            <FooterLink onClick={() => goTo('/our-services')}>Our Services</FooterLink>
            <FooterLink onClick={() => goTo('/contact')}>Contact</FooterLink>
            <FooterLink onClick={() => goTo('/exclusive-deals')}>Get Exclusive Deals</FooterLink>
          </Stack>
        </Box>
        <Box>
          <ColumnHeader>For Investors</ColumnHeader>
          <Stack spacing="4px">
            <FooterLink onClick={() => goTo('/search')}>Browse New Deals</FooterLink>
            <FooterLink onClick={() => goTo('/user/buy-box')}>VIP Buy Box Setup</FooterLink>
            <FooterLink onClick={() => goTo('/our-services')}>Success Stories</FooterLink>
            <FooterLink onClick={() => goTo('/contact')}>FAQ</FooterLink>
          </Stack>
        </Box>
        <Box>
          <ColumnHeader>For Sellers</ColumnHeader>
          <Stack spacing="4px">
            <FooterLink onClick={() => goTo('/user/post-property')}>Sell Your Deal</FooterLink>
            <FooterLink onClick={() => goTo('/our-services')}>How it Works</FooterLink>
            <FooterLink onClick={() => goTo('/user/post-property')}>Submit a Property</FooterLink>
            <FooterLink onClick={() => goTo('/contact')}>Contact</FooterLink>
          </Stack>
        </Box>
        <Box>
          <ColumnHeader>Discovery</ColumnHeader>
          <Stack spacing="4px">
            {cityData.map((city) => (
              <FooterLink key={city.name} onClick={() => handleCityClick(city)}>
                {city.name}
              </FooterLink>
            ))}
          </Stack>
        </Box>

        <Box sx={{ gridColumn: { xs: '1 / -1', sm: 'auto' } }}>
          <ColumnHeader>Customer Care</ColumnHeader>
          <Typography sx={{ color: INK_BODY, fontSize: '0.82rem', lineHeight: '20px', mb: '4px' }}>Email anytime:</Typography>
          <Box
            component="a"
            href="mailto:sales@dealsoffmarket.com"
            sx={{
              color: GOLD_HIGHLIGHT,
              fontSize: '0.78rem',
              fontWeight: 700,
              textDecoration: 'none',
              borderBottom: '1px solid rgba(239, 213, 138, 0.6)',
              pb: '2px',
              overflowWrap: 'anywhere',
              '&:hover': { color: '#fff' },
            }}
          >
            sales@dealsoffmarket.com
          </Box>
        </Box>
      </Box>

      <Box sx={{ borderTop: '1px solid rgba(255, 255, 255, 0.05)' }}>
        <Box
          sx={{
            maxWidth: 1280,
            mx: 'auto',
            px: { xs: 3, md: 4 },
            py: '17px',
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            justifyContent: 'space-between',
            alignItems: 'center',
            textAlign: 'center',
            gap: 1,
          }}
        >
          <Typography sx={{ color: INK_BODY, fontSize: '0.82rem' }}>
            © {new Date().getFullYear()} DealsOffMarket — All rights reserved.
          </Typography>
          <Typography sx={{ color: INK_BODY, fontSize: '0.82rem' }}>Off-Market Real Estate Acquisition Marketplace</Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default Footer;
