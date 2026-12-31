import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Container, Typography, Button, Stack, Divider, Skeleton } from '@mui/material';
import { Calendar, Banknote, Home, ArrowRight, ShieldCheck } from 'lucide-react';
import ApiService from '../../api/api_service';
import { maskStreet } from '../../utils/address';

// Premium black + gold + cream (matches /contact, the approved reference).
// One restrained gold accent — clean and professional, never colourful.
const GOLD = '#3A7D44';
const GOLD_LIGHT = '#A9CBAE';
const GOLD_DEEP = '#2C5E34';
const INK = '#161616';
const MUTED = '#7C786E';
// Near-solid forest green for eyebrow labels (clip technique).
const goldText = 'linear-gradient(135deg, #3A7D44 0%, #2C5E34 100%)';

const formatSoldDate = (d) => {
  const dt = new Date(d);
  if (isNaN(dt.getTime())) return 'Recently Sold';
  return `Sold ${dt.toLocaleString('en-US', { month: 'long' })} ${dt.getFullYear()}`;
};

const formatLocation = (it) =>
  [it.city, it.state].filter(Boolean).join(', ') + (it.zipCode ? ` ${it.zipCode}` : '');

const SoldPropertiesSection = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await ApiService.getRecentlySold(3);
        const live = (res?.data?.items || []).map((it) => ({
          address: localStorage.getItem('token') ? it.address : maskStreet(it.address),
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

  // Real data only — never dummy. Empty state renders when none is sold yet.
  const hasItems = items.length > 0;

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
              Recently Purchased Properties
            </Typography>
            <Typography sx={{ color: MUTED, fontSize: '1rem', lineHeight: 1.6 }}>
              Real Ohio properties purchased through our buyer network.
            </Typography>
          </Box>

          <Button
            onClick={() => navigate('/sold-properties')}
            sx={{
              flexShrink: 0,
              border: `1px solid ${GOLD}99`,
              backgroundColor: '#fff',
              color: GOLD,
              fontWeight: 700,
              fontSize: '0.95rem',
              px: 3,
              py: 1.4,
              borderRadius: '999px',
              textTransform: 'none',
              '&:hover': { backgroundColor: 'rgba(58,125,68,0.14)', borderColor: `${GOLD}99` },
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
                    border: '1px solid rgba(58,125,68,0.18)',
                  }}
                >
                  <Skeleton variant="rectangular" height={170} />
                  <Box sx={{ p: 2.5 }}>
                    <Skeleton width="70%" height={26} />
                    <Skeleton width="45%" height={18} />
                    <Divider sx={{ my: 1.75, borderColor: 'rgba(58,125,68,0.18)' }} />
                    <Skeleton width="90%" height={18} />
                  </Box>
                </Box>
              ))
            : !hasItems
            ? (
                /* Empty state — no real sold property yet. No dummy data. */
                <Box
                  sx={{
                    gridColumn: { xs: '1', sm: '1 / -1', lg: '1 / 4' },
                    borderRadius: '20px',
                    border: `1px dashed ${GOLD}55`,
                    background: 'linear-gradient(160deg, #FFFFFF 0%, #FBF7EF 100%)',
                    px: { xs: 3, md: 5 },
                    py: { xs: 5, md: 6 },
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
                  }}
                >
                  <Box
                    sx={{
                      width: 64,
                      height: 64,
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mb: 2.5,
                      background: 'rgba(58,125,68,0.10)',
                      border: `1px solid ${GOLD}44`,
                    }}
                  >
                    <Home size={28} color={GOLD_DEEP} />
                  </Box>
                  <Typography
                    sx={{
                      fontFamily: '"Sora", sans-serif',
                      fontWeight: 800,
                      color: INK,
                      fontSize: { xs: '1.25rem', md: '1.5rem' },
                      mb: 1,
                    }}
                  >
                    No sold properties to show yet
                  </Typography>
                  <Typography sx={{ color: MUTED, fontSize: '0.95rem', lineHeight: 1.6, maxWidth: 460 }}>
                    Recently sold deals will appear here as we close them through our investor
                    network. Be one of the first — submit your property today.
                  </Typography>
                </Box>
              )
            : items.map((p, i) => (
                <Box
                  key={i}
                  sx={{
                    borderRadius: '20px',
                    overflow: 'hidden',
                    backgroundColor: '#fff',
                    border: '1px solid rgba(58,125,68,0.18)',
                    boxShadow: '0 18px 40px -24px rgba(20,18,10,0.35)',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-6px)',
                      boxShadow: '0 24px 48px rgba(58,125,68,0.20)',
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
                        background: 'linear-gradient(90deg, #B88932 0%, #D9B65E 25%, #F5DF9B 50%, #D9B65E 75%, #B88932 100%)',
                        color: '#161616',
                        fontSize: '0.72rem',
                        fontWeight: 800,
                        letterSpacing: '0.08em',
                        boxShadow: '0 6px 16px rgba(58,125,68,0.4)',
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

                    <Divider sx={{ my: 1.75, borderColor: 'rgba(58,125,68,0.18)' }} />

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
              boxShadow: '0 18px 40px -24px rgba(58,125,68,0.5)',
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
                background: 'rgba(58,125,68,0.12)',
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
                background: 'linear-gradient(90deg, #B88932 0%, #D9B65E 25%, #F5DF9B 50%, #D9B65E 75%, #B88932 100%)',
                color: '#161616',
                fontWeight: 800,
                fontSize: '0.92rem',
                py: 1.4,
                borderRadius: '10px',
                textTransform: 'none',
                boxShadow: '0 12px 28px -10px rgba(44,94,52,0.55)',
                '&:hover': { backgroundColor: GOLD_DEEP, transform: 'translateY(-2px)' },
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
