import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Container, Typography, Button, Stack, Divider, Skeleton } from '@mui/material';
import { Calendar, Banknote, Home, ArrowLeft, ArrowRight, ShieldCheck } from 'lucide-react';
import ApiService from '../api/api_service';
import Footer from '../components/HomePage-Component/Footer';

// Premium black + gold + cream — matches /sellmyohiodeal (the approved reference).
const GOLD = '#C9A14E';
const GOLD_LIGHT = '#EFD58A';
const GOLD_DEEP = '#8C6920';
const INK = '#161616';
const MUTED = '#7C786E';
const GREEN = '#1E8E54';
const goldText = 'linear-gradient(135deg, #EFD58A 0%, #C9A14E 45%, #8C6920 100%)';

const PAGE_SIZE = 12;

const formatSoldDate = (d) => {
  const dt = new Date(d);
  if (isNaN(dt.getTime())) return 'Recently Sold';
  return `${dt.toLocaleString('en-US', { month: 'long' })} ${dt.getFullYear()}`;
};

const formatLocation = (it) =>
  [it.city, it.state].filter(Boolean).join(', ') + (it.zipCode ? ` ${it.zipCode}` : '');

const formatPrice = (price) => {
  const num = Number(price);
  return !isNaN(num) && isFinite(num) ? `$${num.toLocaleString()}` : null;
};

