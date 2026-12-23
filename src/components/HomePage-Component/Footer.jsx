import { Box, Typography, Stack, Divider } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import OffMarketLogo from '../../assets/offmarket-logo.png';

// Dark luxury footer per client final feedback
const FOOTER_BG = '#0F1011';
const FOOTER_BG_2 = '#1A1B1D';
const INK_HEADING = '#F5F1E5';
const INK_BODY = '#C8C4B8';
const INK_MUTED = '#8C8A82';

const GOLD_HIGHLIGHT = '#EFD58A';
const GOLD_BRIGHT = '#D9B45F';
const GOLD = '#B68A37';
const GOLD_DEEP = '#7B5A1F';

const goldGradient =
  'linear-gradient(135deg, #EFD58A 0%, #C9A14E 50%, #8C6920 100%)';

const cityData = [
  { name: 'Chicago', coords: { lng: -87.6298, lat: 41.8781 } },
  { name: 'Los Angeles', coords: { lng: -118.2437, lat: 34.0522 } },
  { name: 'New York', coords: { lng: -74.006, lat: 40.7128 } },
  { name: 'Cleveland', coords: { lng: -81.6944, lat: 41.4993 } },
];

const ColumnHeader = ({ children }) => (
  <Box sx={{ mb: 1.75 }}>
    <Typography
      sx={{
        color: INK_HEADING,
        fontSize: '0.96rem',
        fontWeight: 700,
        letterSpacing: '0.01em',
        mb: 0.85,
      }}
    >
      {children}
    </Typography>
    <Box
      sx={{
        width: '28px',
        height: '2px',
        background: goldGradient,
        borderRadius: '2px',
      }}
    />
  </Box>
);

