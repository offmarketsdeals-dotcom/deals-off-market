import { Box } from '@mui/material';
import { Link } from 'react-router-dom';
import AnalyticsOutlinedIcon from '@mui/icons-material/AnalyticsOutlined';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import SmsOutlinedIcon from '@mui/icons-material/SmsOutlined';
import PersonAddAlt1OutlinedIcon from '@mui/icons-material/PersonAddAlt1Outlined';
import TuneIcon from '@mui/icons-material/Tune';
import HandshakeOutlinedIcon from '@mui/icons-material/HandshakeOutlined';

import Navbar from '../layouts/Navbar';
import { useApp } from '../context/AppContext';
import { D } from '../theme/design';
import findImg from '../assets/service-find.webp';
import sellImg from '../assets/service-sell.webp';
import matchImg from '../assets/service-match.webp';

// The client's "Our Services" design.
const FONTS = 'https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;600&family=Red+Hat+Mono:wght@600&family=Red+Hat+Text:wght@600;700&display=swap';
const HEAD = '"Red Hat Text", sans-serif';
const BODY = '"Instrument Sans", sans-serif';
const MONO = '"Red Hat Mono", monospace';
const INK = '#111111';
const SOFT = '#5A5A5A';
const LINE = '#E5E5E5';
const GOLD = '#D9B65E';
const GOLD_TEXT = '#9A7022';
const CHARCOAL = '#141414';
const PANEL = '#1E1E1E';
const DARK_LINE = '#2E2E2E';
const DARK_SOFT = '#B8B8B8';

const wrap = { maxWidth: 1280, mx: 'auto', px: { xs: 3, md: 4 } };
const h2 = { m: 0, fontFamily: HEAD, fontWeight: 700, fontSize: { xs: 28, md: 32 }, lineHeight: { xs: '36px', md: '40px' }, letterSpacing: '-0.25px', textWrap: 'balance' };
const h3 = { m: 0, fontFamily: HEAD, fontWeight: 700, fontSize: 22, lineHeight: '28px', letterSpacing: '-0.15px', textWrap: 'balance' };
const card = { height: '100%', bgcolor: '#fff', border: `1px solid ${LINE}`, borderRadius: '16px', boxShadow: '0 8px 24px rgba(17,17,17,0.05)', display: 'flex', flexDirection: 'column', overflow: 'hidden' };
const button = {
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center', alignSelf: 'flex-start',
  borderRadius: '8px', fontFamily: BODY, fontSize: 14, fontWeight: 600, lineHeight: '20px', textDecoration: 'none',
  '&:hover': { filter: 'brightness(1.06)' },
  '&:focus-visible': { outline: `2px solid ${GOLD}`, outlineOffset: 2 },
};
const blackButton = { ...button, bgcolor: INK, color: '#fff', px: 3, py: 1.25, '&:hover': { opacity: 0.88 } };
const goldButton = { ...button, background: D.shine, color: INK, px: 4, py: 1.75 };

const Tag = ({ children, gold, outline }) => (
  <Box component="span" sx={{
    display: 'inline-flex', alignItems: 'center', gap: 1, whiteSpace: 'nowrap', borderRadius: '8px', px: outline ? 2 : 3, py: 1.25,
    fontSize: 14, fontWeight: 600, lineHeight: '20px',
    ...(gold ? { background: D.shine, color: INK, border: '1px solid transparent' }
      : outline ? { border: `1px solid ${DARK_LINE}`, color: DARK_SOFT }
        : { bgcolor: '#111', border: '1px solid rgba(255,255,255,0.25)', color: '#fff', '& svg': { color: GOLD } }),
    '& svg': { fontSize: 20, ...(gold ? {} : { color: GOLD }) },
  }}>
    {children}
  </Box>
);

const Stat = ({ label, value, note, gold }) => (
  <Box sx={{ bgcolor: CHARCOAL, border: `1px solid ${DARK_LINE}`, borderRadius: '12px', p: 2, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
    <Box component="span" sx={{ fontSize: 14, fontWeight: 600, color: DARK_SOFT }}>{label}</Box>
    <Box component="span" sx={{ fontFamily: HEAD, fontWeight: 700, fontSize: 32, lineHeight: '40px', color: gold ? GOLD : '#fff' }}>{value}</Box>
    <Box component="span" sx={{ fontSize: 17, lineHeight: '26px', color: DARK_SOFT }}>{note}</Box>
  </Box>
);

const Viewer = ({ name, note, children }) => (
  <Box sx={{ bgcolor: CHARCOAL, border: `1px solid ${DARK_LINE}`, borderRadius: '12px', p: 2, display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, alignItems: { sm: 'center' }, justifyContent: 'space-between', gap: 2 }}>
    <Box>
      <Box sx={h3}>{name}</Box>
      <Box sx={{ fontSize: 17, lineHeight: '26px', color: DARK_SOFT }}>{note}</Box>
    </Box>
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, flexShrink: 0 }}>{children}</Box>
  </Box>
);

