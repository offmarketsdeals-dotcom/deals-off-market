import React, { useEffect, useRef, useState } from 'react';
import { Box, Typography, Button, CircularProgress, LinearProgress, Checkbox } from '@mui/material';
import { Crown, Check, Zap, MessageSquare, Sparkles, CreditCard, Plus } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSearchParams, useNavigate, Navigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import ApiService from '../../api/api_service';

const GOLD = '#B68A37';
const GOLD_DEEP = '#7B5A1F';
const GOLD_HIGHLIGHT = '#EFD58A';
const INK_HEADING = '#161616';
const INK_BODY = '#3A3A3A';
const INK_MUTED = '#7C786E';
const PAGE_BG = '#F7F3E9';

const goldButtonShine =
  'linear-gradient(90deg, #B68A37 0%, #F5DC9A 50%, #B68A37 100%)';
const formGradient =
  'linear-gradient(180deg, #2A2B2D 0%, #171819 60%, #0B0C0D 100%)';

const TierCard = ({ tier, current, onSelect, isLoading, agreed }) => {
  const isCurrent = tier.isCurrent;
  const isVip = tier.key === 'vip';
  const isFree = tier.priceMonthly === 0;

  return (
    <Box
      sx={{
        position: 'relative',
        bgcolor: isVip ? 'transparent' : '#fff',
        background: isVip ? formGradient : '#fff',
        color: isVip ? '#fff' : INK_HEADING,
        border: isCurrent
          ? `2px solid ${GOLD}`
          : isVip
          ? '1px solid rgba(239, 213, 138, 0.4)'
          : '1px solid rgba(182, 138, 55, 0.22)',
        borderRadius: '16px',
        p: { xs: 3, md: 3.5 },
        boxShadow: isCurrent
          ? '0 14px 32px -10px rgba(123, 90, 31, 0.32)'
          : isVip
          ? '0 18px 36px -10px rgba(20, 18, 10, 0.4)'
          : '0 6px 18px -8px rgba(123, 90, 31, 0.15)',
        display: 'flex',
        flexDirection: 'column',
        minHeight: 480,
      }}
    >
      {isCurrent && (
        <Box
          sx={{
            position: 'absolute',
            top: -12,
            left: '50%',
            transform: 'translateX(-50%)',
            px: 1.5,
            py: 0.4,
            borderRadius: '999px',
            background: goldButtonShine,
            color: '#1B1408',
            fontSize: '0.68rem',
            fontWeight: 800,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            boxShadow: '0 6px 14px -4px rgba(143, 100, 30, 0.5)',
          }}
        >
          Current Plan
        </Box>
      )}

      {isVip && !isCurrent && (
        <Box
          sx={{
            position: 'absolute',
            top: -12,
            left: '50%',
            transform: 'translateX(-50%)',
            px: 1.5,
            py: 0.4,
            borderRadius: '999px',
            background: goldButtonShine,
            color: '#1B1408',
            fontSize: '0.68rem',
            fontWeight: 800,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            boxShadow: '0 6px 14px -4px rgba(143, 100, 30, 0.5)',
          }}
        >
          Most Popular
        </Box>
      )}

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.25 }}>
        {isVip ? (
          <Crown size={20} color={GOLD_HIGHLIGHT} strokeWidth={2.2} />
        ) : tier.key === 'premium' ? (
          <Sparkles size={20} color={GOLD} strokeWidth={2.2} />
        ) : (
          <Zap size={20} color={GOLD_DEEP} strokeWidth={2.2} />
        )}
        <Typography
          sx={{
            fontFamily: '"Sora", sans-serif',
            fontWeight: 800,
            fontSize: '1.4rem',
            color: isVip ? GOLD_HIGHLIGHT : INK_HEADING,
          }}
        >
          {tier.name}
        </Typography>
      </Box>

      <Box sx={{ mb: 2.5 }}>
        <Typography
          component="span"
          sx={{
            fontFamily: '"Sora", sans-serif',
            fontWeight: 800,
            fontSize: '2.4rem',
            color: isVip ? '#fff' : INK_HEADING,
            lineHeight: 1,
          }}
        >
          {isFree ? 'Free' : `$${tier.priceMonthly}`}
        </Typography>
        {!isFree && (
          <Typography
            component="span"
            sx={{
              fontSize: '0.95rem',
              color: isVip ? 'rgba(255,255,255,0.6)' : INK_MUTED,
              ml: 0.5,
            }}
          >
            / month
          </Typography>
        )}
      </Box>

      <Box sx={{ flex: 1, mb: 3 }}>
        {tier.features.map((f, i) => (
          <Box
            key={i}
            sx={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 1,
              mb: 1.25,
            }}
          >
            <Box
              sx={{
                width: 18,
                height: 18,
                borderRadius: '50%',
                bgcolor: isVip ? 'rgba(239, 213, 138, 0.18)' : 'rgba(182, 138, 55, 0.12)',
                color: isVip ? GOLD_HIGHLIGHT : GOLD_DEEP,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                mt: 0.2,
              }}
            >
              <Check size={11} strokeWidth={3} />
            </Box>
            <Typography
              sx={{
                fontSize: '0.88rem',
                color: isVip ? 'rgba(255,255,255,0.85)' : INK_BODY,
                lineHeight: 1.5,
              }}
            >
              {f}
            </Typography>
          </Box>
        ))}
      </Box>

      {isCurrent ? (
        <Button
          fullWidth
          disabled
          sx={{
            py: 1.3,
            fontSize: '0.88rem',
            fontWeight: 700,
            color: GOLD_DEEP,
            bgcolor: 'rgba(182, 138, 55, 0.12)',
            border: '1px solid rgba(182, 138, 55, 0.4)',
            borderRadius: '10px',
            textTransform: 'none',
            '&.Mui-disabled': { color: GOLD_DEEP, opacity: 1 },
          }}
        >
          Active Plan
        </Button>
      ) : isFree ? (
        <Button
          fullWidth
          disabled
          sx={{
            py: 1.3,
            fontSize: '0.88rem',
            fontWeight: 700,
            color: INK_MUTED,
            bgcolor: 'rgba(0,0,0,0.04)',
            borderRadius: '10px',
            textTransform: 'none',
            '&.Mui-disabled': { color: INK_MUTED, opacity: 0.7 },
          }}
        >
          Default Plan
        </Button>
      ) : (
        <Button
          fullWidth
          onClick={() => onSelect(tier.key)}
          disabled={isLoading || !agreed}
          sx={{
            py: 1.4,
            fontSize: '0.92rem',
            fontWeight: 800,
            letterSpacing: '0.03em',
            color: '#1B1408',
            background: goldButtonShine,
            border: '1px solid rgba(255, 235, 165, 0.55)',
            borderRadius: '10px',
            textTransform: 'none',
            boxShadow: '0 8px 18px -6px rgba(143, 100, 30, 0.45)',
            '&:hover': {
              background: goldButtonShine,
              transform: 'translateY(-1px)',
              boxShadow: '0 12px 22px -6px rgba(143, 100, 30, 0.55)',
            },
            '&.Mui-disabled': { opacity: 0.5, color: '#1B1408' },
          }}
        >
          {isLoading ? <CircularProgress size={18} /> : `Upgrade to ${tier.name}`}
        </Button>
      )}
    </Box>
  );
};