const FooterLink = ({ children, onClick, href, bold }) => {
  const sharedSx = {
    color: bold ? GOLD_HIGHLIGHT : INK_BODY,
    fontSize: '0.86rem',
    fontWeight: bold ? 700 : 400,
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
      longitude: city.coords.lng,
      latitude: city.coords.lat,
      page: 1,
      limit: 10,
    });
    navigate(`/search?${params.toString()}`);
    window.scrollTo(0, 0);
  };

  return (
    <Box
      component="footer"
      sx={{
        position: 'relative',
        background: `linear-gradient(180deg, ${FOOTER_BG} 0%, ${FOOTER_BG_2} 100%)`,
        color: INK_BODY,
        px: { xs: 3, sm: 5, md: 8 },
        pt: { xs: 6, md: 8 },
        pb: 3,
        borderTop: '1px solid rgba(182, 138, 55, 0.3)',
      }}
    >
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          top: '-1px',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '180px',
          height: '2px',
          background: goldGradient,
          borderRadius: '0 0 4px 4px',
          opacity: 0.85,
        }}
      />

      <Box
        sx={{
          maxWidth: 1280,
          mx: 'auto',
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr 1fr',
            sm: '1fr 1fr 1fr',
            md: '1.3fr 0.85fr 0.95fr 0.95fr 0.95fr 1.1fr',
          },
          gap: { xs: 4, md: 3.5 },
        }}
      >
        {/* Brand: compact — logo + tagline + socials only */}
        <Stack
          spacing={1.75}
          alignItems="flex-start"
          sx={{ textAlign: 'left', gridColumn: { xs: '1 / -1', sm: 'auto' } }}
        >
          <Box
            component="img"
            src={OffMarketLogo}
            alt="Deals Off Market"
            sx={{
              display: 'block',
              height: 56,
              width: 'auto',
              objectFit: 'contain',
              alignSelf: 'flex-start',
              marginLeft: 0,
              borderRadius: '10px',
            }}
          />

          <Typography
            sx={{
              color: INK_MUTED,
              fontSize: '0.82rem',
              lineHeight: 1.6,
              maxWidth: 240,
              textAlign: 'left',
            }}
          >
            Crafting Seamless Real Estate Experiences.
          </Typography>
        </Stack>

        {/* Quick Links (preserved) */}
        <Box>
          <ColumnHeader>Quick Links</ColumnHeader>
          <Stack spacing={1.1}>
            <FooterLink onClick={() => goTo('/terms-of-use')}>Terms of Use</FooterLink>
            <FooterLink onClick={() => goTo('/business-responsibility')}>Business Responsibility</FooterLink>
            <FooterLink onClick={() => goTo('/privacy-policy')}>Privacy Policy</FooterLink>
            <FooterLink onClick={() => goTo('/refund-policy')}>Refund Policy</FooterLink>
            <FooterLink onClick={() => goTo('/our-services')}>Our Services</FooterLink>
            <FooterLink onClick={() => goTo('/contact')}>Contact</FooterLink>
            <FooterLink onClick={() => goTo('/exclusive-deals')} bold>
              Get Exclusive Deals
            </FooterLink>
          </Stack>
        </Box>

        {/* For Investors */}
        <Box>
          <ColumnHeader>For Investors</ColumnHeader>
          <Stack spacing={1.1}>
            <FooterLink onClick={() => goTo('/search')}>Browse New Deals</FooterLink>
            <FooterLink onClick={() => goTo('/user/buy-box')}>VIP Buy Box Setup</FooterLink>
            <FooterLink onClick={() => goTo('/our-services')}>Success Stories</FooterLink>
            <FooterLink onClick={() => goTo('/contact')}>FAQ</FooterLink>
          </Stack>
        </Box>

        {/* For Sellers (NEW from client request) */}
        <Box>
          <ColumnHeader>For Sellers</ColumnHeader>
          <Stack spacing={1.1}>
            <FooterLink onClick={() => goTo('/user/post-property')}>Sell Your Deal</FooterLink>
            <FooterLink onClick={() => goTo('/our-services')}>How it Works</FooterLink>
            <FooterLink onClick={() => goTo('/user/post-property')}>Submit a Property</FooterLink>
            <FooterLink onClick={() => goTo('/contact')}>Contact</FooterLink>
          </Stack>
        </Box>

        {/* Discovery */}
        <Box>
          <ColumnHeader>Discovery</ColumnHeader>
          <Stack spacing={1.1}>
            {cityData.map((city) => (
              <FooterLink key={city.name} onClick={() => handleCityClick(city)}>
                {city.name}
              </FooterLink>
            ))}
          </Stack>
        </Box>

        {/* Total Free Customer Care (email) */}
        <Box sx={{ gridColumn: { xs: '1 / -1', sm: 'auto' } }}>
          <ColumnHeader>Customer Care</ColumnHeader>
          <Stack spacing={1.5}>
            <Box>
              <Typography sx={{ color: INK_MUTED, fontSize: '0.74rem', mb: 0.4 }}>
                Email anytime:
              </Typography>
              <Box
                component="a"
                href="mailto:sales@dealsoffmarket.com"
                sx={{
                  color: GOLD_HIGHLIGHT,
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  textDecoration: 'none',
                  borderBottom: `1px solid ${GOLD_BRIGHT}`,
                  pb: '2px',
                  overflowWrap: 'anywhere',
                  transition: 'color 0.2s ease',
                  '&:hover': { color: '#fff' },
                }}
              >
                sales@dealsoffmarket.com
              </Box>
            </Box>
          </Stack>
        </Box>
      </Box>

      <Divider
        sx={{
          maxWidth: 1280,
          mx: 'auto',
          mt: { xs: 5, md: 6 },
          mb: 2.5,
          borderColor: 'rgba(182, 138, 55, 0.25)',
        }}
      />

      <Box
        sx={{
          maxWidth: 1280,
          mx: 'auto',
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 1.5,
        }}
      >
        <Typography sx={{ color: INK_MUTED, fontSize: '0.78rem' }}>
          © {new Date().getFullYear()} DealsOffMarket — All rights reserved.
        </Typography>
        <Typography
          sx={{
            color: INK_MUTED,
            fontSize: '0.75rem',
            fontStyle: 'italic',
          }}
        >
          Crafting Seamless Real Estate Experiences
        </Typography>
      </Box>
    </Box>
  );
};

export default Footer;