const STEPS = [
  { icon: <PersonAddAlt1OutlinedIcon />, title: 'Create Your Free Account', text: "Join DealsOffMarket for free and choose whether you're a buyer, investor, or property owner." },
  { icon: <TuneIcon />, title: 'Personalize Your Experience', text: 'Set up your Buy Box to receive matching property opportunities, or list your property to connect with interested buyers.' },
  { icon: <HandshakeOutlinedIcon />, title: 'Connect & Close Deals', text: 'Explore off-market opportunities, communicate directly with interested buyers or sellers, and take the next step toward closing your deal.' },
];

const OurServices = () => {
  document.title = 'Our Services — DealsOffMarket';
  const { isAuthenticated } = useApp();

  const services = [
    { img: findImg, alt: 'Residential investment home', title: 'Find Off-Market Deals', text: 'Explore exclusive investment opportunities, review property details, and discover your next deal.', cta: 'Browse Deals', to: '/search' },
    { img: sellImg, alt: 'House with a covered front porch', title: 'Sell Your Property', text: "List your off-market property, connect with interested buyers, and track who's viewing your listing.", cta: 'List a Property', to: isAuthenticated ? '/user/post-property' : '/signup?role=seller' },
    { img: matchImg, alt: 'DealsOffMarket property listings on a computer monitor', title: 'Smart Deal Matching', text: 'Create your personalized Buy Box and discover properties that match your investment criteria.', cta: 'Create Your Buy Box', to: isAuthenticated ? '/user/buy-box' : '/buy-box' },
  ];

  return (
    <>
      <link rel="stylesheet" href={FONTS} precedence="default" />
      <Navbar />
      <Box sx={{ bgcolor: '#fff', color: INK, fontFamily: BODY }}>
        <Box component="section" sx={{ ...wrap, pt: 7, pb: 4, textAlign: 'center' }}>
          <Box component="h1" sx={{ ...h2, fontSize: { xs: 32, md: 48 }, lineHeight: { xs: '40px', md: '56px' }, letterSpacing: '-0.5px', maxWidth: 768, mx: 'auto' }}>
            Real Estate Opportunities. <Box component="span" sx={{ color: GOLD_TEXT }}>Simplified.</Box>
          </Box>
          <Box component="p" sx={{ fontSize: 18, lineHeight: '27px', color: SOFT, maxWidth: 672, mx: 'auto', mt: 2, mb: 0 }}>
            Discover off-market properties, connect with buyers, and move your next deal forward.
          </Box>
        </Box>

        <Box component="section" aria-label="Marketplace services" sx={{ ...wrap, pt: 4, pb: 7, display: 'grid', gridTemplateColumns: { xs: 'minmax(0,1fr)', md: 'repeat(3, minmax(0,1fr))' }, gap: 3 }}>
          {services.map((s) => (
            <Box component="article" key={s.title} sx={card}>
              <Box sx={{ p: 2, pb: 0 }}>
                <Box component="img" src={s.img} alt={s.alt} sx={{ display: 'block', width: '100%', aspectRatio: '16 / 10', objectFit: 'cover', borderRadius: '12px', bgcolor: '#F7F7F7' }} />
              </Box>
              <Box sx={{ p: 3, flex: 1, display: 'flex', flexDirection: 'column', gap: 3 }}>
                <Box sx={{ flex: 1 }}>
                  <Box component="h2" sx={h3}>{s.title}</Box>
                  <Box component="p" sx={{ fontSize: 17, lineHeight: '26px', color: SOFT, mt: 1, mb: 0 }}>{s.text}</Box>
                </Box>
                <Box component={Link} to={s.to} sx={blackButton}>{s.cta}</Box>
              </Box>
            </Box>
          ))}
        </Box>

        <Box component="section" aria-label="Seller features" sx={{ bgcolor: CHARCOAL, color: '#fff' }}>
          <Box sx={{ ...wrap, py: 7, display: 'grid', gridTemplateColumns: { xs: 'minmax(0,1fr)', lg: 'minmax(0,5fr) minmax(0,7fr)' }, gap: { xs: 4, lg: 7 }, alignItems: 'center' }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, alignItems: 'flex-start' }}>
              <Box>
                <Box component="h2" sx={h2}>Know Who&apos;s Viewing Your Property.</Box>
                <Box component="p" sx={{ ...h3, color: GOLD, mt: 1, mb: 0 }}>Turn Views Into Conversations.</Box>
                <Box component="p" sx={{ fontSize: 20, lineHeight: '28px', color: DARK_SOFT, mt: 1.5, mb: 0 }}>
                  With the VIP plan, see which identifiable registered buyers are interested in your listing and contact them by email or SMS when permitted. Anonymous visitors remain private.
                </Box>
              </Box>
              <Box component={Link} to={isAuthenticated ? '/user/properties' : '/signup?role=seller'} sx={goldButton}>Explore Seller Features</Box>
            </Box>

            <Box sx={{ bgcolor: PANEL, border: `1px solid ${DARK_LINE}`, borderRadius: '16px', p: { xs: 2, sm: 3 }, display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 1, pb: 1, borderBottom: `1px solid ${DARK_LINE}` }}>
                <Box sx={{ ...h3, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <AnalyticsOutlinedIcon sx={{ color: GOLD }} />Seller Activity Dashboard
                </Box>
                <Box component="span" sx={{ fontFamily: MONO, fontWeight: 600, fontSize: 12, letterSpacing: '0.8px', textTransform: 'uppercase', color: GOLD, border: `1px solid ${DARK_LINE}`, borderRadius: '8px', px: 2, py: 0.75 }}>Sample Preview</Box>
              </Box>
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0,1fr)', sm: 'repeat(2, minmax(0,1fr))' }, gap: 2 }}>
                <Stat label="Total Property Views" value="48" note="Includes anonymous visits" />
                <Stat label="Unique Registered Viewers" value="12" note="Identified when permitted" gold />
              </Box>
              <Box sx={{ fontSize: 14, fontWeight: 600, textTransform: 'uppercase', color: DARK_SOFT }}>Registered Viewers &amp; Inquiries</Box>
              <Viewer name="David Miller" note="Registered Buyer · Viewed 2h ago">
                <Tag><MailOutlineIcon />Email</Tag>
                <Tag gold><SmsOutlinedIcon />SMS</Tag>
              </Viewer>
              <Viewer name="Sarah Jenkins" note="Registered Buyer · Inquiry sent 5h ago">
                <Tag><MailOutlineIcon />Email</Tag>
                <Tag outline>SMS Opted Out</Tag>
              </Viewer>
              <Box component="p" sx={{ m: 0, pt: 1, borderTop: `1px solid ${DARK_LINE}`, fontSize: 14, lineHeight: '20px', color: DARK_SOFT }}>
                Anonymous visitors remain private. Only identifiable registered buyers are shown, and email or SMS options appear only when permitted by privacy settings and buyer consent.
              </Box>
            </Box>
          </Box>
        </Box>

        <Box component="section" id="how-it-works" sx={{ bgcolor: '#FCFCFC', borderTop: '1px solid #F0F0F0' }}>
          <Box sx={{ ...wrap, py: 7 }}>
            <Box component="h2" sx={{ ...h2, textAlign: 'center', mb: 3 }}>How It Works</Box>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0,1fr)', md: 'repeat(3, minmax(0,1fr))' }, gap: 3 }}>
              {STEPS.map(({ icon, title, text }, i) => (
                <Box component="article" key={title} sx={{ ...card, p: 3, gap: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Box sx={{ width: 44, height: 44, borderRadius: '12px', bgcolor: '#F7F7F7', border: `1px solid ${LINE}`, display: 'grid', placeItems: 'center', color: GOLD_TEXT, '& svg': { fontSize: 26 } }}>
                      {icon}
                    </Box>
                    <Box component="span" sx={{ fontFamily: MONO, fontWeight: 600, fontSize: 32, color: GOLD_TEXT }}>{`0${i + 1}`}</Box>
                  </Box>
                  <Box>
                    <Box component="h3" sx={h3}>{title}</Box>
                    <Box component="p" sx={{ fontSize: 18, lineHeight: '27px', color: SOFT, mt: 0.5, mb: 0 }}>{text}</Box>
                  </Box>
                </Box>
              ))}
            </Box>
          </Box>
        </Box>

        <Box component="section" sx={{ bgcolor: PANEL, color: '#fff', textAlign: 'center', px: 3, py: 7 }}>
          <Box component="h2" sx={h2}>Your Next Deal Starts Here.</Box>
          <Box component="p" sx={{ fontSize: 18, lineHeight: '27px', color: DARK_SOFT, mt: 1, mb: 3 }}>
            Join DealsOffMarket and start exploring real estate opportunities.
          </Box>
          <Box component={Link} to={isAuthenticated ? '/user' : '/signup'} sx={goldButton}>
            {isAuthenticated ? 'Go to Your Dashboard' : 'Create Your Free Account'}
          </Box>
        </Box>
      </Box>
    </>
  );
};

export default OurServices;
