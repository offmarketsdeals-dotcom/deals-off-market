import React, { useEffect, useState } from 'react';
import { Box, Typography, Button, CircularProgress, LinearProgress, Checkbox, Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material';
import { Crown, Check, Zap, MessageSquare, CreditCard, Plus } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSearchParams, useNavigate } from 'react-router-dom';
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
  'linear-gradient(90deg, #B88932 0%, #D9B65E 25%, #F5DF9B 50%, #D9B65E 75%, #B88932 100%)';
const formGradient =
  'linear-gradient(180deg, #2A2B2D 0%, #171819 60%, #0B0C0D 100%)';

const day = (value) => (value ? new Date(value).toLocaleDateString() : 'your next billing date');
const longDay = (value) => new Date(value).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
const daysLeft = (end) => Math.max(0, Math.ceil((new Date(end).getTime() - Date.now()) / 86400000));
// What a new VIP subscription costs today.
const vipPrice = (offer) => (offer?.active ? offer.price ?? 99 : offer?.regularPrice ?? 149);
const offerTerms = (offer) => `$${offer.price ?? 99}/month for your first ${offer.months ?? 12} months, then $${offer.regularPrice ?? 149}/month.`;
const offerEnds = (offer) => {
  const n = daysLeft(offer.endsAt);
  return `Offer ends ${longDay(offer.endsAt)} (${n} ${n === 1 ? 'day' : 'days'} left).`;
};

// What the button on a plan card does for this user; null means nothing to do.
const cardAction = (tier, current) => {
  const subscriber = current?.billingProvider === 'whop';
  if (tier.isCurrent) {
    if (subscriber && current.cancelAtPeriodEnd) return { type: 'resume', label: 'Resume Plan' };
    return null;
  }
  if (tier.priceMonthly === 0) return null;
  return { type: 'upgrade', label: `Upgrade to ${tier.name}` };
};

// The sentence shown before anything is billed or changed.
const confirmText = ({ type }, current, offer) => {
  const now = current.name;
  const date = day(current.currentPeriodEnd);
  const price = `$${current.priceMonthly}/month`;
  switch (type) {
    case 'upgrade':
      return `${offer?.active ? `VIP launch offer: ${offerTerms(offer)} ${offerEnds(offer)} We email you before the price changes.` : `VIP is $${vipPrice(offer)}/month, billed monthly.`} Cancel anytime. You confirm the payment on the secure checkout page.`;
    case 'resume':
      return `Your ${now} plan will renew on ${date} at ${price}. Nothing is charged today.`;
    default:
      return `You keep ${now} until ${date}. After that you are on Free and are not charged again. If you subscribe again later, you pay the price available then.`;
  }
};

const VIEWER_INSIGHTS = 'See which registered buyers viewed your properties, get the name, email and phone of those who agreed to share them, and contact them by email or SMS when they allow it.';

