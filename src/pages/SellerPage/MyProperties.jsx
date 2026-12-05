import React, { useState, useMemo } from 'react';
import { Box, Typography, TextField, Button, CircularProgress, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions } from '@mui/material';
import { Search, Plus, Sparkles, ArrowRight, Crown, Lock, Users, Send, MailOpen, Clock, BarChart3, Target, Wand2, ShieldCheck, CreditCard, Zap } from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import ApiService from '../../api/api_service';
import Home2Svg from '../../assets/SVG/home2.svg';
import { useNavigate, Navigate } from 'react-router-dom';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import toast from 'react-hot-toast';
import { refreshListingQueries } from '../../utils/queryRefresh';
import SellerPropertyCard from '../../components/SellerPage-Component/SellerPropertyCard';
import PortfolioOverview from '../../components/SellerPage-Component/PortfolioOverview';
import PropertyViewersDialog from '../../components/SellerPage-Component/PropertyViewersDialog';

const PAGE_BG = '#F7F3E9';
const INK = '#161616';
const INK_MUTED = '#7C786E';
const GOLD_DEEP = '#7B5A1F';
// Single clean gold sheen (dark-light-dark) — no repeated bands.
const goldButtonShine =
  'linear-gradient(135deg, #B88B38 0%, #F1D98F 50%, #B88B38 100%)';

