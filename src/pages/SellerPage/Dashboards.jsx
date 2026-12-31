import React, { useState } from 'react';
import { Box, Typography, Button, InputBase, Select, MenuItem, Checkbox, CircularProgress, useMediaQuery } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import SearchIcon from '@mui/icons-material/Search';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import LocalOfferOutlinedIcon from '@mui/icons-material/LocalOfferOutlined';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import FavoriteIcon from '@mui/icons-material/Favorite';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import MyLocationIcon from '@mui/icons-material/MyLocation';
import HomeWorkOutlinedIcon from '@mui/icons-material/HomeWorkOutlined';
import PeopleAltOutlinedIcon from '@mui/icons-material/PeopleAltOutlined';
import ApiService from '../../api/api_service';
import { useApp } from '../../context/AppContext';
import timeAgo from '../../utils/time-ago';
import { D, cardSx, goldBtnSx, outlineBtnSx, viewDealBtnSx } from '../../theme/design';

const money = (n) => `$${Number(n || 0).toLocaleString('en-US')}`;
const short = (n) => (n >= 1000 ? `$${Math.round(n / 1000)}k` : `$${n}`);
const first = (n = '') => n.trim().split(/\s+/)[0] || '';
const addr = (p) => {
  const a = p.location?.address || {};
  const s = a.streetAddress || p.title || '';
  return a.city && s.toLowerCase().includes(String(a.city).toLowerCase()) ? s : [s, a.city, [a.state, a.zipCode].filter(Boolean).join(' ')].filter(Boolean).join(', ');
};
const specs = (p) => [p.bedrooms != null && `${p.bedrooms} bd`, p.bathrooms != null && `${p.bathrooms} ba`, p.area && `${Number(p.area).toLocaleString()} sqft`, p.propertyTypeName].filter(Boolean).join(' • ');
const greet = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; };
const timeLabel = (d) => {
  if (!d) return null;
  const x = new Date(d);
  const same = x.toDateString() === new Date().toDateString();
  return `${same ? 'Today' : x.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}, ${x.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`;
};
const Spinner = () => <Box sx={{ display: 'grid', placeItems: 'center', minHeight: 300 }}><CircularProgress sx={{ color: D.gold }} /></Box>;
// Property picture; shows a house icon when there is none or the file no longer exists.
const Thumb = ({ src, w, h, r }) => (
  <Box sx={{ position: 'relative', width: w, height: h, borderRadius: r, overflow: 'hidden', bgcolor: '#EFE9DC', flexShrink: 0, display: 'grid', placeItems: 'center' }}>
    <HomeWorkOutlinedIcon sx={{ color: D.muted, opacity: 0.45 }} />
    {src && <Box component="img" src={src} alt="" onError={(e) => { e.currentTarget.style.display = 'none'; }} sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />}
  </Box>
);
const Title = ({ children, right }) => (
  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 0.5, mb: 0.5 }}>
    <Typography sx={{ fontWeight: 700, fontSize: '1.05rem', whiteSpace: 'nowrap' }}>{children}</Typography><Box sx={{ whiteSpace: { sm: 'nowrap' } }}>{right}</Box>
  </Box>
);
const Pill = ({ children, bg = D.bg, fg = D.muted }) => (
  <Box component="span" sx={{ px: 1, py: 0.25, borderRadius: '6px', fontSize: '0.68rem', fontWeight: 600, bgcolor: bg, color: fg, border: `1px solid ${D.line}`, whiteSpace: 'nowrap' }}>{children}</Box>
);
const Link2 = ({ onClick, children }) => (
  <Box onClick={onClick} sx={{ color: D.goldDark, fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
    {children} <ArrowForwardIcon sx={{ fontSize: 14 }} />
  </Box>
);

const SearchRow = ({ label = 'Search Deals', typeLabel = 'All Property Types' }) => {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [type, setType] = useState('');
  const { data } = useQuery({ queryKey: ['property-types'], queryFn: () => ApiService.getAllHomeTypes() });
  const go = () => {
    const p = new URLSearchParams();
    if (q.trim()) p.set('search', q.trim());
    if (type) p.set('propertyType', type);
    navigate(`/search?${p}`);
  };
  return (
    <Box sx={{ display: 'flex', gap: 1.5, flexWrap: { xs: 'wrap', md: 'nowrap' }, alignItems: 'center' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 1.5, height: 44, bgcolor: '#fff', border: `1px solid ${D.line}`, borderRadius: '8px', flex: 1, minWidth: 220 }}>
        <SearchIcon sx={{ color: D.muted, fontSize: 19 }} />
        <InputBase value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && go()} placeholder="Search by City, State, or ZIP Code..." sx={{ flex: 1, fontSize: '0.88rem' }} />
      </Box>
      <Select displayEmpty size="small" value={type} onChange={(e) => setType(e.target.value)} sx={{ height: 44, minWidth: 170, bgcolor: '#fff', borderRadius: '8px', fontSize: '0.88rem', '& fieldset': { borderColor: D.line } }} renderValue={(v) => (data?.data || []).find((t) => t._id === v)?.name || typeLabel}>
        <MenuItem value="">{typeLabel}</MenuItem>
        {(data?.data || []).map((t) => <MenuItem key={t._id} value={t._id}>{t.name}</MenuItem>)}
      </Select>
      <Button endIcon={<ArrowForwardIcon sx={{ fontSize: 16 }} />} onClick={go} sx={{ ...goldBtnSx, height: 44, px: 2.5 }}>{label}</Button>
    </Box>
  );
};

const StepChip = ({ n, t }) => (
  <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75, px: 1.25, py: 0.5, border: `1px solid ${D.line}`, borderRadius: '6px', bgcolor: '#fff', fontSize: '0.75rem' }}><b>{n}.</b> {t}</Box>
);
const Stat = ({ label, value, sub, icon: Ic, color, bg }) => (
  <Box sx={{ ...cardSx, p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
    <Box>
      <Typography sx={{ fontSize: '0.78rem', fontWeight: 600, color: D.ink }}>{label}</Typography>
      <Typography sx={{ fontSize: '1.6rem', fontWeight: 800, lineHeight: 1.2, color }}>{value}</Typography>
      <Typography sx={{ fontSize: '0.7rem', color: D.muted }}>{sub}</Typography>
    </Box>
    <Box sx={{ width: 30, height: 30, borderRadius: '8px', bgcolor: bg, color, display: 'grid', placeItems: 'center' }}><Ic sx={{ fontSize: 17 }} /></Box>
  </Box>
);
const Banner = ({ icon: Ic, title, text, steps, children }) => (
  <Box sx={{ ...cardSx, bgcolor: '#FCF5E4', borderColor: '#EBD9A8', p: 2.5, display: 'flex', gap: 2, flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center' }}>
    <Box sx={{ display: 'flex', gap: 1.5, flex: 1, minWidth: 260 }}>
      <Box sx={{ width: 40, height: 40, borderRadius: '10px', bgcolor: '#fff', border: `1px solid ${D.line}`, color: D.gold, display: 'grid', placeItems: 'center', flexShrink: 0 }}><Ic /></Box>
      <Box>
        <Typography sx={{ fontWeight: 700 }}>{title}</Typography>
        <Typography sx={{ color: D.muted, fontSize: '0.85rem', mb: 1 }}>{text}</Typography>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>{steps.map((s, i) => <StepChip key={s} n={i + 1} t={s} />)}</Box>
      </Box>
    </Box>
    <Box sx={{ textAlign: 'center' }}>{children}</Box>
  </Box>
);
const Card3 = ({ icon: Ic, title, big, sub, bg, bd, color, onClick }) => (
  <Box onClick={onClick} role={onClick ? 'button' : undefined} sx={{ ...cardSx, cursor: onClick ? 'pointer' : 'default', bgcolor: bg, borderColor: bd, p: 2, display: 'flex', alignItems: big === undefined ? 'center' : 'flex-start', gap: 1.5, flexDirection: big === undefined ? 'row' : 'column' }}>
    {big === undefined ? (
      <>
        <Box sx={{ width: 36, height: 36, borderRadius: '9px', bgcolor: '#fff', color, display: 'grid', placeItems: 'center' }}><Ic sx={{ fontSize: 20 }} /></Box>
        <Box><Typography sx={{ fontWeight: 700, fontSize: '1rem' }}>{title}</Typography><Typography sx={{ fontSize: '0.78rem', color: D.muted }}>{sub}</Typography></Box>
      </>
    ) : (
      <>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: D.ink, fontWeight: 700, fontSize: '0.95rem' }}><Ic sx={{ fontSize: 18, color }} />{title}</Box>
        <Typography sx={{ fontSize: '1.6rem', fontWeight: 800, lineHeight: 1.2, color: D.ink }}>{big}</Typography>
        <Typography sx={{ fontSize: '0.8rem', color: D.muted }}>{sub}</Typography>
      </>
    )}
  </Box>
);

/* ----------------------------------------------------------------- BUYER */
export const BuyerDash = () => {
  const { user } = useApp();
  const navigate = useNavigate();
  const narrow = useMediaQuery('(max-width:1100px)');
  const [skipped, setSkipped] = useState(() => localStorage.getItem('dom_skip_buybox') === '1');
  const { data, isLoading, refetch } = useQuery({ queryKey: ['dash-buyer'], queryFn: () => ApiService.getBuyerDashboard(), staleTime: 15000 });
  const { data: wl, refetch: refetchSaved } = useQuery({ queryKey: ['my-watchlist'], queryFn: () => ApiService.getMyWatchlist(), staleTime: 15000 });
  if (isLoading) return <Spinner />;
  const d = data?.data || {};
  const savedIds = new Set((wl?.data || []).map((i) => i.property?._id).filter(Boolean));
  const save = async (id) => {
    const wasSaved = savedIds.has(id);
    try { await ApiService.updateWatchlist(id); toast.success(wasSaved ? 'Removed from watchlist' : 'Saved to watchlist'); refetchSaved(); refetch(); } catch { toast.error('Could not update watchlist'); }
  };
  const saveBtn = (id) => {
    const on = savedIds.has(id);
    return <Button size="small" aria-pressed={on} startIcon={on ? <FavoriteIcon sx={{ fontSize: 14 }} /> : <FavoriteBorderIcon sx={{ fontSize: 14 }} />} onClick={() => save(id)} sx={outlineBtnSx}>{on ? 'Saved' : 'Save'}</Button>;
  };
  const contact = async (p) => {
    try {
      const own = await ApiService.getPropertyById(p._id);
      const uid = own?.data?.user?._id || own?.data?.user;
      const r = await ApiService.getChatId(uid, p._id);
      if (r?.data) navigate(`/user/inbox?chatId=${r.data}`);
    } catch { toast.error('Could not open chat'); }
  };

  if (!d.hasActivity) {
    const s = d.stats || {};
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
        <Box>
          <Typography sx={{ fontSize: '1.45rem', fontWeight: 700 }}>Welcome to DealsOffMarket, {first(user?.name)} 👋</Typography>
          <Typography sx={{ color: D.muted, fontSize: '0.9rem' }}>Find your next off-market investment opportunity.</Typography>
        </Box>
        <SearchRow label="Explore Deals" typeLabel="All Properties" />
        {!skipped && (
          <Banner icon={AutoAwesomeIcon} title="Create Your Buy Box to Unlock Matching Off-Market Opportunities" text="Tell us your target markets, budget, and criteria to instantly get matched with off-market deals." steps={['Set target locations & budget', 'Choose property types', 'Get matched with deals']}>
            <Box sx={{ display: 'flex', gap: 1, mb: 0.75 }}>
              <Button startIcon={<AutoAwesomeIcon sx={{ fontSize: 16 }} />} onClick={() => navigate('/user/buy-box')} sx={goldBtnSx}>Create My Buy Box</Button>
              <Button endIcon={<ArrowForwardIcon sx={{ fontSize: 16 }} />} onClick={() => { localStorage.setItem('dom_skip_buybox', '1'); setSkipped(true); }} sx={outlineBtnSx}>Skip for now</Button>
            </Box>
            <Typography sx={{ fontSize: '0.7rem', color: D.muted }}>Takes less than 3 minutes • Or skip to browse directly</Typography>
          </Banner>
        )}
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4,1fr)' }, gap: 2 }}>
          <Stat label="Matches Found" value={s.matchesFound || 0} sub="Set Buy Box to find matches" icon={SearchIcon} color={D.blueInk} bg={D.blue} />
          <Stat label="Saved Properties" value={s.savedProperties || 0} sub={`${s.savedProperties || 0} watchlisted properties`} icon={FavoriteBorderIcon} color={D.greenInk} bg={D.green} />
          <Stat label="Inquiries Sent" value={s.inquiriesSent || 0} sub="Contact sellers directly" icon={ChatBubbleOutlineIcon} color={D.purpleInk} bg={D.purple} />
          <Stat label="Deals Viewed" value={s.dealsViewed || 0} sub={`${s.dealsViewed || 0} properties inspected`} icon={VisibilityOutlinedIcon} color={D.amberInk} bg={D.amber} />
        </Box>
        <Box sx={{ display: 'grid', gridTemplateColumns: narrow ? 'minmax(0,1fr)' : 'minmax(0,1fr) 300px', gap: 2.5, alignItems: 'stretch' }}>
          <Box sx={{ ...cardSx, p: 2.5 }}>
            <Title>Featured Off-Market Properties Available Now</Title>
            <Typography sx={{ color: D.muted, fontSize: '0.82rem', mb: 1.5 }}>Explore active inventory, save favorites, or contact sellers directly</Typography>
            {(d.featured || []).map((p) => (
              <Box key={p._id} sx={{ display: 'flex', gap: 1.5, py: 1.25, borderTop: `1px solid ${D.line}`, alignItems: 'center', flexWrap: 'wrap' }}>
                <Thumb src={p.image} w={76} h={56} r="6px" />
                <Box sx={{ flex: 1, minWidth: 180 }}>
                  <Typography sx={{ fontWeight: 700, fontSize: '0.9rem' }}>{addr(p)}</Typography>
                  <Typography sx={{ fontWeight: 700, fontSize: '1rem' }}>{money(p.price)}</Typography>
                  <Typography sx={{ fontSize: '0.75rem', color: D.muted }}>{specs(p)}</Typography>
                </Box>
                <Box sx={{ textAlign: 'right' }}>
                  <Typography sx={{ fontSize: '0.7rem', color: D.muted, mb: 0.5 }}>Posted {timeAgo(p.createdAt)}</Typography>
                  <Box sx={{ display: 'flex', gap: 0.75 }}>
                    {saveBtn(p._id)}
                    <Button size="small" startIcon={<ChatBubbleOutlineIcon sx={{ fontSize: 14 }} />} onClick={() => contact(p)} sx={outlineBtnSx}>Contact Seller</Button>
                    <Button size="small" onClick={() => navigate(`/property/${p._id}`)} sx={viewDealBtnSx}>View Deal</Button>
                  </Box>
                </Box>
              </Box>
            ))}
            <Box sx={{ textAlign: 'center', pt: 1.5, borderTop: `1px solid ${D.line}` }}><Link2 onClick={() => navigate('/search')}>Browse All Active Properties</Link2></Box>
          </Box>
          <Box sx={{ ...cardSx, p: 2.5 }}>
            <Title>My Buy Box</Title>
            <Box sx={{ mt: 1.5, border: `1px dashed ${D.line}`, borderRadius: '10px', p: 2.5, textAlign: 'center', bgcolor: D.bg }}>
              <MyLocationIcon sx={{ color: D.gold }} />
              <Typography sx={{ fontWeight: 600, fontSize: '0.85rem', mt: 0.5 }}>Not configured yet.</Typography>
              <Typography sx={{ color: D.muted, fontSize: '0.78rem', mb: 1 }}>Match your criteria with off-market properties.</Typography>
              <Link2 onClick={() => navigate('/user/buy-box')}>Set Up Buy Box</Link2>
            </Box>
          </Box>
        </Box>
      </Box>
    );
  }

  const sm = d.summary || {};
  const iconFor = { new_property: [AutoAwesomeIcon, D.goldSoft, D.gold], message: [ChatBubbleOutlineIcon, D.purple, D.purpleInk], price_drop: [LocalOfferOutlinedIcon, D.green, D.greenInk], offer: [LocalOfferOutlinedIcon, D.goldSoft, D.gold], saved: [FavoriteIcon, D.goldSoft, D.gold], showing: [ChatBubbleOutlineIcon, D.green, D.greenInk] };
  // Email and the event types are on unless switched off; SMS is opt-in.
  const alertOn = (k) => !!d.prefs && (k === 'sms' ? !!d.prefs.sms : d.prefs[k] !== false);
  const setAlert = async (k, on) => {
    if (!d.prefs) { toast.info('Create your Buy Box first, then choose your alerts'); navigate('/user/buy-box'); return; }
    try { await ApiService.updateAlertPrefs({ [k]: on }); await refetch(); toast.success('Alert preferences saved'); } catch { toast.error('Could not save your alert preferences'); }
  };
  const alertBox = ([k, l]) => <Box component="label" key={k} sx={{ display: 'flex', alignItems: 'center', fontSize: '0.72rem', mr: 1, cursor: 'pointer' }}><Checkbox size="small" checked={alertOn(k)} onChange={(e) => setAlert(k, e.target.checked)} sx={{ p: 0.4, '&.Mui-checked': { color: D.gold } }} />{l}</Box>;
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
        <Box>
          <Typography sx={{ fontSize: '1.45rem', fontWeight: 700 }}>{greet()}, {first(user?.name)}! Here&apos;s what&apos;s new.</Typography>
          <Typography sx={{ color: D.muted, fontSize: '0.9rem' }}>Your latest off-market opportunities • Updated today</Typography>
        </Box>
        <Box sx={{ flex: 1, minWidth: 320, maxWidth: 640 }}><SearchRow /></Box>
      </Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0,1fr)', md: 'repeat(3,minmax(0,1fr))' }, gap: 2 }}>
        <Card3 icon={AutoAwesomeIcon} title={`${sm.newInAreas || 0} New in Searched Areas`} sub="In locations you recently searched" bg={D.blue} bd="#C9DBF3" color={D.blueInk} />
        <Card3 icon={LocalOfferOutlinedIcon} title={`${sm.priceDrops || 0} Price ${sm.priceDrops === 1 ? 'Drop' : 'Drops'}`} sub="On properties you saved" onClick={() => navigate('/user/watchlist?filter=drops')} bg={D.green} bd="#BFE0CF" color={D.greenInk} />
        <Card3 icon={ChatBubbleOutlineIcon} title={`${sm.newReplies || 0} New ${sm.newReplies === 1 ? 'Reply' : 'Replies'}`} sub={sm.replyFrom ? `From seller on ${sm.replyFrom}` : 'From sellers'} bg={D.purple} bd="#D8CFF1" color={D.purpleInk} />
      </Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: narrow ? 'minmax(0,1fr)' : 'minmax(0,3fr) minmax(0,2fr)', gap: 2.5, alignItems: 'stretch' }}>
        <Box sx={{ ...cardSx, p: 2.5 }}>
          <Title>New Since Your Last Visit</Title>
          <Typography sx={{ color: D.muted, fontSize: '0.8rem', mb: 1.5 }}>{d.previousVisitAt ? `Properties posted since your last visit (${timeLabel(d.previousVisitAt)})` : 'This is your first visit — properties posted from now on will show here.'}</Typography>
          {(d.newSinceLastVisit || []).length === 0 && <Typography sx={{ color: D.muted, fontSize: '0.85rem', py: 2 }}>No new properties since your last visit.</Typography>}
          {(d.newSinceLastVisit || []).map((p) => (
            <Box key={p._id} sx={{ border: `1px solid ${D.line}`, borderRadius: '10px', p: 1.25, mb: 1.25, display: 'flex', gap: 1.5, alignItems: 'center', flexWrap: 'wrap' }}>
              <Thumb src={p.image} w={90} h={66} r="8px" />
              <Box sx={{ flex: 1, minWidth: 180 }}>
                <Typography sx={{ fontWeight: 700, fontSize: '0.92rem' }}>{addr(p)}</Typography>
                <Typography sx={{ fontWeight: 800, fontSize: '1.05rem' }}>{money(p.price)}</Typography>
                <Typography sx={{ fontSize: '0.76rem', color: D.muted }}>{specs(p)}</Typography>
                <Pill>Posted {timeAgo(p.createdAt)}</Pill>
              </Box>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, width: 96 }}>
                {saveBtn(p._id)}
                <Button size="small" startIcon={<ChatBubbleOutlineIcon sx={{ fontSize: 14 }} />} onClick={() => contact(p)} sx={outlineBtnSx}>Contact</Button>
                <Button size="small" onClick={() => navigate(`/property/${p._id}`)} sx={viewDealBtnSx}>View Deal</Button>
              </Box>
            </Box>
          ))}
          <Box sx={{ borderTop: `1px solid ${D.line}`, mt: 1.5, pt: 1.5 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
              <Typography sx={{ fontWeight: 700, fontSize: '0.9rem' }}>Recently Viewed Properties</Typography>
              <Button size="small" endIcon={<ArrowForwardIcon sx={{ fontSize: 14 }} />} onClick={() => navigate('/search')} sx={{ ...outlineBtnSx }}>Continue Browsing</Button>
            </Box>
            {(d.recentlyViewed || []).length === 0 && <Typography sx={{ color: D.muted, fontSize: '0.82rem' }}>You haven&apos;t viewed any properties yet.</Typography>}
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))' }, gap: 1.25 }}>
              {(d.recentlyViewed || []).slice(0, 2).map((p) => (
                <Box key={p._id} onClick={() => navigate(`/property/${p._id}`)} sx={{ border: `1px solid ${D.line}`, borderRadius: '10px', p: 1, display: 'flex', gap: 1, alignItems: 'center', cursor: 'pointer', minWidth: 0 }}>
                  <Thumb src={p.image} w={48} h={40} r="6px" />
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography noWrap sx={{ fontWeight: 700, fontSize: '0.8rem' }}>{addr(p)}</Typography>
                    <Typography sx={{ fontSize: '0.7rem', color: D.muted }}>{specs(p).split(' • ').slice(0, 2).join(' • ')} • Viewed {timeAgo(p.viewedAt)}</Typography>
                  </Box>
                  <Box sx={{ textAlign: 'right' }}><Typography sx={{ fontWeight: 700, fontSize: '0.8rem' }}>{money(p.price)}</Typography><Typography sx={{ fontSize: '0.7rem', color: D.goldDark, fontWeight: 600 }}>Continue →</Typography></Box>
                </Box>
              ))}
            </Box>
          </Box>
        </Box>
        <Box sx={{ ...cardSx, overflow: 'hidden' }}>
          <Box sx={{ p: 2.5 }}>
            <Title right={<Typography sx={{ fontSize: '0.75rem', color: D.muted }}>Live updates • <Box component="span" onClick={() => navigate('/user/notifications')} sx={{ color: D.goldDark, fontWeight: 600, cursor: 'pointer' }}>See All New Activity →</Box></Typography>}>Your Activity Feed</Title>
            {(d.activity || []).length === 0 && <Typography sx={{ color: D.muted, fontSize: '0.85rem', py: 2 }}>No new activity yet.</Typography>}
            {(d.activity || []).map((a, i) => {
              const [Ic, bg, c] = iconFor[a.type] || iconFor.message;
              return (
                <Box key={i} sx={{ display: 'flex', gap: 1.25, py: 1.25, borderTop: i ? `1px solid ${D.line}` : 'none' }}>
                  <Box sx={{ width: 32, height: 32, borderRadius: '8px', bgcolor: bg, color: c, display: 'grid', placeItems: 'center', flexShrink: 0 }}><Ic sx={{ fontSize: 17 }} /></Box>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}><Typography sx={{ fontWeight: 700, fontSize: '0.85rem' }}>{a.title}</Typography><Typography sx={{ fontSize: '0.7rem', color: D.muted, whiteSpace: 'nowrap' }}>{timeAgo(a.at)}</Typography></Box>
                    <Typography sx={{ fontSize: '0.78rem', color: D.muted }}>{a.text}</Typography>
                    <Box onClick={() => navigate(a.link)} sx={{ color: D.goldDark, fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer' }}>{a.linkLabel} →</Box>
                  </Box>
                </Box>
              );
            })}
          </Box>
          <Box sx={{ bgcolor: '#FCF5E4', borderTop: `1px solid ${D.line}`, p: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}><NotificationsNoneIcon sx={{ fontSize: 18 }} /><Typography sx={{ fontWeight: 700, fontSize: '0.88rem' }}>Alert Preferences</Typography></Box>
            <Typography sx={{ fontSize: '0.75rem', color: D.muted, mb: 1 }}>Choose how you&apos;d like to receive alerts:</Typography>
            <Box sx={{ display: 'flex', columnGap: 2, rowGap: 1, flexWrap: 'wrap' }}>
              <Box>
                <Typography sx={{ fontSize: '0.7rem', fontWeight: 700 }}>Event Types</Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap' }}>
                  {[['newListings', 'New Listings'], ['priceDrops', 'Price Drops'], ['messages', 'Messages']].map(alertBox)}
                </Box>
              </Box>
              <Box sx={{ borderLeft: `1px solid ${D.line}`, pl: 2 }}>
                <Typography sx={{ fontSize: '0.7rem', fontWeight: 700 }}>Delivery Channels</Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap' }}>
                  {[['email', 'Email'], ['sms', 'SMS']].map(alertBox)}
                </Box>
              </Box>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1, fontSize: '0.7rem', color: D.muted, flexWrap: 'wrap', gap: 1 }}>
              <span>Ticking SMS agrees to text alerts. Message and data rates may apply; reply STOP to opt out.</span>
              <Box onClick={() => navigate('/user/buy-box')} sx={{ color: D.goldDark, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 0.5 }}>Manage Notification Settings <SettingsOutlinedIcon sx={{ fontSize: 14 }} /></Box>
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