const SoldProperties = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    document.title = 'Recently Sold Off-Market Properties | OffMarket Deals';
  }, []);

  const fetchPage = useCallback(async (pageNum) => {
    const res = await ApiService.getRecentlySold(PAGE_SIZE, pageNum);
    const live = (res?.data?.items || []).map((it) => ({
      id: it.id,
      address: it.address,
      city: formatLocation(it),
      soldDate: formatSoldDate(it.soldAt),
      type: it.propertyType,
      price: formatPrice(it.price),
      image: it.image,
    }));
    return { live, count: res?.data?.count || 0, hasMore: !!res?.data?.hasMore };
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const { live, count: total, hasMore: more } = await fetchPage(1);
        if (alive) {
          setItems(live);
          setCount(total);
          setHasMore(more);
        }
      } catch (e) {
        console.error('Sold properties fetch failed:', e);
        if (alive) {
          setItems([]);
          setCount(0);
          setHasMore(false);
        }
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [fetchPage]);

  const loadMore = async () => {
    const next = page + 1;
    setLoadingMore(true);
    try {
      const { live, hasMore: more } = await fetchPage(next);
      setItems((prev) => [...prev, ...live]);
      setPage(next);
      setHasMore(more);
    } catch (e) {
      console.error('Load more sold failed:', e);
    } finally {
      setLoadingMore(false);
    }
  };

  const hasItems = items.length > 0;

  return (
    <>
      {/* Top bar — back to the funnel page */}
      <Box
        sx={{
          background: 'linear-gradient(180deg, #161616 0%, #1E1A12 100%)',
          color: '#fff',
          py: { xs: 5, md: 7 },
        }}
      >
        <Container maxWidth="lg">
          <Button
            onClick={() => navigate(-1)}
            startIcon={<ArrowLeft size={18} />}
            sx={{
              color: GOLD_LIGHT,
              textTransform: 'none',
              fontWeight: 600,
              mb: 3,
              px: 0,
              '&:hover': { backgroundColor: 'transparent', color: '#fff' },
            }}
          >
            Back
          </Button>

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
            Our Track Record
          </Typography>
          <Typography
            component="h1"
            sx={{
              fontFamily: '"Sora", sans-serif',
              fontWeight: 800,
              fontSize: { xs: '2rem', md: '3rem' },
              lineHeight: 1.12,
              mb: 1.5,
            }}
          >
            All Sold Off-Market Properties
          </Typography>
          <Typography sx={{ color: 'rgba(255,255,255,0.7)', fontSize: '1.05rem', maxWidth: 620 }}>
            Every deal we’ve closed through our network of cash investors in Ohio.
            {count > 0 ? ` ${count} ${count === 1 ? "property" : "properties"} sold so far.` : ''}
          </Typography>
        </Container>
      </Box>

      {/* Listing */}
      <Box sx={{ py: { xs: 6, md: 9 }, background: 'linear-gradient(180deg, #FFFFFF 0%, #FBF7EF 100%)', minHeight: '50vh' }}>
        <Container maxWidth="lg">
          {loading ? (
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' },
                gap: 3,
              }}
            >
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <Box key={i} sx={{ borderRadius: '20px', overflow: 'hidden', backgroundColor: '#fff', border: '1px solid rgba(201,161,78,0.18)' }}>
                  <Skeleton variant="rectangular" height={190} />
                  <Box sx={{ p: 2.5 }}>
                    <Skeleton width="70%" height={26} />
                    <Skeleton width="45%" height={18} />
                    <Divider sx={{ my: 1.75, borderColor: 'rgba(201,161,78,0.18)' }} />
                    <Skeleton width="90%" height={18} />
                  </Box>
                </Box>
              ))}
            </Box>
          ) : !hasItems ? (
            /* Empty state — no real sold property yet. No dummy data. */
            <Box
              sx={{
                borderRadius: '20px',
                border: `1px dashed ${GOLD}55`,
                background: 'linear-gradient(160deg, #FFFFFF 0%, #FBF7EF 100%)',
                px: { xs: 3, md: 5 },
                py: { xs: 8, md: 11 },
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
              }}
            >
              <Box
                sx={{
                  width: 72,
                  height: 72,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mb: 2.5,
                  background: 'rgba(201,161,78,0.10)',
                  border: `1px solid ${GOLD}44`,
                }}
              >
                <Home size={32} color={GOLD_DEEP} />
              </Box>
              <Typography sx={{ fontFamily: '"Sora", sans-serif', fontWeight: 800, color: INK, fontSize: { xs: '1.4rem', md: '1.7rem' }, mb: 1 }}>
                No sold properties yet
              </Typography>
              <Typography sx={{ color: MUTED, fontSize: '1rem', lineHeight: 1.6, maxWidth: 480, mb: 3 }}>
                As we close off-market deals through our network of cash investors, they’ll be
                listed right here. Want to be one of the first?
              </Typography>
              <Button
                onClick={() => navigate('/sellmyohiodeal#seller-lead-form')}
                sx={{
                  background: `linear-gradient(135deg, ${GOLD_LIGHT} 0%, ${GOLD} 55%, ${GOLD_DEEP} 100%)`,
                  color: '#1B1408',
                  fontWeight: 800,
                  px: 3.5,
                  py: 1.4,
                  borderRadius: '999px',
                  textTransform: 'none',
                  boxShadow: '0 12px 28px rgba(201,161,78,0.32)',
                  '&:hover': { transform: 'translateY(-2px)' },
                }}
              >
                Submit Your Property
                <ArrowRight size={18} style={{ marginLeft: 8 }} />
              </Button>
            </Box>
          ) : (
            <>
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' },
                  gap: 3,
                }}
              >
                {items.map((p, i) => (
                  <Box
                    key={p.id || i}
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
                    <Box sx={{ position: 'relative', height: 190, overflow: 'hidden' }}>
                      {p.image ? (
                        <Box
                          component="img"
                          src={p.image}
                          alt={p.address}
                          loading="lazy"
                          sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                        />
                      ) : (
                        <Box sx={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(201,161,78,0.08)' }}>
                          <Home size={36} color={GOLD_DEEP} />
                        </Box>
                      )}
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

                    <Box sx={{ p: 2.5 }}>
                      <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={1}>
                        <Box sx={{ minWidth: 0 }}>
                          <Typography sx={{ fontWeight: 800, color: INK, fontSize: '1.1rem', fontFamily: '"Sora", sans-serif' }}>
                            {p.address}
                          </Typography>
                          <Typography sx={{ color: MUTED, fontSize: '0.85rem', mt: 0.25 }}>{p.city}</Typography>
                        </Box>
                        {p.price && (
                          <Typography sx={{ fontWeight: 800, color: GOLD_DEEP, fontSize: '1.05rem', whiteSpace: 'nowrap' }}>
                            {p.price}
                          </Typography>
                        )}
                      </Stack>

                      <Divider sx={{ my: 1.75, borderColor: 'rgba(201,161,78,0.18)' }} />

                      <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
                        <Stack direction="row" alignItems="center" spacing={0.75}>
                          <Calendar size={15} color={GOLD_DEEP} />
                          <Typography sx={{ color: '#4A4A4A', fontSize: '0.78rem', fontWeight: 600 }}>{p.soldDate}</Typography>
                        </Stack>
                        <Stack direction="row" alignItems="center" spacing={0.75}>
                          <Banknote size={15} color={GREEN} />
                          <Typography sx={{ color: GREEN, fontSize: '0.78rem', fontWeight: 700 }}>Cash Sale</Typography>
                        </Stack>
                      </Stack>

                      {p.type && (
                        <Typography sx={{ color: MUTED, fontSize: '0.76rem', mt: 1.25 }}>{p.type}</Typography>
                      )}
                    </Box>
                  </Box>
                ))}
              </Box>

              {hasMore && (
                <Box sx={{ textAlign: 'center', mt: 6 }}>
                  <Button
                    onClick={loadMore}
                    disabled={loadingMore}
                    sx={{
                      border: `1px solid ${GOLD}66`,
                      backgroundColor: 'rgba(201,161,78,0.06)',
                      color: INK,
                      fontWeight: 700,
                      px: 4,
                      py: 1.4,
                      borderRadius: '999px',
                      textTransform: 'none',
                      '&:hover': { backgroundColor: 'rgba(201,161,78,0.14)', borderColor: `${GOLD}99` },
                    }}
                  >
                    {loadingMore ? 'Loading…' : 'Load More'}
                  </Button>
                </Box>
              )}

              {/* Trust line */}
              <Stack direction="row" alignItems="center" justifyContent="center" spacing={0.75} sx={{ mt: 6 }}>
                <ShieldCheck size={16} color={GOLD_DEEP} />
                <Typography sx={{ color: MUTED, fontSize: '0.82rem', fontWeight: 600 }}>
                  All deals closed through our verified cash-investor network.
                </Typography>
              </Stack>
            </>
          )}
        </Container>
      </Box>

      <Footer />
    </>
  );
};

export default SoldProperties;