const Subscription = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  // Mandatory legal agreement before any paid upgrade / checkout (required by
  // the credit-card processor). Upgrade buttons stay disabled until checked.
  const [agreed, setAgreed] = useState(false);
  // Checkout-return polling handle. Kept in a ref so the effect re-running
  // (it clears ?status= from the URL) can't cancel it.
  const pollRef = useRef(null);
  useEffect(() => () => { if (pollRef.current) clearInterval(pollRef.current); }, []);

  const { data, isLoading } = useQuery({
    queryKey: ['my-subscription'],
    queryFn: () => ApiService.getMySubscription(),
  });

  // Seller-only page — Subscription & Plans is visible only after the user
  // posts their first property (client: "visible after pressing Post a
  // Property"). Shares the app-cached ['property-stats'] query, so it's instant.
  const { data: statsData, isLoading: statsLoading } = useQuery({
    queryKey: ['property-stats'],
    queryFn: () => ApiService.getPropertyStats(),
    staleTime: 60_000,
    retry: false,
  });
  const totalProperties = statsData?.data?.totalProperties || 0;

  // After returning from Stripe Checkout, show feedback + refresh the
  // subscription data so the new tier reflects immediately. The webhook
  // has usually already fired by the time the browser hits this URL, but
  // we invalidate the query a couple of times in case of slight delay.
  useEffect(() => {
    const status = searchParams.get('status');
    if (!status) return;
    if (status === 'success') {
      toast.success('Payment successful — your plan is being activated.', { duration: 5000 });
      queryClient.invalidateQueries({ queryKey: ['my-subscription'] });
      // The Stripe webhook can lag the redirect: poll for ~20s until the new plan shows.
      if (!pollRef.current) {
        let n = 0;
        pollRef.current = setInterval(() => {
          n += 1;
          queryClient.invalidateQueries({ queryKey: ['my-subscription'] });
          if (n >= 10) { clearInterval(pollRef.current); pollRef.current = null; }
        }, 2000);
      }
      // Clear ?status= from URL so a reload doesn't re-fire the toast.
      const next = new URLSearchParams(searchParams);
      next.delete('status');
      next.delete('session_id');
      setSearchParams(next, { replace: true });
      return undefined;
    }
    if (status === 'canceled') {
      toast('Checkout canceled — your plan is unchanged.', { icon: 'ℹ️' });
      const next = new URLSearchParams(searchParams);
      next.delete('status');
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams, queryClient]);

  const handleSelectTier = (key) => {
    if (!agreed) {
      toast.error('Please agree to the Terms of Use, Privacy Policy and Refund Policy to continue.');
      return;
    }
    checkoutMutation.mutate(key);
  };

  const checkoutMutation = useMutation({
    mutationFn: (tier) => ApiService.createCheckoutSession(tier),
    onSuccess: (res) => {
      const data = res?.data;
      if (data?.url) {
        // Stripe Checkout URL — redirect the browser to the hosted page.
        window.location.href = data.url;
      } else if (data?.pending) {
        toast(
          'Payment setup is being finalized. Please email info@dealsoffmarket.com to upgrade.',
          { icon: '✉️', duration: 6000 }
        );
      }
    },
    onError: (err) => toast.error(err?.message || 'Failed to start checkout'),
  });

  const portalMutation = useMutation({
    mutationFn: () => ApiService.createPortalSession(),
    onSuccess: (res) => {
      if (res?.data?.url) {
        window.location.href = res.data.url;
      } else if (res?.data?.pending) {
        toast('Billing portal not configured yet.', { icon: 'ℹ️' });
      }
    },
    onError: (err) => toast.error(err?.message || 'Failed to open billing portal'),
  });

  if (isLoading || statsLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress sx={{ color: GOLD }} />
      </Box>
    );
  }

  // Non-sellers (no posted property) can't see the plans — send them to the
  // dashboard, consistent with the other seller-only pages.
  // ...but anyone who already pays (or has a billing profile) must always be
  // able to reach billing, even after deleting or selling every listing.
  const current = data?.data?.current;
  const hasPlan = !!(current?.isPremium || current?.hasBilling);
  if (totalProperties === 0 && !hasPlan) {
    return <Navigate to="/user" replace />;
  }

  const tiers = data?.data?.tiers || [];

  const usagePct = current?.monthlyDealLimit
    ? Math.min(100, (current.dealsPostedThisPeriod / current.monthlyDealLimit) * 100)
    : 0;
  const isUnlimited = current?.monthlyDealLimit === null;

  return (
    <Box sx={{ width: '100%', maxWidth: 1200, mx: 'auto' }}>
      <Box
        sx={{
          bgcolor: PAGE_BG,
          border: '1px solid rgba(182, 138, 55, 0.22)',
          borderRadius: '14px',
          overflow: 'hidden',
          boxShadow:
            '0 8px 24px -10px rgba(123, 90, 31, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.7)',
        }}
      >
        {/* Header */}
        <Box sx={{ px: { xs: 2.5, md: 4 }, pt: { xs: 3, md: 3.5 }, pb: 2, display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'stretch', sm: 'flex-start' }, gap: 2 }}>
          <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 1.25 }}>
            <Box
              sx={{
                width: 28,
                height: 28,
                borderRadius: '8px',
                bgcolor: 'rgba(182, 138, 55, 0.12)',
                border: '1px solid rgba(182, 138, 55, 0.3)',
                color: GOLD_DEEP,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Crown size={14} strokeWidth={2.4} />
            </Box>
            <Typography
              sx={{
                fontSize: { xs: '0.74rem', md: '0.82rem' },
                fontWeight: 700,
                letterSpacing: '0.22em',
                textTransform: 'uppercase',
                color: GOLD,
              }}
            >
              Subscription & Plans
            </Typography>
          </Box>
          <Typography
            component="h1"
            sx={{
              fontFamily: '"Sora", sans-serif',
              fontWeight: 800,
              fontSize: { xs: '2rem', sm: '2.4rem', md: '2.6rem' },
              lineHeight: 1.05,
              color: INK_HEADING,
              mb: 1,
              letterSpacing: '-0.02em',
            }}
          >
            Choose the Plan That Fits Your Volume
          </Typography>
          <Typography
            sx={{
              color: INK_HEADING,
              fontSize: { xs: '0.95rem', md: '1rem' },
              fontWeight: 500,
              lineHeight: 1.6,
              maxWidth: 720,
            }}
          >
            All plans are monthly subscriptions. Upgrade or downgrade anytime — your
            access adjusts at the next billing cycle.
          </Typography>
          </Box>

          {/* Quick action — post another deal straight from the plans page */}
          <Button
            onClick={() => navigate('/user/post-property')}
            startIcon={<Plus size={18} strokeWidth={2.6} />}
            sx={{
              flexShrink: 0,
              alignSelf: { xs: 'stretch', sm: 'flex-start' },
              px: 2.5,
              py: 1.1,
              fontSize: '0.9rem',
              fontWeight: 800,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              color: '#1B1408',
              background: goldButtonShine,
              border: '1px solid rgba(255, 235, 165, 0.55)',
              borderRadius: '10px',
              boxShadow: '0 8px 18px -6px rgba(143, 100, 30, 0.45)',
              whiteSpace: 'nowrap',
              '&:hover': {
                background: goldButtonShine,
                transform: 'translateY(-1px)',
                boxShadow: '0 12px 22px -6px rgba(143, 100, 30, 0.55)',
              },
            }}
          >
            Post a Deal
          </Button>
        </Box>

        {/* Current usage strip */}
        {current && (
          <Box
            sx={{
              mx: { xs: 2.5, md: 4 },
              p: 2.5,
              borderRadius: '12px',
              bgcolor: '#fff',
              border: '1px solid rgba(182, 138, 55, 0.22)',
              mb: 3,
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              alignItems: { sm: 'center' },
              justifyContent: 'space-between',
              gap: 2,
            }}
          >
            <Box>
              <Typography
                sx={{
                  fontSize: '0.66rem',
                  fontWeight: 700,
                  letterSpacing: '0.14em',
                  textTransform: 'uppercase',
                  color: GOLD_DEEP,
                  mb: 0.4,
                }}
              >
                Current Usage
              </Typography>
              <Typography sx={{ fontSize: '1.05rem', fontWeight: 700, color: INK_HEADING }}>
                {current.dealsPostedThisPeriod} / {isUnlimited ? '∞' : current.monthlyDealLimit} deals posted this month
              </Typography>
              <Typography sx={{ fontSize: '0.82rem', color: INK_MUTED, mt: 0.4 }}>
                Plan: <strong style={{ color: GOLD_DEEP }}>{current.name}</strong>
                {current.currentPeriodEnd && current.status === 'active' && (
                  <> · Renews {new Date(current.currentPeriodEnd).toLocaleDateString()}</>
                )}
              </Typography>
              {current.tier !== 'basic' && current.status === 'active' && (
                <Button
                  onClick={() => portalMutation.mutate()}
                  disabled={portalMutation.isPending}
                  startIcon={
                    portalMutation.isPending ? (
                      <CircularProgress size={14} sx={{ color: GOLD_DEEP }} />
                    ) : (
                      <CreditCard size={14} strokeWidth={2.2} />
                    )
                  }
                  sx={{
                    mt: 1,
                    px: 1.5,
                    py: 0.5,
                    fontSize: '0.76rem',
                    fontWeight: 700,
                    color: GOLD_DEEP,
                    bgcolor: 'rgba(182, 138, 55, 0.08)',
                    border: '1px solid rgba(182, 138, 55, 0.3)',
                    borderRadius: '8px',
                    textTransform: 'none',
                    letterSpacing: '0.02em',
                    '&:hover': {
                      bgcolor: 'rgba(182, 138, 55, 0.14)',
                      borderColor: GOLD,
                    },
                  }}
                >
                  Manage Billing
                </Button>
              )}
            </Box>
            <Box sx={{ minWidth: { sm: 280 }, flex: { sm: '0 0 280px' } }}>
              {isUnlimited ? (
                <Box
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 0.6,
                    px: 1.25,
                    py: 0.6,
                    borderRadius: '999px',
                    bgcolor: 'rgba(34, 197, 94, 0.1)',
                    border: '1px solid rgba(34, 197, 94, 0.4)',
                    color: '#15803D',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                  }}
                >
                  <Check size={12} strokeWidth={2.6} />
                  Unlimited posts
                </Box>
              ) : (
                <LinearProgress
                  variant="determinate"
                  value={usagePct}
                  sx={{
                    height: 10,
                    borderRadius: 999,
                    bgcolor: 'rgba(182, 138, 55, 0.12)',
                    '& .MuiLinearProgress-bar': {
                      borderRadius: 999,
                      background: usagePct >= 90 ? '#DC2626' : goldButtonShine,
                    },
                  }}
                />
              )}
            </Box>
          </Box>
        )}

        {/* Tier cards grid */}
        <Box sx={{ px: { xs: 2.5, md: 4 }, pb: { xs: 4, md: 5 } }}>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
              gap: { xs: 2.5, md: 3 },
              mt: 2,
            }}
          >
            {tiers.map((t) => (
              <TierCard
                key={t.key}
                tier={t}
                current={current}
                onSelect={handleSelectTier}
                agreed={agreed}
                isLoading={
                  checkoutMutation.isPending && checkoutMutation.variables === t.key
                }
              />
            ))}
          </Box>

          {/* Mandatory legal agreement — required before any paid upgrade */}
          <Box
            sx={{
              mt: 3.5,
              p: 2,
              borderRadius: '10px',
              bgcolor: '#fff',
              border: `1px solid ${agreed ? 'rgba(182, 138, 55, 0.45)' : 'rgba(182, 138, 55, 0.2)'}`,
              display: 'flex',
              alignItems: 'flex-start',
              gap: 0.5,
            }}
          >
            <Checkbox
              id="legal-agree"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              sx={{
                p: 0.5,
                color: GOLD,
                '&.Mui-checked': { color: GOLD_DEEP },
              }}
            />
            <Typography
              component="label"
              htmlFor="legal-agree"
              sx={{
                fontSize: '0.88rem',
                color: INK_BODY,
                lineHeight: 1.6,
                mt: 0.35,
                cursor: 'pointer',
                userSelect: 'none',
              }}
            >
              I agree to the{' '}
              <Box
                component="a"
                href="/terms-of-use"
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                sx={{ color: GOLD_DEEP, fontWeight: 700, textDecoration: 'underline' }}
              >
                Terms of Use
              </Box>
              ,{' '}
              <Box
                component="a"
                href="/privacy-policy"
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                sx={{ color: GOLD_DEEP, fontWeight: 700, textDecoration: 'underline' }}
              >
                Privacy Policy
              </Box>{' '}
              and{' '}
              <Box
                component="a"
                href="/refund-policy"
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                sx={{ color: GOLD_DEEP, fontWeight: 700, textDecoration: 'underline' }}
              >
                Refund Policy
              </Box>
              .
            </Typography>
          </Box>

          <Box
            sx={{
              mt: 4,
              p: 2,
              borderRadius: '10px',
              bgcolor: 'rgba(182, 138, 55, 0.06)',
              border: '1px solid rgba(182, 138, 55, 0.2)',
              display: 'flex',
              alignItems: 'flex-start',
              gap: 1,
            }}
          >
            <Box sx={{ color: GOLD_DEEP, mt: 0.2 }}>
              <MessageSquare size={14} strokeWidth={2.2} />
            </Box>
            <Typography sx={{ fontSize: '0.82rem', color: INK_BODY, lineHeight: 1.5 }}>
              Questions about which plan fits you? Email{' '}
              <Box component="a" href="mailto:info@dealsoffmarket.com" sx={{ color: GOLD_DEEP, fontWeight: 700 }}>
                info@dealsoffmarket.com
              </Box>{' '}
              and our team will help you choose.
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default Subscription;