const MyProperties = () => {
  document.title = 'My Properties';
  const [page, setPage] = useState(1);
  const limit = 6;
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState('active');
  const [query, setQuery] = useState('');
  const [deleteDialog, setDeleteDialog] = useState({ open: false, propertyId: null, title: '' });
  const [propertyBeingDeleted, setPropertyBeingDeleted] = useState(null);
  const [viewersDialog, setViewersDialog] = useState({ open: false, property: null });

  // Active properties
  const { data: activeData, isLoading: activeLoading, isError: activeError, error: activeErrorMsg, refetch: refetchActive } = useQuery({
    queryKey: ['my-properties-active', page, query],
    queryFn: () => ApiService.getMyProperties({ page, limit, q: query }),
    keepPreviousData: true,
  });

  // Sold properties
  const { data: soldData, isLoading: soldLoading, isError: soldError, error: soldErrorMsg, refetch: refetchSold } = useQuery({
    queryKey: ['my-properties-sold', page, query],
    queryFn: () => ApiService.getMyProperties({ page, limit, status: 'sold', q: query }),
    keepPreviousData: true,
  });

  // All-time per-property exposure stats (Views / Emails / Opens / Clicks / Messages).
  const { data: summaryData } = useQuery({
    queryKey: ['exposure-summary'],
    queryFn: () => ApiService.getExposureSummary(),
    staleTime: 60_000,
  });

  const statsMap = useMemo(() => {
    const map = {};
    (summaryData?.data || []).forEach((s) => { map[s.propertyId] = s; });
    return map;
  }, [summaryData]);

  // Subscription — gates "Send to Matched Buyers" (Premium/VIP only).
  // "Who watched" viewer identities are VIP-only.
  const { data: subData } = useQuery({
    queryKey: ['my-subscription'],
    queryFn: () => ApiService.getMySubscription(),
    staleTime: 300_000,
  });
  const canSend = !!subData?.data?.current?.autoEmailEnabled;
  const isVip = String(subData?.data?.current?.tier || '').toLowerCase() === 'vip';

  // Seller-only page — My Properties is visible only after the user posts their
  // first property (client spec). Shares the cached ['property-stats'] query the
  // sidebar uses, so it resolves instantly for existing sellers.
  const { data: statsData, isLoading: statsLoading } = useQuery({
    queryKey: ['property-stats'],
    queryFn: () => ApiService.getPropertyStats(),
    staleTime: 60_000,
    retry: false,
  });
  const totalProperties = statsData?.data?.totalProperties || 0;

  // Send-to-matched-buyers (premium, owner-scoped, 7-day cooldown server-side).
  const sendMutation = useMutation({
    mutationFn: (propertyId) => ApiService.sendToMatchedBuyers(propertyId),
    onSuccess: (res) => toast.success(res?.message || 'Property sent to matched buyers.'),
    onError: (e) => {
      toast.error(e?.message || 'Could not send to matched buyers.');
      if (e?.upgrade) navigate('/user/subscription');
    },
  });
  const handleSend = (property) => {
    if (!canSend) { navigate('/user/subscription'); return; }
    sendMutation.mutate(property._id);
  };

  // Send-to-my-buyers (the seller's own private buyer list). When the
  // seller has zero buyers we route them to the Add Buyers page instead.
  const sendMyMutation = useMutation({
    mutationFn: (propertyId) => ApiService.sendToMyBuyers(propertyId),
    onSuccess: (res) => {
      const count = res?.data?.count ?? 0;
      if (count === 0) {
        toast('Add a buyer first — taking you there.', { icon: '👥' });
        navigate('/user/my-buyers');
      } else {
        toast.success(res?.message || `Sending to ${count} of your buyers.`);
      }
    },
    onError: (e) => toast.error(e?.message || 'Could not send to your buyers.'),
  });
  const handleSendMy = (property) => {
    // Sending is Premium-gated too — Basic sellers can see the option but
    // can't send (client: "he can see, but he can't send because he is not
    // subscribed"). Route them to upgrade instead.
    if (!canSend) { navigate('/user/subscription'); return; }
    sendMyMutation.mutate(property._id);
  };

  const currentData = tab === 'active' ? activeData : soldData;
  const isLoading = tab === 'active' ? activeLoading : soldLoading;
  const isError = tab === 'active' ? activeError : soldError;
  const error = tab === 'active' ? activeErrorMsg : soldErrorMsg;

  const properties = currentData?.data || [];
  const meta = currentData?.meta || { pages: 1, count: properties.length };

  // A status change moves a listing between the two tabs, so refresh both
  // lists plus the stats / exposure data derived from them.
  const refetch = () => {
    refetchActive();
    refetchSold();
    refreshListingQueries(queryClient);
  };

  const deleteMutation = useMutation({
    mutationFn: (propertyId) => ApiService.deleteProperty(propertyId),
    onSuccess: () => {
      toast.success('Property deleted successfully.');
      refreshListingQueries(queryClient);
      setDeleteDialog({ open: false, propertyId: null, title: '' });
      setPropertyBeingDeleted(null);
      refetch();
    },
    onError: (e) => {
      toast.error(e?.message || 'Failed to delete property.');
      setDeleteDialog({ open: false, propertyId: null, title: '' });
      setPropertyBeingDeleted(null);
    },
  });

  const handleOpenDeleteDialog = (property) => {
    setDeleteDialog({ open: true, propertyId: property._id, title: property.title });
  };

  const handleCloseDeleteDialog = () => {
    if (deleteMutation.isPending) return;
    setDeleteDialog({ open: false, propertyId: null, title: '' });
  };

  const handleConfirmDelete = () => {
    if (!deleteDialog.propertyId) return;
    setPropertyBeingDeleted(deleteDialog.propertyId);
    deleteMutation.mutate(deleteDialog.propertyId);
  };

  const handleMarkAsSold = async (propertyId) => {
    try {
      await ApiService.markPropertyAsSold(propertyId);
      toast.success('Property marked as sold!');
      refetch();
    } catch (e) {
      toast.error(e?.message || 'Failed to mark as sold');
    }
  };

  const handleMarkAsActive = async (propertyId) => {
    try {
      await ApiService.markPropertyAsActive(propertyId);
      toast.success('Property is back on sale!');
      refetch();
    } catch (e) {
      toast.error(e?.message || 'Failed to mark as active');
    }
  };

  // Wait for stats before deciding so a real seller never gets bounced on a
  // flash; then redirect non-sellers (no posted property) to the dashboard.
  if (statsLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh', bgcolor: PAGE_BG }}>
        <CircularProgress sx={{ color: '#B68A37' }} />
      </Box>
    );
  }
  if (totalProperties === 0) {
    return <Navigate to="/user" replace />;
  }

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, bgcolor: PAGE_BG, minHeight: '100%', borderRadius: 2 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2, mb: 2.5 }}>
        <Box>
          <Typography sx={{ fontFamily: '"Sora", "Inter", -apple-system, system-ui, sans-serif', fontWeight: 700, fontSize: { xs: '1.7rem', md: '2.1rem' }, color: INK, lineHeight: 1.05 }}>
            My Properties
          </Typography>
          <Typography sx={{ fontSize: '0.88rem', color: INK_MUTED, mt: 0.4 }}>
            Manage your listings and track their performance.
          </Typography>
        </Box>
        <Button
          onClick={() => navigate('/user/post-property')}
          startIcon={<Plus size={18} strokeWidth={2.4} />}
          sx={{ textTransform: 'none', fontWeight: 700, fontSize: '0.9rem', color: '#1B1408', background: goldButtonShine, borderRadius: '9px', px: 2.25, py: 1, border: '1px solid rgba(184,139,56,0.7)', boxShadow: '0 6px 14px -7px rgba(143,100,30,0.45)', '&:hover': { background: goldButtonShine, transform: 'translateY(-1px)' } }}
        >
          Add New Property
        </Button>
      </Box>

      {/* Portfolio analytics — Premium/VIP get the full performance band +
          insight cards; Basic sellers get a dark Premium-upgrade overlay
          card in its place (mockup: basic-user-property.jpeg, 2026-05-24). */}
      {canSend ? (
        <PortfolioOverview summary={summaryData?.data || []} properties={properties} />
      ) : (
        <Box sx={{
          position: 'relative', borderRadius: '20px', overflow: 'hidden', mb: { xs: 2, md: 3 },
          background: 'linear-gradient(135deg, #1B1408 0%, #2A2010 55%, #1B1408 100%)',
          border: '1px solid rgba(217,180,95,0.35)',
          boxShadow: '0 24px 50px -22px rgba(20,18,10,0.55)',
        }}>
          {/* GHOST PREVIEW — the actual Premium PortfolioOverview rendered
              behind the dark overlay, blurred + dimmed so Basic sellers
              feel what they're missing (per client direction: "feel hu keh
              ye ha lekin lock ha"). aria-hidden so it doesn't leak to
              screen readers; pointer-events disabled so it's purely visual. */}
          <Box
            aria-hidden
            sx={{
              position: 'absolute', inset: 0, pointerEvents: 'none',
              filter: 'blur(8px)', opacity: 0.45,
              transform: 'scale(1.02)',  // hide blurred edges
              userSelect: 'none',
            }}
          >
            <PortfolioOverview summary={summaryData?.data || []} properties={properties} />
          </Box>
          {/* Dark gradient veil over the ghost — keeps the foreground text
              readable while letting the layout silhouette bleed through. */}
          <Box sx={{
            position: 'absolute', inset: 0, pointerEvents: 'none',
            background: 'linear-gradient(135deg, rgba(27,20,8,0.88) 0%, rgba(42,32,16,0.92) 55%, rgba(27,20,8,0.95) 100%)',
          }} />

          {/* Decorative gold radial behind content */}
          <Box sx={{ position: 'absolute', top: -80, right: -60, width: 280, height: 280, borderRadius: '50%', background: 'radial-gradient(circle, rgba(217,180,95,0.25) 0%, transparent 70%)', pointerEvents: 'none' }} />
          <Box sx={{ position: 'absolute', bottom: -60, left: -40, width: 220, height: 220, borderRadius: '50%', background: 'radial-gradient(circle, rgba(217,180,95,0.14) 0%, transparent 70%)', pointerEvents: 'none' }} />

          <Box sx={{ position: 'relative', p: { xs: 3, md: 4.5 }, textAlign: 'center' }}>
            {/* Crown icon */}
            <Box sx={{
              width: 56, height: 56, mx: 'auto', mb: 2,
              borderRadius: '14px', display: 'grid', placeItems: 'center',
              background: 'linear-gradient(135deg, #EFD58A 0%, #B68A37 100%)',
              color: '#1B1408',
              boxShadow: '0 14px 28px -10px rgba(143,100,30,0.55), inset 0 1px 0 rgba(255,255,255,0.55)',
            }}>
              <Crown size={26} strokeWidth={2.2} />
            </Box>

            {/* Headline */}
            <Typography sx={{
              fontFamily: '"Sora", "Inter", sans-serif',
              fontWeight: 700, fontSize: { xs: '1.4rem', md: '1.75rem' },
              color: '#fff', lineHeight: 1.2, mb: 0.5,
            }}>
              Upgrade to Premium to Unlock
            </Typography>
            <Typography sx={{
              fontFamily: '"Sora", "Inter", -apple-system, system-ui, sans-serif',
              fontWeight: 700, fontSize: { xs: '1.5rem', md: '1.9rem' }, lineHeight: 1.1, mb: 1.5,
              background: 'linear-gradient(135deg, #F6E4A8 0%, #D9B45F 45%, #B68A37 100%)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
            }}>
              Investor Exposure Analytics
            </Typography>
            <Typography sx={{ fontSize: { xs: '0.85rem', md: '0.92rem' }, color: '#C9BFA8', maxWidth: 560, mx: 'auto', mb: 3, lineHeight: 1.55 }}>
              Get full visibility into buyer activity, campaign performance, and investor engagement on your properties.
            </Typography>

            {/* 7 feature icons row */}
            <Box sx={{
              display: 'grid',
              gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(4, 1fr)', lg: 'repeat(7, 1fr)' },
              gap: { xs: 1.5, md: 2 }, mb: 3.5,
            }}>
              {[
                { icon: Users,      label: 'Buyer Match Distribution' },
                { icon: Send,       label: 'Email Delivery Tracking' },
                { icon: MailOpen,   label: 'Open & Click Analytics' },
                { icon: Clock,      label: 'Buyer Activity Timeline' },
                { icon: BarChart3,  label: 'Exposure Reports' },
                { icon: Target,     label: 'Send to Matched Buyers' },
                { icon: Wand2,      label: 'Smart Insights' },
              ].map((f) => {
                const Ic = f.icon;
                return (
                  <Box key={f.label} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.85 }}>
                    {/* Icon tile + small lock badge pinned to right-bottom
                        corner (matches the reference mockup). */}
                    <Box sx={{
                      position: 'relative',
                      width: 46, height: 46, borderRadius: '12px',
                      display: 'grid', placeItems: 'center',
                      bgcolor: 'rgba(239,213,138,0.08)',
                      border: '1px solid rgba(239,213,138,0.22)',
                      color: '#EFD58A',
                    }}>
                      <Ic size={20} strokeWidth={2.1} />
                      <Box sx={{
                        position: 'absolute', right: -4, bottom: -4,
                        width: 18, height: 18, borderRadius: '50%',
                        display: 'grid', placeItems: 'center',
                        bgcolor: '#1B1408',
                        border: '1.5px solid rgba(239,213,138,0.55)',
                        color: '#EFD58A',
                        boxShadow: '0 4px 8px -2px rgba(0,0,0,0.55)',
                      }}>
                        <Lock size={9} strokeWidth={2.6} />
                      </Box>
                    </Box>
                    <Typography sx={{ fontSize: '0.7rem', fontWeight: 600, color: '#C9BFA8', textAlign: 'center', lineHeight: 1.3 }}>{f.label}</Typography>
                  </Box>
                );
              })}
            </Box>

            {/* CTA */}
            <Button
              onClick={() => navigate('/user/subscription')}
              startIcon={<Lock size={15} strokeWidth={2.4} />}
              sx={{
                textTransform: 'none', fontWeight: 800, fontSize: '0.98rem',
                color: '#1B1408', background: goldButtonShine,
                borderRadius: '11px', px: 3.5, py: 1.25,
                border: '1px solid rgba(255,235,165,0.55)',
                boxShadow: '0 14px 30px -12px rgba(143,100,30,0.65), inset 0 1px 0 rgba(255,255,255,0.55)',
                '&:hover': { background: goldButtonShine, transform: 'translateY(-1px)' },
              }}
            >
              Upgrade to Premium
            </Button>

            {/* Trust line */}
            <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: { xs: 1.25, md: 2.5 }, color: '#A8A39A', fontSize: '0.78rem' }}>
              <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
                <ShieldCheck size={13} /> Cancel Anytime
              </Box>
              <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
                <CreditCard size={13} /> Secure Payment
              </Box>
              <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
                <Zap size={13} /> Instant Access
              </Box>
            </Box>
          </Box>
        </Box>
      )}

      {/* (Removed older small "Unlock Send to Matched Buyers" strip — the
          new dark Premium upsell card above already covers this messaging
          for Basic sellers, no need to double-nudge.) */}

      {/* Search + tabs */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5, flexWrap: 'wrap' }}>
        <TextField
          value={query}
          onChange={(e) => { setQuery(e.target.value); setPage(1); }}
          placeholder="Search by title or address"
          size="small"
          InputProps={{ startAdornment: <Box sx={{ display: 'flex', mr: 1, color: INK_MUTED }}><Search size={17} /></Box> }}
          sx={{ width: { xs: '100%', sm: 340 }, bgcolor: '#fff', borderRadius: '9px', '& .MuiOutlinedInput-root': { borderRadius: '9px' } }}
        />
        {query && <Button variant="text" onClick={() => setQuery('')} sx={{ color: GOLD_DEEP, textTransform: 'none' }}>Clear</Button>}
      </Box>

      <Tabs
        value={tab}
        onChange={(_, v) => { setTab(v); setPage(1); }}
        sx={{ mb: 3, '& .MuiTab-root': { textTransform: 'none', fontWeight: 700 }, '& .Mui-selected': { color: `${GOLD_DEEP} !important` }, '& .MuiTabs-indicator': { backgroundColor: GOLD_DEEP } }}
      >
        <Tab label="Active Properties" value="active" />
        <Tab label="Sold Properties" value="sold" />
      </Tabs>

      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 200 }}>
          <CircularProgress sx={{ color: '#B68A37' }} />
        </Box>
      ) : isError ? (
        <Typography color="error">{error?.message || 'Failed to load properties.'}</Typography>
      ) : properties.length === 0 ? (
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 300, bgcolor: '#fff', borderRadius: '14px', border: '1px solid rgba(182,138,55,0.16)', p: 4 }}>
          <img src={Home2Svg} alt="No properties" style={{ width: 80, height: 80, marginBottom: 16, opacity: 0.7 }} />
          <Typography color="text.secondary" fontSize={18} sx={{ mb: 1, fontWeight: 600 }}>
            No properties listed yet
          </Typography>
          <Typography color="text.secondary" fontSize={14} textAlign="center" sx={{ mb: 3 }}>
            Start by posting your first property for sale to see it listed here.
          </Typography>
          <Button
            onClick={() => navigate('/user/post-property')}
            sx={{ textTransform: 'none', fontWeight: 700, color: '#1B1408', background: goldButtonShine, borderRadius: '9px', px: 3, py: 1 }}
          >
            Post Your First Property
          </Button>
        </Box>
      ) : (
        <>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {properties.map((property) => (
              <SellerPropertyCard
                key={property._id}
                property={property}
                stats={statsMap[property._id]}
                onViewReport={() => navigate(`/user/properties/${property._id}/report`)}
                onViewViewers={() => setViewersDialog({ open: true, property })}
                onMarkAsSold={() => handleMarkAsSold(property._id)}
                showMarkAsSold={tab === 'active'}
                onMarkAsActive={() => handleMarkAsActive(property._id)}
                showMarkAsActive={tab === 'sold'}
                onDelete={() => handleOpenDeleteDialog(property)}
                deleteLoading={deleteMutation.isPending && propertyBeingDeleted === property._id}
                canSend={canSend}
                isVip={isVip}
                onSend={() => handleSend(property)}
                sending={sendMutation.isPending && sendMutation.variables === property._id}
                onSendMyBuyers={() => handleSendMy(property)}
                sendingMyBuyers={sendMyMutation.isPending && sendMyMutation.variables === property._id}
              />
            ))}
          </Box>

          {/* Pagination */}
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', mt: 4, gap: 2 }}>
            <Button variant="outlined" size="small" onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1} sx={{ textTransform: 'none', borderColor: 'rgba(182,138,55,0.4)', color: GOLD_DEEP }}>
              Previous
            </Button>
            <Typography sx={{ fontSize: 14, color: INK_MUTED }}>Page {page} of {meta.pages}</Typography>
            <Button variant="outlined" size="small" onClick={() => setPage(Math.min(meta.pages, page + 1))} disabled={page === meta.pages} sx={{ textTransform: 'none', borderColor: 'rgba(182,138,55,0.4)', color: GOLD_DEEP }}>
              Next
            </Button>
          </Box>
        </>
      )}

      <Dialog open={deleteDialog.open} onClose={handleCloseDeleteDialog} aria-labelledby="delete-property-dialog-title">
        <DialogTitle id="delete-property-dialog-title">Delete Property</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete{' '}
            <Typography component="span" fontWeight={600}>{deleteDialog.title || 'this property'}</Typography>
            ? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDeleteDialog} disabled={deleteMutation.isPending}>Cancel</Button>
          <Button onClick={handleConfirmDelete} color="error" variant="contained" disabled={deleteMutation.isPending} sx={{ textTransform: 'none' }}>
            {deleteMutation.isPending ? <CircularProgress size={20} color="inherit" /> : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>

      <PropertyViewersDialog
        open={viewersDialog.open}
        property={viewersDialog.property}
        onClose={() => setViewersDialog({ open: false, property: null })}
      />
    </Box>
  );
};

export default MyProperties;
