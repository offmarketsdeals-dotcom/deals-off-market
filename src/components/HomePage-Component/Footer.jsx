import { Box, Typography, Stack, Divider } from '@mui/material';
import { Star, Home as HomeIcon, Facebook, Instagram, Linkedin, Twitter } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const FOOTER_BG = '#F5F1E5';
const FOOTER_BG_2 = '#EFEAD8';
const INK_HEADING = '#161616';
const INK_BODY = '#3F3F3F';
const INK_MUTED = '#6E6A60';

const GOLD_HIGHLIGHT = '#EFD58A';
const GOLD_BRIGHT = '#D9B45F';
const GOLD = '#B68A37';
const GOLD_DEEP = '#7B5A1F';

const goldGradient =
  'linear-gradient(135deg, #EFD58A 0%, #C9A14E 50%, #8C6920 100%)';
const goldText =
  'linear-gradient(135deg, #C9A14E 0%, #B68A37 50%, #8C6920 100%)';

const cityData = [
  { name: 'Chicago', coords: { lng: -87.6298, lat: 41.8781 } },
  { name: 'Los Angeles', coords: { lng: -118.2437, lat: 34.0522 } },
  { name: 'New Jersey', coords: { lng: -74.4057, lat: 40.0583 } },
  { name: 'New York', coords: { lng: -74.006, lat: 40.7128 } },
  { name: 'California', coords: { lng: -119.4179, lat: 36.7783 } },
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
    color: bold ? GOLD : INK_BODY,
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
    '&:hover': { color: GOLD_DEEP, transform: 'translateX(2px)' },
    '&:focus, &:focus-visible, &:active': {
      outline: 'none',
      background: 'transparent',
      color: GOLD_DEEP,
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

const SocialIcon = ({ Icon, href, label }) => (
  <Box
    component="a"
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    aria-label={label}
    sx={{
      width: 36,
      height: 36,
      borderRadius: '50%',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      border: `1px solid rgba(182, 138, 55, 0.4)`,
      background:
        'linear-gradient(135deg, rgba(232, 199, 122, 0.12) 0%, rgba(255, 255, 255, 0.4) 100%)',
      color: GOLD_DEEP,
      transition: 'all 0.25s ease',
      textDecoration: 'none',
      '&:hover': {
        background: goldGradient,
        color: '#FFF',
        borderColor: GOLD_BRIGHT,
        transform: 'translateY(-2px)',
        boxShadow: '0 8px 16px -6px rgba(143, 100, 30, 0.4)',
      },
    }}
  >
    <Icon size={15} strokeWidth={2} />
  </Box>
);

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
        borderTop: '1px solid rgba(182, 138, 55, 0.18)',
      }}
    >
      {/* Top center accent */}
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

      {/* Main grid */}
      <Box
        sx={{
          maxWidth: 1280,
          mx: 'auto',
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: '1fr 1fr',
            md: '1.5fr 1fr 1fr 1fr 1.2fr',
          },
          gap: { xs: 4, md: 5 },
        }}
      >
        {/* Brand */}
        <Stack spacing={2.25}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: '10px',
                background: goldGradient,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow:
                  '0 8px 18px -6px rgba(140, 100, 30, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.5)',
              }}
            >
              <HomeIcon size={24} strokeWidth={2} color="#1A1408" />
            </Box>
            <Box>
              <Typography
                sx={{
                  fontFamily: '"Playfair Display", Georgia, serif',
                  fontStyle: 'italic',
                  fontWeight: 700,
                  fontSize: '1.4rem',
                  background: goldText,
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                  lineHeight: 1,
                }}
              >
                Deals
              </Typography>
              <Typography
                sx={{
                  color: INK_HEADING,
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  letterSpacing: '0.18em',
                  textTransform: 'uppercase',
                  mt: 0.25,
                }}
              >
                Off Market
              </Typography>
            </Box>
          </Box>

          <Typography
            sx={{
              color: INK_MUTED,
              fontSize: '0.85rem',
              lineHeight: 1.65,
              maxWidth: 280,
            }}
          >
            Crafting Seamless Real Estate Experiences. Exclusive access to
            high-margin, off-market opportunities — invest with confidence.
          </Typography>

          <Stack direction="row" spacing={1} pt={0.5}>
            <SocialIcon
              Icon={Facebook}
              label="Facebook"
              href="https://www.facebook.com/dana.imber.2025"
            />
            <SocialIcon
              Icon={Instagram}
              label="Instagram"
              href="https://www.instagram.com/off_markets_deals/"
            />
            <SocialIcon
              Icon={Linkedin}
              label="LinkedIn"
              href="https://www.linkedin.com/in/dana-imber-1430161a3/"
            />
            <SocialIcon Icon={Twitter} label="Twitter" href="#" />
          </Stack>
        </Stack>

        {/* Quick Links (preserved original) */}
        <Box>
          <ColumnHeader>Quick Links</ColumnHeader>
          <Stack spacing={1.1}>
            <FooterLink onClick={() => goTo('/terms-of-use')}>Terms of Use</FooterLink>
            <FooterLink onClick={() => goTo('/privacy-policy')}>Privacy Policy</FooterLink>
            <FooterLink onClick={() => goTo('/our-services')}>Our Services</FooterLink>
            <FooterLink onClick={() => goTo('/contact')}>Contact</FooterLink>
            <FooterLink onClick={() => goTo('/exclusive-deals')} bold>
              Get Exclusive Deals
            </FooterLink>
          </Stack>
        </Box>

        {/* For Investors (NEW from reference) */}
        <Box>
          <ColumnHeader>For Investors</ColumnHeader>
          <Stack spacing={1.1}>
            <FooterLink onClick={() => goTo('/search')}>Browse New Deals</FooterLink>
            <FooterLink onClick={() => goTo('/user/buy-box')}>VIP Buy Box Setup</FooterLink>
            <FooterLink onClick={() => goTo('/our-services')}>Success Stories</FooterLink>
            <FooterLink onClick={() => goTo('/contact')}>FAQ</FooterLink>
          </Stack>
        </Box>

        {/* Discovery (preserved original) */}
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

        {/* Total Free Customer Care */}
        <Box>
          <ColumnHeader>Total Free Customer Care</ColumnHeader>
          <Stack spacing={1.75}>
            <Box>
              <Typography sx={{ color: INK_MUTED, fontSize: '0.78rem', mb: 0.5 }}>
                Email us anytime:
              </Typography>
              <Box
                component="a"
                href="mailto:sales@dealsoffmarket.com"
                sx={{
                  color: GOLD_DEEP,
                  fontSize: '0.86rem',
                  fontWeight: 600,
                  textDecoration: 'none',
                  borderBottom: `1px solid ${GOLD_BRIGHT}`,
                  pb: '2px',
                  transition: 'color 0.2s ease',
                  '&:hover': { color: GOLD },
                }}
              >
                sales@dealsoffmarket.com
              </Box>
            </Box>

            {/* Trustpilot widget */}
            <Box
              sx={{
                p: 1.5,
                borderRadius: '10px',
                border: '1px solid rgba(182, 138, 55, 0.25)',
                background: 'rgba(255, 255, 255, 0.55)',
                backdropFilter: 'blur(4px)',
                width: 'fit-content',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.4, mb: 0.5 }}>
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star
                    key={i}
                    size={14}
                    fill="#00B67A"
                    color="#00B67A"
                    strokeWidth={0}
                  />
                ))}
              </Box>
              <Typography
                sx={{
                  color: INK_HEADING,
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  letterSpacing: '0.02em',
                }}
              >
                Trustpilot{' '}
                <Box
                  component="span"
                  sx={{ color: INK_MUTED, fontWeight: 400 }}
                >
                  · 4.9 / 5
                </Box>
              </Typography>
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
          borderColor: 'rgba(182, 138, 55, 0.18)',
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
