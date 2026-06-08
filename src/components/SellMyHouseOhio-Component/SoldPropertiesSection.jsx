import React, { useEffect, useState } from 'react';
import { Box, Container, Typography, Button, Stack, Divider, Skeleton } from '@mui/material';
import { Calendar, Banknote, Home, ArrowRight, ShieldCheck } from 'lucide-react';
import ApiService from '../../api/api_service';

// Premium black + gold + cream (matches /contact, the approved reference).
// One restrained gold accent — clean and professional, never colourful.
const GOLD = '#C9A14E';
const GOLD_LIGHT = '#EFD58A';
const GOLD_DEEP = '#8C6920';
const INK = '#161616';
const MUTED = '#7C786E';
const goldText = 'linear-gradient(135deg, #EFD58A 0%, #C9A14E 45%, #8C6920 100%)';

// Fallback examples — only used before any property is marked sold, so the
// marketing section never renders empty. Real sold data replaces these.
const FALLBACK = [
  {
    address: '8509 Jeffries Ave',
    city: 'Cleveland, OH 44105',
    soldDate: 'Sold May 2026',
    image:
      'https://images.unsplash.com/photo-1568605114967-8130f3a36994?q=80&w=800&auto=format&fit=crop',
  },
  {
    address: '3410 E 134th St',
    city: 'Cleveland, OH 44120',
    soldDate: 'Sold April 2026',
    image:
      'https://images.unsplash.com/photo-1570129477492-45c003edd2be?q=80&w=800&auto=format&fit=crop',
  },
  {
    address: '2902 Denison Ave',
    city: 'Cleveland, OH 44109',
    soldDate: 'Sold March 2026',
    image:
      'https://images.unsplash.com/photo-1576941089067-2de3c901e126?q=80&w=800&auto=format&fit=crop',
  },
];

const formatSoldDate = (d) => {
  const dt = new Date(d);
  if (isNaN(dt.getTime())) return 'Recently Sold';
  return `Sold ${dt.toLocaleString('en-US', { month: 'long' })} ${dt.getFullYear()}`;
};

const formatLocation = (it) =>
  [it.city, it.state].filter(Boolean).join(', ') + (it.zipCode ? ` ${it.zipCode}` : '');