/* ---------------------------------------------------------------- SELLER */
export const SellerDash = () => {
  const { user } = useApp();
  const navigate = useNavigate();
  const narrow = useMediaQuery('(max-width:1100px)');
  const { data, isLoading, refetch } = useQuery({ queryKey: ['dash-seller'], queryFn: () => ApiService.getSellerDashboard(), staleTime: 15000 });
  const [sending, setSending] = useState(null);
  if (isLoading) return <Spinner />;
  const d = data?.data || {};

  if (!d.hasListings) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
        <Box>
          <Typography sx={{ fontSize: '1.45rem', fontWeight: 700 }}>Welcome to DealsOffMarket, {first(user?.name)} 👋</Typography>
          <Typography sx={{ color: D.muted, fontSize: '0.9rem' }}>List your off-market properties and reach active buyers in your network.</Typography>
        </Box>
        <Banner icon={HomeWorkOutlinedIcon} title="Post Your First Off-Market Property to Reach Active Buyers" text="Get matched with buyers whose saved criteria fit your property." steps={['Enter property details & specs', 'Set your price & terms', 'Find buyers matching your property criteria']}>
          <Button endIcon={<ArrowForwardIcon sx={{ fontSize: 16 }} />} onClick={() => navigate('/user/post-property')} sx={goldBtnSx}>Post a Deal Now</Button>
          <Typography sx={{ fontSize: '0.7rem', color: D.muted, mt: 0.5 }}>Takes less than 5 minutes • Reaches interested buyers</Typography>
        </Banner>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4,1fr)' }, gap: 2 }}>
          <Stat label="Active Listings" value={0} sub="Post a deal to start listing" icon={HomeWorkOutlinedIcon} color={D.blueInk} bg={D.blue} />
          <Stat label="Total Property Views" value={0} sub="0 total buyer visits" icon={VisibilityOutlinedIcon} color={D.greenInk} bg={D.green} />
          <Stat label="Offers Received" value={0} sub="Pending buyer offers" icon={LocalOfferOutlinedIcon} color={D.purpleInk} bg={D.purple} />
          <Stat label="Live Inquiries" value={0} sub="Buyer conversations" icon={ChatBubbleOutlineIcon} color={D.amberInk} bg={D.amber} />
        </Box>
        <Box sx={{ display: 'grid', gridTemplateColumns: narrow ? 'minmax(0,1fr)' : 'minmax(0,1fr) 300px', gap: 2.5, alignItems: 'stretch' }}>
          <Box sx={{ ...cardSx, p: 2.5 }}>
            <Title right={<Button size="small" onClick={() => navigate('/user/post-property')} sx={goldBtnSx}>+ Post New Deal</Button>}>My Properties</Title>
            <Typography sx={{ color: D.muted, fontSize: '0.8rem' }}>Active Listings & Performance</Typography>
            <Box sx={{ textAlign: 'center', py: 5 }}>
              <HomeWorkOutlinedIcon sx={{ fontSize: 64, color: D.gold, opacity: 0.8 }} />
              <Typography sx={{ fontWeight: 700, mt: 1 }}>You haven&apos;t posted any properties yet</Typography>
              <Typography sx={{ color: D.muted, fontSize: '0.8rem', mb: 2 }}>Once you post an off-market deal, its views, saves, inquiries, and offers will be tracked here.</Typography>
              <Box sx={{ display: 'flex', gap: 1.5, justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap' }}>
                <Button onClick={() => navigate('/user/post-property')} sx={goldBtnSx}>Post Your First Listing</Button>
                <Box onClick={() => navigate('/our-services')} sx={{ color: D.goldDark, fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer' }}>See listing guide & requirements</Box>
              </Box>
            </Box>
          </Box>
          <Box sx={{ ...cardSx, p: 2.5 }}>
            <Title>Seller Guidelines & Tips</Title>
            <Typography sx={{ color: D.muted, fontSize: '0.8rem', mb: 1.5 }}>Best practices for off-market success</Typography>
            {[['Flexible listing options:', 'List off-market deals or properties ready for direct outreach'], ['Accurate pricing:', 'Clear pricing helps attract serious buyers'], ['Direct inquiry flow:', 'Review offers and message interested buyers in one place']].map(([h, t]) => (
              <Box key={h} sx={{ display: 'flex', gap: 1, mb: 1.25 }}><Box sx={{ color: D.greenInk, fontWeight: 800 }}>✓</Box><Typography sx={{ fontSize: '0.8rem' }}><b>{h}</b> {t}</Typography></Box>
            ))}
            <Box sx={{ pt: 1.5, borderTop: `1px solid ${D.line}` }}><Link2 onClick={() => navigate('/our-services')}>Read Seller Guide</Link2></Box>
          </Box>
        </Box>
      </Box>
    );
  }

  const sm = d.summary || {};
  const send = async (m) => {
    if (!window.confirm(`Send this property to Buyer ${m.buyer} through the platform? Their contact details stay private.`)) return;
    try {
      setSending(`${m.propertyId}:${m.matchId}`);
      const res = await ApiService.sendToMatchedBuyers(m.propertyId, m.matchId);
      const body = res?.data?.data !== undefined ? res.data : res;
      if (body?.data?.matched === 0) toast.error(body.message); else toast.success(`Property sent to Buyer ${m.buyer}`);
      refetch();
    }
    catch (e) { toast.error(e?.message || 'Could not send property'); if (e?.upgrade) navigate('/user/subscription'); } finally { setSending(null); }
  };
  const tone = { offer: [D.amber, D.amberInk], message: [D.purple, D.purpleInk], task: [D.bg, D.muted] };
  const pct = sm.viewsChange != null ? `${sm.viewsChange >= 0 ? '+' : ''}${sm.viewsChange}%` : null;
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
      <Box>
        <Typography sx={{ fontSize: '1.45rem', fontWeight: 700 }}>Welcome back, {first(user?.name)}! Here&apos;s what&apos;s new</Typography>
        <Typography sx={{ color: D.muted, fontSize: '0.9rem' }}>Your listing activity and next steps{d.previousVisitAt ? ` • Updated since your last visit ${timeLabel(d.previousVisitAt)}` : ''}</Typography>
      </Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0,1fr)', md: 'repeat(3,minmax(0,1fr))' }, gap: 2 }}>
        <Card3 icon={NotificationsNoneIcon} title={`${sm.newInquiries || 0} New Inquiries`} big={sm.newInquiries || 0} sub="Unread buyer messages waiting" bg={D.blue} bd="#C9DBF3" color={D.blueInk} />
        <Card3 icon={DescriptionOutlinedIcon} title={`${sm.offersAwaiting || 0} Offers Awaiting Reply`} big={sm.offersAwaiting || 0} sub="Requires your response" bg={D.purple} bd="#D8CFF1" color={D.purpleInk} />
        <Card3 icon={VisibilityOutlinedIcon} title={`Listing Views${pct ? ` ${pct}` : ''}`} big={pct || sm.views7 || 0} sub={`${sm.views7 || 0} views (${sm.unique7 || 0} unique visitors) this week`} bg={D.green} bd="#BFE0CF" color={D.greenInk} />
      </Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: narrow ? 'minmax(0,1fr)' : 'minmax(0,1.35fr) minmax(0,1fr)', gap: 2.5, alignItems: 'stretch' }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, '& > :last-child': { flex: 1 } }}>
          <Box sx={{ ...cardSx, p: 2.5 }}>
            <Title>Needs Your Attention</Title>
            <Typography sx={{ color: D.muted, fontSize: '0.8rem', mb: 1 }}>Inquiries, offers, and listing tasks requiring response</Typography>
            {(d.attention || []).length === 0 && <Typography sx={{ color: D.muted, fontSize: '0.85rem', py: 1 }}>You&apos;re all caught up.</Typography>}
            {(d.attention || []).map((a, i) => (
              <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 1, flexWrap: { xs: 'wrap', sm: 'nowrap' }, '& .MuiButton-root': { flexShrink: 0, whiteSpace: 'nowrap' } }}>
                <Box sx={{ width: 138, flexShrink: 0 }}><Pill bg={tone[a.kind][0]} fg={tone[a.kind][1]}>{a.label}</Pill></Box>
                <Box sx={{ flex: 1, minWidth: { xs: 160, sm: 0 } }}>
                  <Typography noWrap title={a.title} sx={{ fontWeight: 700, fontSize: '0.85rem' }}>{a.title}</Typography>
                  <Typography noWrap title={a.sub} sx={{ fontSize: '0.75rem', color: D.muted }}>{a.sub}{a.kind === 'offer' ? ` • Received ${timeAgo(a.at)}` : ''}</Typography>
                </Box>
                <Button size="small" onClick={() => navigate(a.link)} sx={a.kind === 'offer' ? goldBtnSx : outlineBtnSx}>{a.action}</Button>
              </Box>
            ))}
          </Box>
          <Box sx={{ ...cardSx, p: 2.5, display: 'flex', flexDirection: 'column' }}>
            <Title right={<Button size="small" onClick={() => navigate('/user/post-property')} sx={outlineBtnSx}>+ Post New Deal</Button>}>My Listings & Performance</Title>
            {(d.listings || []).slice(0, 5).map((l) => (
              <Box key={l._id} sx={{ display: 'flex', gap: 1.5, py: 1.25, borderTop: `1px solid ${D.line}`, alignItems: 'center', flexWrap: 'wrap', mt: 1 }}>
                <Box sx={{ position: 'relative', width: 76, height: 56, borderRadius: '6px', overflow: 'hidden', bgcolor: '#EFE9DC', flexShrink: 0, display: 'grid', placeItems: 'center' }}><HomeWorkOutlinedIcon sx={{ color: D.muted, opacity: 0.45 }} />{l.image && <Box component="img" src={l.image} onError={(e) => { e.currentTarget.style.display = 'none'; }} alt="" sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />}</Box>
                <Box sx={{ flex: 1, minWidth: 200 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                    <Typography sx={{ fontWeight: 700, fontSize: '0.88rem' }}>{addr(l)}</Typography>
                    <Box component="span" sx={{ fontSize: '0.68rem', fontWeight: 600, px: 0.9, py: 0.15, borderRadius: '6px', bgcolor: l.status === 'Active' ? D.green : '#F1EEE7', color: l.status === 'Active' ? D.greenInk : D.muted }}>{l.status}</Box>
                  </Box>
                  <Typography sx={{ fontSize: '0.74rem', color: D.muted }}>{money(l.price)} • {specs(l)}</Typography>
                  <Typography sx={{ fontSize: '0.72rem', color: D.muted }}>{l.views14} Views (14d) • {l.uniqueVisitors} Unique Visitors • {l.saves} {l.saves === 1 ? 'Save' : 'Saves'} • {l.inquiries} {l.inquiries === 1 ? 'Inquiry' : 'Inquiries'} • {l.offers} {l.offers === 1 ? 'Offer' : 'Offers'}</Typography>
                </Box>
                <Box sx={{ display: 'flex', gap: 1, flexShrink: 0, ml: 'auto', '& .MuiButton-root': { height: 34, px: 1.5, whiteSpace: 'nowrap' } }}>
                  <Button size="small" startIcon={<StarBorderIcon sx={{ fontSize: 14 }} />} onClick={() => navigate('/user/subscription')} sx={outlineBtnSx}>Promote Listing</Button>
                  <Button size="small" onClick={() => navigate(`/user/post-property?edit=${l._id}`)} sx={goldBtnSx}>Manage Listing</Button>
                </Box>
              </Box>
            ))}
            <Box sx={{ flex: 1 }} />
            {(d.listings || []).some((l) => l.incomplete) && (
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mt: 1, px: 1.5, py: 1, bgcolor: '#FCF5E4', border: `1px solid #EBD9A8`, borderRadius: '8px', fontSize: '0.78rem' }}>
                <Box>Tip: Add more interior photos to increase buyer engagement.</Box>
                <Box role="button" onClick={() => navigate(`/user/post-property?edit=${d.listings.find((l) => l.incomplete)._id}`)} sx={{ color: D.goldDark, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }}>Add Photos →</Box>
              </Box>
            )}
          </Box>
        </Box>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, '& > :last-child': { flex: 1 } }}>
          <Box sx={{ ...cardSx, p: 2.5 }}>
            <Title>Matching Buyers</Title>
            <Typography sx={{ color: D.muted, fontSize: '0.8rem', mb: 1 }}>Buyers with criteria fitting your properties{d.matchingTotal ? ` (${d.matchingTotal} matches)` : ''}</Typography>
            {(d.matchingBuyers || []).length === 0 && <Typography sx={{ color: D.muted, fontSize: '0.85rem', py: 1 }}>No saved Buy Boxes match your active properties yet.</Typography>}
            {(d.matchingBuyers || []).map((m, i) => (
              <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 1, py: 1.1, borderTop: i ? `1px solid ${D.line}` : 'none' }}>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Box sx={{ display: 'flex', gap: 0.75, alignItems: 'center', minWidth: 0, '& > span': { flexShrink: 0, fontSize: '0.64rem', px: 0.75 } }}>
                    <Typography noWrap title={m.propertyTitle} sx={{ fontWeight: 700, fontSize: '0.76rem', minWidth: 0 }}>Buyer {m.buyer} • Matches {m.propertyTitle}</Typography>
                    <Pill>{[m.area, m.type].filter(Boolean).join(' ')}</Pill>
                  </Box>
                  <Typography sx={{ fontSize: '0.72rem', color: D.muted }}>{m.budget ? `Budget up to ${short(m.budget)}` : 'Budget not specified'}</Typography>
                </Box>
                <Button size="small" disabled={m.sent || sending === `${m.propertyId}:${m.matchId}`} onClick={() => send(m)} sx={{ ...goldBtnSx, flexShrink: 0, whiteSpace: 'nowrap', fontSize: '0.72rem', minWidth: 0, px: 1.25 }}>{m.sent ? 'Sent' : sending === `${m.propertyId}:${m.matchId}` ? 'Sending…' : 'Send Property'}</Button>
              </Box>
            ))}
          </Box>
          <Box sx={{ ...cardSx, p: 2.5 }}>
            <Title right={<Typography sx={{ fontSize: '0.75rem', color: D.muted }}>Live updates • <Box component="span" onClick={() => navigate('/user/buyer-activity')} sx={{ color: D.goldDark, fontWeight: 600, cursor: 'pointer' }}>See All New Activity →</Box></Typography>}>Recent Activity</Title>
            {(d.activity || []).map((a, i) => (
              <Box key={i} onClick={() => navigate(a.link)} sx={{ display: 'flex', gap: 1.25, py: 1.1, cursor: 'pointer' }}>
                <Box sx={{ width: 30, height: 30, borderRadius: '8px', bgcolor: D.goldSoft, color: D.goldDark, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                  {a.type === 'save' ? <FavoriteBorderIcon sx={{ fontSize: 16 }} /> : a.type === 'offer' ? <LocalOfferOutlinedIcon sx={{ fontSize: 16 }} /> : <PeopleAltOutlinedIcon sx={{ fontSize: 16 }} />}
                </Box>
                <Box sx={{ flex: 1, minWidth: 0 }}><Typography noWrap sx={{ fontWeight: 700, fontSize: '0.82rem' }}>{a.title}</Typography><Typography noWrap sx={{ fontSize: '0.74rem', color: D.muted }}>{a.text}</Typography></Box>
                <Typography sx={{ fontSize: '0.7rem', color: D.muted, whiteSpace: 'nowrap' }}>{timeAgo(a.at)}</Typography>
              </Box>
            ))}
          </Box>
        </Box>
      </Box>
    </Box>
  );
};
