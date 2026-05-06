import { Box, Typography, Stack, Link, Divider } from '@mui/material';
import { Star, Home as HomeIcon, Facebook, Instagram, Linkedin, Twitter } from 'lucide-react';
import OffMarketLogo from '../../assets/offmarket-logo.png';
import { useNavigate } from 'react-router-dom';

const GOLD = '#C49A00';
const GOLD_LIGHT = '#E5C76B';
const GOLD_BRIGHT = '#F2D27A';
const GOLD_DEEP = '#8C6D00';

const goldGradient = `linear-gradient(135deg, ${GOLD_BRIGHT} 0%, ${GOLD} 50%, ${GOLD_DEEP} 100%)`;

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
        color: '#fff',
        fontSize: '0.95rem',
        fontWeight: 700,
        letterSpacing: '0.04em',
        mb: 0.85,
      }}
    >
      {children}
    </Typography>
    <Box
      sx={{
        width: 32,
        height: 2,
        background: goldGradient,
        borderRadius: 1,
      }}
    />
  </Box>
);

const FooterLink = ({ children, onClick, href, bold }) => {
  const sharedSx = {
    color: 'rgba(255, 255, 255, 0.62)',
    fontSize: '0.84rem',
    fontWeight: bold ? 700 : 400,
    cursor: 'pointer',
    textDecoration: 'none',
    display: 'inline-block',
    width: 'fit-content',
    background: 'transparent !important',
    backgroundColor: 'transparent !important',
    border: 'none',
    outline: 'none !important',
    boxShadow: 'none !important',
    WebkitTapHighlightColor: 'transparent',
    transition: 'color 0.2s ease',
    '&:hover': { color: GOLD_LIGHT },
    '&:focus, &:focus-visible, &:active': {
      outline: 'none !important',
      background: 'transparent !important',
      boxShadow: 'none !important',
      color: GOLD_LIGHT,
    },
  };

  const handleKey = (e) => {
    if (onClick && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      onClick(e);
    }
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
      onKeyDown={handleKey}
      sx={sharedSx}
    >
      {children}
    </Box>
  );
};

const SocialIcon = ({ Icon, href, label }) => (
  <Link
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    aria-label={label}
    sx={{
      width: 34,
      height: 34,
      borderRadius: '50%',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      border: '1px solid rgba(196, 154, 0, 0.4)',
      background:
        'linear-gradient(135deg, rgba(196, 154, 0, 0.1) 0%, rgba(196, 154, 0, 0.02) 100%)',
      color: GOLD_LIGHT,
      transition: 'all 0.25s ease',
      '&:hover': {
        background: goldGradient,
        color: '#1a1407',
        borderColor: GOLD_BRIGHT,
        transform: 'translateY(-2px)',
      },
    }}
  >
    <Icon size={15} strokeWidth={2} />
  </Link>
);

const Footer = () => {
  const navigate = useNavigate();

  const handleCityClick = (city) => {
    const { name, coords } = city;
    const params = new URLSearchParams({
      search: name,
      longitude: coords.lng,
      latitude: coords.lat,
      page: 1,
      limit: 10,
    });
    navigate(`/search?${params.toString()}`);
    window.scrollTo(0, 0);
  };

  const goTo = (path) => {
    navigate(path);
    window.scrollTo(0, 0);
  };

  return (
    <Box
      component="footer"
      sx={{
        position: 'relative',
        background:
          'radial-gradient(900px 400px at 100% 0%, rgba(196, 154, 0, 0.08) 0%, transparent 60%), linear-gradient(180deg, #0A0A0C 0%, #050506 100%)',
        color: '#fff',
        px: { xs: 3, sm: 5, md: 8 },
        pt: { xs: 6, md: 8 },
        pb: 3,
        borderTop: '1px solid rgba(196, 154, 0, 0.18)',
      }}
    >
      {/* Top accent rule */}
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          top: '-1px',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '200px',
          height: '1px',
          background: goldGradient,
          opacity: 0.7,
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
        {/* Brand + About */}
        <Stack spacing={2}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: 1.5,
                background: goldGradient,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 8px 20px rgba(196, 154, 0, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.35)',
              }}
            >
              <HomeIcon size={22} strokeWidth={2} color="#1a1407" />
            </Box>
            <Box>
              <Typography
                sx={{
                  fontFamily: '"Playfair Display", Georgia, serif',
                  fontStyle: 'italic',
                  fontWeight: 700,
                  fontSize: '1.35rem',
                  background: goldGradient,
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
                  color: '#fff',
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
              color: 'rgba(255, 255, 255, 0.65)',
              fontSize: '0.85rem',
              lineHeight: 1.65,
              maxWidth: 280,
            }}
          >
            Crafting Seamless Real Estate Experiences. Exclusive access to
            high-margin, off-market opportunities — invest with confidence.
          </Typography>

          {/* Socials */}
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

        {/* Quick Links (preserved from original) */}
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

        {/* For Investors (NEW from reference design) */}
        <Box>
          <ColumnHeader>For Investors</ColumnHeader>
          <Stack spacing={1.1}>
            <FooterLink onClick={() => goTo('/search')}>Browse New Deals</FooterLink>
            <FooterLink onClick={() => goTo('/user/buy-box')}>VIP Buy Box Setup</FooterLink>
            <FooterLink onClick={() => goTo('/our-services')}>Success Stories</FooterLink>
            <FooterLink onClick={() => goTo('/contact')}>FAQ</FooterLink>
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

        {/* Total Free Customer Care */}
        <Box>
          <ColumnHeader>Total Free Customer Care</ColumnHeader>
          <Stack spacing={1.5}>
            <Box>
              <Typography
                sx={{
                  color: 'rgba(255, 255, 255, 0.6)',
                  fontSize: '0.78rem',
                  mb: 0.5,
                }}
              >
                Email us anytime:
              </Typography>
              <Link
                href="mailto:sales@dealsoffmarket.com"
                underline="none"
                sx={{
                  color: GOLD_LIGHT,
                  fontSize: '0.86rem',
                  fontWeight: 600,
                  borderBottom: `1px solid ${GOLD}`,
                  pb: 0.25,
                  transition: 'color 0.2s ease',
                  '&:hover': { color: GOLD_BRIGHT },
                }}
              >
                sales@dealsoffmarket.com
              </Link>
            </Box>

            {/* Trustpilot widget */}
            <Box
              sx={{
                p: 1.5,
                borderRadius: 1.5,
                border: '1px solid rgba(196, 154, 0, 0.25)',
                background:
                  'linear-gradient(135deg, rgba(196, 154, 0, 0.06) 0%, rgba(196, 154, 0, 0.01) 100%)',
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
                  color: '#fff',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  letterSpacing: '0.04em',
                }}
              >
                Trustpilot{' '}
                <Box component="span" sx={{ color: 'rgba(255, 255, 255, 0.55)', fontWeight: 400 }}>
                  · 4.9 / 5
                </Box>
              </Typography>
            </Box>
          </Stack>
        </Box>
      </Box>

      {/* Divider */}
      <Divider
        sx={{
          maxWidth: 1280,
          mx: 'auto',
          mt: { xs: 5, md: 6 },
          mb: 2.5,
          borderColor: 'rgba(196, 154, 0, 0.15)',
        }}
      />

      {/* Bottom bar */}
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
        <Typography
          sx={{
            color: 'rgba(255, 255, 255, 0.45)',
            fontSize: '0.78rem',
          }}
        >
          © {new Date().getFullYear()} DealsOffMarket — All rights reserved.
        </Typography>
        <Typography
          sx={{
            color: 'rgba(255, 255, 255, 0.4)',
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