const TierCard = ({ tier, current, onSelect, isLoading, agreed, launchOffer, offer }) => {
  const isCurrent = tier.isCurrent;
  const isVip = tier.key === 'vip';
  const isFree = tier.priceMonthly === 0;
  const showOffer = isVip && !isCurrent && !!offer?.active;
  // The plan in use shows what this seller pays; otherwise today's price.
  const price = isFree ? 0 : isCurrent ? current?.priceMonthly ?? tier.priceMonthly : vipPrice(offer);
  const action = cardAction(tier, current);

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
            whiteSpace: 'nowrap',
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
            whiteSpace: 'nowrap',
            boxShadow: '0 6px 14px -4px rgba(143, 100, 30, 0.5)',
          }}
        >
          Most Popular
        </Box>
      )}

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.25 }}>
        {isVip ? (
          <Crown size={20} color={GOLD_HIGHLIGHT} strokeWidth={2.2} />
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
          {isCurrent && !isFree && !price ? 'Included' : `$${price}`}
        </Typography>
        {!(isCurrent && !isFree && !price) && (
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
        {showOffer && (
          <Typography component="span" sx={{ ml: 1, fontSize: '1.05rem', color: 'rgba(255,255,255,0.55)', textDecoration: 'line-through' }} aria-label={`Regular price $${offer.regularPrice ?? 149}`}>
            ${offer.regularPrice ?? 149}
          </Typography>
        )}
      </Box>

      {showOffer && (
        <Box sx={{ mb: 2, p: 1.5, borderRadius: '10px', border: `1px dashed ${GOLD_HIGHLIGHT}` }}>
          <Typography sx={{ fontSize: '0.66rem', fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', color: GOLD_HIGHLIGHT, mb: 0.5 }}>Launch offer</Typography>
          <Typography sx={{ fontSize: '0.9rem', fontWeight: 700, color: '#fff', lineHeight: 1.5 }}>{offerTerms(offer)}</Typography>
          <Typography sx={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.75)', mt: 0.5 }}>{offerEnds(offer)}</Typography>
        </Box>
      )}
      {isVip && isCurrent && current?.launchPrice && (
        <Typography sx={{ mb: 2, fontSize: '0.84rem', color: 'rgba(255,255,255,0.8)' }}>
          Launch price until {longDay(current.launchPrice.until)}, then ${current.launchPrice.thenPrice}/month.
        </Typography>
      )}

      <Box sx={{ flex: 1, mb: 3 }}>
        {isVip && (
          <Box sx={{ mb: 2, p: 1.5, borderRadius: '10px', border: `1px solid ${GOLD_HIGHLIGHT}`, bgcolor: 'rgba(239, 213, 138, 0.08)' }}>
            <Typography sx={{ fontSize: '0.95rem', fontWeight: 800, color: GOLD_HIGHLIGHT, mb: 0.5 }}>Property Viewer Insights</Typography>
            <Typography sx={{ fontSize: '0.86rem', color: '#fff', lineHeight: 1.55 }}>{VIEWER_INSIGHTS}</Typography>
          </Box>
        )}
        {!isVip && launchOffer && (
          <Box sx={{ mb: 2, p: 1.5, borderRadius: '10px', border: `1px dashed ${GOLD}`, bgcolor: 'rgba(182, 138, 55, 0.06)' }}>
            <Typography sx={{ fontSize: '0.66rem', fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', color: GOLD_DEEP, mb: 0.5 }}>
              Temporary launch benefit
            </Typography>
            <Typography sx={{ fontSize: '0.86rem', color: INK_HEADING, fontWeight: 600, lineHeight: 1.5 }}>
              Automatic Buy Box matching and email alerts to relevant buyers. Private buyer lists and email and SMS campaigns, with 25 free SMS credits. For a limited time.
            </Typography>
          </Box>
        )}
        {tier.features.filter((f) => !(isVip && f.startsWith('Property Viewer Insights'))).map((f, i) => (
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

      {!action && isCurrent ? (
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
      ) : !action ? (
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
          {isFree ? 'Default Plan' : tier.name}
        </Button>
      ) : (
        <Button
          fullWidth
          onClick={() => onSelect(action.type, tier)}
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
          {isLoading ? <CircularProgress size={18} /> : action.label}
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
  // The change waiting for the user's confirmation.
  const [confirm, setConfirm] = useState(null);
  // A payment we were told about on return, not yet seen on the account.
  const [awaiting, setAwaiting] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['my-subscription'],
    queryFn: () => ApiService.getMySubscription(),
  });

  // Seller-only page — Subscription & Plans is visible only after the user
  // posts their first property (client: "visible after pressing Post a
  // Property"). Shares the app-cached ['property-stats'] query, so it's instant.

  // Coming back from a checkout or a plan change. Only the server's data can say
  // that a payment went through: the address bar can be typed by anyone.
  useEffect(() => {
    const status = searchParams.get('status');
    if (!status) return;
    const id = 'billing-status';
    const say = {
      activated: () => toast.success('Your payment was found. Your plan is active.', { id, duration: 6000 }),
      resumed: () => toast.success('Your plan will renew again. Nothing was charged.', { id, duration: 6000 }),
      kept: () => toast.success('Change removed. You stay on your current plan.', { id, duration: 6000 }),
      scheduled: () => toast('Plan change saved. It starts at your next renewal.', { id, duration: 7000 }),
      pending: () => toast('Your payment is processing. Your plan changes once it is confirmed.', { id, duration: 7000 }),
      canceled: () => toast('Checkout canceled — your plan is unchanged.', { id, icon: 'ℹ️' }),
    };
    if (status === 'success') setAwaiting({ plan: searchParams.get('plan') });
    else say[status]?.();
    queryClient.invalidateQueries({ queryKey: ['my-subscription'] });
    // Clear the address so a reload does not repeat the message.
    const next = new URLSearchParams(searchParams);
    ['status', 'plan', 'session_id'].forEach((key) => next.delete(key));
    setSearchParams(next, { replace: true });
  }, [searchParams, setSearchParams, queryClient]);

  // The provider's notification can lag the return: check for about 20 seconds.
  useEffect(() => {
    if (!awaiting) return undefined;
    let tries = 0;
    const timer = setInterval(() => {
      tries += 1;
      queryClient.invalidateQueries({ queryKey: ['my-subscription'] });
      if (tries >= 10) {
        setAwaiting(null);
        toast('We have not received confirmation of a payment yet. This page updates when it arrives.', { id: 'billing-status', duration: 8000 });
      }
    }, 2000);
    return () => clearInterval(timer);
  }, [awaiting, queryClient]);

  useEffect(() => {
    const paid = data?.data?.current;
    if (!awaiting || !paid?.isPremium || (awaiting.plan && paid.tier !== awaiting.plan)) return;
    setAwaiting(null);
    toast.success(`Payment received. Your ${paid.name} plan is active.`, { id: 'billing-status', duration: 6000 });
  }, [awaiting, data]);

  // A seller paying for VIP accepted these at checkout: the box stays ticked and cannot be changed.
  const agreementLocked = data?.data?.current?.tier === 'vip' && data?.data?.current?.billingProvider === 'whop';
  const accepted = agreementLocked || agreed;

  const handleSelectTier = (type, tier) => {
    if (!accepted) {
      toast.error('Please agree to the Terms of Use, Privacy Policy and Refund Policy to continue.');
      return;
    }
    // Everyone sees the price and terms before anything is billed.
    setConfirm({ type, tier });
  };

  const checkoutMutation = useMutation({
    mutationFn: ({ tier, expectedPrice }) => ApiService.createCheckoutSession(tier, expectedPrice),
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
    onError: (err) => {
      // The price may have changed since the page loaded: show the current one.
      toast.error(err?.message || 'Failed to start checkout', { duration: 7000 });
      queryClient.invalidateQueries({ queryKey: ['my-subscription'] });
    },
  });

  const cancelMutation = useMutation({
    mutationFn: () => ApiService.cancelSubscription(),
    onSuccess: () => {
      toast.success('Your plan is cancelled. You keep it until the end of the paid period.', { duration: 6000 });
      queryClient.invalidateQueries({ queryKey: ['my-subscription'] });
    },
    onError: (err) => toast.error(err?.message || 'Could not cancel the plan'),
  });

  const vipOffer = data?.data?.vipOffer;

  const handleConfirm = () => {
    const { type, tier } = confirm;
    setConfirm(null);
    if (type === 'cancel') cancelMutation.mutate();
    // A new subscription is priced at today's price; an existing one keeps its own.
    else checkoutMutation.mutate({ tier: tier.key, expectedPrice: type === 'upgrade' ? vipPrice(vipOffer) : data?.data?.current?.priceMonthly });
  };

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

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress sx={{ color: GOLD }} />
      </Box>
    );
  }

  const current = data?.data?.current;
  const tiers = data?.data?.tiers || [];

  // Listings are a total per account (sold and under-contract ones count), not a
  // monthly allowance. A null limit means unlimited.
  const listingsUsed = current?.listingsUsed ?? current?.dealsPostedThisPeriod ?? 0;
  const listingLimit = current?.listingLimit !== undefined ? current.listingLimit : current?.monthlyDealLimit;
  const isUnlimited = listingLimit === null;
  const usagePct = listingLimit ? Math.min(100, (listingsUsed / listingLimit) * 100) : 0;
  const limitReached = !isUnlimited && current?.canAddListing === false;
  const launchOffer = !!data?.data?.launchPromotion?.enabled;

  const whop = current?.billingProvider === 'whop';
  const currentTierInfo = tiers.find((t) => t.key === current?.tier);
  // When the plan renews, changes or ends.
  let periodNote = null;
  if (current?.currentPeriodEnd && ['active', 'past_due'].includes(current.status)) {
    const date = day(current.currentPeriodEnd);
    if (current.cancelAtPeriodEnd || !current.billingProvider) periodNote = `Ends on ${date}`;
    else if (current.paymentFailed) periodNote = `Paid until ${date}`;
    else periodNote = `Renews ${date}`;
  }
  let alert = null;
  if (current?.paymentFailed) alert = 'Your last payment failed. Open Manage Billing to update your card.';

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
            All plans are monthly subscriptions. Change or cancel anytime. Downgrades and
            cancellations apply at your next billing date; an upgrade may be charged right away.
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

        {alert && (
          <Box role="alert" sx={{ mx: { xs: 2.5, md: 4 }, mb: 2, p: 1.75, borderRadius: '10px', bgcolor: '#FFF7E6', border: `1px solid ${GOLD}`, color: INK_HEADING, fontSize: '0.88rem', fontWeight: 600 }}>
            {alert}
          </Box>
        )}

        {launchOffer && (
          <Box sx={{ mx: { xs: 2.5, md: 4 }, mb: 3, p: { xs: 2, md: 2.5 }, borderRadius: '12px', bgcolor: '#111113', border: `1px solid ${GOLD}`, textAlign: 'center' }}>
            <Typography sx={{ fontSize: { xs: '0.8rem', md: '0.86rem' }, fontWeight: 800, letterSpacing: '0.18em', textTransform: 'uppercase', color: GOLD_HIGHLIGHT, mb: 0.75 }}>
              Limited-Time Launch Offer
            </Typography>
            <Typography sx={{ fontSize: { xs: '0.92rem', md: '1rem' }, color: '#fff', lineHeight: 1.6 }}>
              For a limited time, Free members also get automatic Buy Box matching and email alerts, private buyer lists, and email and SMS campaigns, with 25 free SMS credits. Full exposure reports and buyer contact details stay VIP only.
            </Typography>
          </Box>
        )}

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
                Your Listings
              </Typography>
              <Typography sx={{ fontSize: '1.05rem', fontWeight: 700, color: INK_HEADING }}>
                {isUnlimited
                  ? `${listingsUsed} ${listingsUsed === 1 ? 'listing' : 'listings'} on your account`
                  : `${listingsUsed} of ${listingLimit} listings used`}
              </Typography>
              <Typography sx={{ fontSize: '0.8rem', color: limitReached ? '#B3382C' : INK_MUTED, fontWeight: limitReached ? 700 : 400, mt: 0.4 }}>
                {limitReached
                  ? 'You have reached this plan’s listing limit. Upgrade to add another property.'
                  : 'This is a total, not a monthly allowance. Sold and under-contract listings count.'}
              </Typography>
              <Typography sx={{ fontSize: '0.82rem', color: INK_MUTED, mt: 0.4 }}>
                Plan: <strong style={{ color: GOLD_DEEP }}>{current.name}</strong>
                {current.priceMonthly !== undefined && <> · You pay ${current.priceMonthly}/month</>}
                {periodNote && <> · {periodNote}</>}
              </Typography>
              {current.launchPrice && !current.cancelAtPeriodEnd && (
                <Typography sx={{ fontSize: '0.82rem', color: INK_HEADING, fontWeight: 600, mt: 0.4 }}>
                  Your price changes to ${current.launchPrice.thenPrice}/month from your first renewal on or after {longDay(current.launchPrice.until)}.
                </Typography>
              )}
              {current.hasBilling && (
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
              {whop && !current.cancelAtPeriodEnd && (
                <Button
                  onClick={() => setConfirm({ type: 'cancel', tier: currentTierInfo })}
                  disabled={cancelMutation.isPending}
                  sx={{ mt: 1, ml: 1, px: 1.5, py: 0.5, fontSize: '0.76rem', fontWeight: 700, color: INK_MUTED, borderRadius: '8px', textTransform: 'none' }}
                >
                  Cancel plan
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
                  Unlimited listings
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
              gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' },
              maxWidth: 820,
              mx: 'auto',
              gap: { xs: 2.5, md: 3 },
              mt: 2,
            }}
          >
            {tiers.map((t) => (
              <TierCard
                key={t.key}
                tier={t}
                current={current}
                launchOffer={launchOffer}
                offer={vipOffer}
                onSelect={handleSelectTier}
                agreed={accepted && !checkoutMutation.isPending && !cancelMutation.isPending}
                isLoading={
                  checkoutMutation.isPending && checkoutMutation.variables?.tier === t.key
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
              border: `1px solid ${accepted ? 'rgba(182, 138, 55, 0.45)' : 'rgba(182, 138, 55, 0.2)'}`,
              display: 'flex',
              alignItems: 'flex-start',
              gap: 0.5,
            }}
          >
            <Checkbox
              id="legal-agree"
              checked={accepted}
              onChange={(e) => { if (!agreementLocked) setAgreed(e.target.checked); }}
              disableRipple={agreementLocked}
              inputProps={{ 'aria-readonly': agreementLocked }}
              sx={{
                p: 0.5,
                cursor: agreementLocked ? 'default' : 'pointer',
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
                cursor: agreementLocked ? 'default' : 'pointer',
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

      <Dialog open={!!confirm} onClose={() => setConfirm(null)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: '14px', bgcolor: PAGE_BG } }}>
        {confirm && (
          <>
            <DialogTitle sx={{ fontFamily: '"Sora", sans-serif', fontWeight: 800, color: INK_HEADING }}>
              {confirm.type === 'cancel' ? `Cancel your ${current.name} plan?` : `${cardAction(confirm.tier, current)?.label || confirm.tier.name}?`}
            </DialogTitle>
            <DialogContent>
              <Typography sx={{ fontSize: '0.92rem', color: INK_BODY, lineHeight: 1.6 }}>{confirmText(confirm, current, vipOffer)}</Typography>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
              <Button onClick={() => setConfirm(null)} sx={{ textTransform: 'none', fontWeight: 700, color: INK_MUTED }}>
                {confirm.type === 'cancel' ? 'Keep my plan' : 'Not now'}
              </Button>
              <Button onClick={handleConfirm} sx={{ textTransform: 'none', fontWeight: 800, color: '#1B1408', background: goldButtonShine, borderRadius: '10px', px: 2.5, '&:hover': { background: goldButtonShine } }}>
                {confirm.type === 'cancel' ? 'Cancel plan' : confirm.type === 'upgrade' ? 'Continue to checkout' : 'Confirm'}
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
};

export default Subscription;