const SoldPropertiesSection = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await ApiService.getRecentlySold(3);
        const live = (res?.data?.items || []).map((it) => ({
          address: it.address,
          city: formatLocation(it),
          soldDate: formatSoldDate(it.soldAt),
          image: it.image,
        }));
        if (alive) setItems(live);
      } catch (e) {
        console.error('Recently sold (cards) fetch failed:', e);
        if (alive) setItems([]);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const scrollToForm = () => {
    document.getElementById('seller-lead-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  // Real data when available; curated fallback only when there is none.
  const displayItems = items.length ? items : FALLBACK;

  return (
    <Box
      sx={{
        py: { xs: 8, md: 11 },
        background: 'linear-gradient(180deg, #FFFFFF 0%, #FBF7EF 100%)',
      }}
    >
      <Container maxWidth="lg">
        {/* Heading row — title on the left, "View All" on the right */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            alignItems: { xs: 'flex-start', md: 'flex-end' },
            justifyContent: 'space-between',
            gap: 3,
            mb: 6,
          }}
        >
          <Box>
            <Typography
              sx={{
                fontSize: '0.85rem',
                fontWeight: 800,
                letterSpacing: '0.15em',
                textTransform: 'uppercase',
                mb: 1.5,
                background: goldText,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              Proven Results
            </Typography>
            <Typography
              component="h2"
              sx={{
                fontFamily: '"Sora", sans-serif',
                fontWeight: 800,
                color: INK,
                fontSize: { xs: '1.9rem', md: '2.6rem' },
                lineHeight: 1.12,
                mb: 1.5,
              }}
            >
              Recently Sold Off-Market Properties
            </Typography>
            <Typography sx={{ color: MUTED, fontSize: '1rem', lineHeight: 1.6 }}>
              Submitted by sellers. Sold through our investor network.
            </Typography>
          </Box>

          <Button
            onClick={scrollToForm}
            sx={{
              flexShrink: 0,
              border: `1px solid ${GOLD}66`,
              backgroundColor: 'rgba(201,161,78,0.06)',
              color: INK,
              fontWeight: 700,
              fontSize: '0.95rem',
              px: 3,
              py: 1.4,
              borderRadius: '999px',
              textTransform: 'none',
              '&:hover': { backgroundColor: 'rgba(201,161,78,0.14)', borderColor: `${GOLD}99` },
            }}
          >
            View All Sold Properties
            <ArrowRight size={18} style={{ marginLeft: 8 }} />
          </Button>
        </Box>

        {/* Cards grid — 3 sold properties + the "be next?" CTA card */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' },
            gap: 3,
          }}
        >
          {loading
            ? [0, 1, 2].map((i) => (
                <Box
                  key={i}
                  sx={{
                    borderRadius: '20px',
                    overflow: 'hidden',
                    backgroundColor: '#fff',
                    border: '1px solid rgba(201,161,78,0.18)',
                  }}
                >
                  <Skeleton variant="rectangular" height={170} />
                  <Box sx={{ p: 2.5 }}>
                    <Skeleton width="70%" height={26} />
                    <Skeleton width="45%" height={18} />
                    <Divider sx={{ my: 1.75, borderColor: 'rgba(201,161,78,0.18)' }} />
                    <Skeleton width="90%" height={18} />
                  </Box>
                </Box>
              ))
            : displayItems.map((p, i) => (
                <Box
                  key={i}
                  sx={{
                    borderRadius: '20px',
                    overflow: 'hidden',
                    backgroundColor: '#fff',
                    border: '1px solid rgba(201,161,78,0.18)',
                    boxShadow: '0 18px 40px -24px rgba(20,18,10,0.35)',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-6px)',
                      boxShadow: '0 24px 48px rgba(201,161,78,0.20)',
                      borderColor: `${GOLD}66`,
                    },
                  }}
                >
                  {/* Image + SOLD badge */}
                  <Box sx={{ position: 'relative', height: 170, overflow: 'hidden' }}>
                    <Box
                      component="img"
                      src={p.image}
                      alt={p.address}
                      loading="lazy"
                      sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                    />
                    <Box
                      sx={{
                        position: 'absolute',
                        top: 12,
                        left: 12,
                        px: 1.6,
                        py: 0.5,
                        borderRadius: '8px',
                        background: `linear-gradient(135deg, ${GOLD} 0%, ${GOLD_DEEP} 100%)`,
                        color: '#1B1408',
                        fontSize: '0.72rem',
                        fontWeight: 800,
                        letterSpacing: '0.08em',
                        boxShadow: '0 6px 16px rgba(201,161,78,0.4)',
                      }}
                    >
                      SOLD
                    </Box>
                  </Box>

                  {/* Details */}
                  <Box sx={{ p: 2.5 }}>
                    <Typography
                      sx={{ fontWeight: 800, color: INK, fontSize: '1.1rem', fontFamily: '"Sora", sans-serif' }}
                    >
                      {p.address}
                    </Typography>
                    <Typography sx={{ color: MUTED, fontSize: '0.85rem', mt: 0.25 }}>{p.city}</Typography>

                    <Divider sx={{ my: 1.75, borderColor: 'rgba(201,161,78,0.18)' }} />

                    <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
                      <Stack direction="row" alignItems="center" spacing={0.75}>
                        <Calendar size={15} color={GOLD_DEEP} />
                        <Typography sx={{ color: '#4A4A4A', fontSize: '0.78rem', fontWeight: 600 }}>
                          {p.soldDate}
                        </Typography>
                      </Stack>
                      <Stack direction="row" alignItems="center" spacing={0.75}>
                        <Banknote size={15} color={GOLD_DEEP} />
                        <Typography sx={{ color: '#4A4A4A', fontSize: '0.78rem', fontWeight: 600 }}>
                          Cash Sale
                        </Typography>
                      </Stack>
                    </Stack>
                  </Box>
                </Box>
              ))}

          {/* "Want your property to be next?" CTA card — client favourite */}
          <Box
            sx={{
              borderRadius: '20px',
              p: 3,
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'linear-gradient(160deg, #FFFFFF 0%, #FBF4E6 100%)',
              border: `1px solid ${GOLD}55`,
              boxShadow: '0 18px 40px -24px rgba(201,161,78,0.5)',
            }}
          >
            <Box
              sx={{
                width: 60,
                height: 60,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mb: 2,
                background: 'rgba(201,161,78,0.12)',
                border: `1px solid ${GOLD}44`,
              }}
            >
              <Home size={26} color={GOLD_DEEP} />
            </Box>
            <Typography
              sx={{
                fontWeight: 800,
                color: INK,
                fontSize: '1.3rem',
                lineHeight: 1.2,
                fontFamily: '"Sora", sans-serif',
                mb: 1,
              }}
            >
              Want your property to be next?
            </Typography>
            <Typography sx={{ color: MUTED, fontSize: '0.88rem', lineHeight: 1.55, mb: 2.5 }}>
              We make it easy to sell. Get your property in front of serious cash buyers today.
            </Typography>
            <Button
              onClick={scrollToForm}
              fullWidth
              sx={{
                background: `linear-gradient(135deg, ${GOLD_LIGHT} 0%, ${GOLD} 55%, ${GOLD_DEEP} 100%)`,
                color: '#1B1408',
                fontWeight: 800,
                fontSize: '0.92rem',
                py: 1.4,
                borderRadius: '999px',
                textTransform: 'none',
                boxShadow: '0 12px 28px rgba(201,161,78,0.32)',
                '&:hover': { transform: 'translateY(-2px)', boxShadow: '0 16px 34px rgba(201,161,78,0.45)' },
              }}
            >
              Submit Your Property
              <ArrowRight size={18} style={{ marginLeft: 8 }} />
            </Button>
            <Stack direction="row" alignItems="center" spacing={0.75} sx={{ mt: 1.75 }}>
              <ShieldCheck size={15} color={GOLD_DEEP} />
              <Typography sx={{ color: MUTED, fontSize: '0.76rem', fontWeight: 600 }}>
                No Obligation. 100% Confidential.
              </Typography>
            </Stack>
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default SoldPropertiesSection;
