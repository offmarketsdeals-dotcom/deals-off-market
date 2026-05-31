import React, { useState, useEffect, useMemo } from 'react';
import {
  Box, Typography, Avatar, Chip, Button, CircularProgress, TextField,
} from '@mui/material';
import {
  MapPin, Home, Eye, Heart, Clock, Flame, Send, StickyNote, MessageSquare, Calendar, Activity,
} from 'lucide-react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import apiService from '../../api/api_service';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';

const GOLD = '#C49A00';
const GOLD_DARK = '#a17d00';

const TAG_TONE = {
  'Hot Buyer':         { bg: '#FEE4E2', color: '#B42318', icon: <Flame size={12} /> },
  'Made Offer':        { bg: '#D6F5E6', color: '#067647', icon: <Activity size={12} /> },
  'Requested Showing': { bg: '#FFEAD6', color: '#B54708', icon: <Calendar size={12} /> },
  'Viewed Property':   { bg: '#E7EEFE', color: '#2563EB', icon: <Eye size={12} /> },
  'Asked Question':    { bg: '#E0EAFF', color: '#3538CD', icon: <MessageSquare size={12} /> },
};
const tagTone = (t) => TAG_TONE[t] || { bg: '#F2F4F7', color: '#475467', icon: null };

const AVATAR_TONES = ['#6366F1', '#10B981', '#F59E0B', '#EC4899', '#06B6D4', '#8B5CF6', '#EF4444', '#14B8A6'];
const toneFor = (str) => {
  let h = 0;
  for (let i = 0; i < (str || '').length; i++) h = (h * 31 + str.charCodeAt(i)) % AVATAR_TONES.length;
  return AVATAR_TONES[h];
};
const initials = (name) =>
  (name || 'A').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('') || 'A';

const formatDate = (ts) =>
  ts ? new Date(ts).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : '—';

const timeAgo = (ts) => {
  if (!ts) return '';
  const diffMin = Math.floor((Date.now() - new Date(ts)) / 60000);
  if (diffMin < 1) return 'just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const h = Math.floor(diffMin / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d ago`;
  return new Date(ts).toLocaleDateString();
};

const formatDuration = (sec) => {
  if (!sec || sec < 1) return '—';
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
};

const SectionLabel = ({ children }) => (
  <Typography sx={{ fontSize: 10.5, fontWeight: 800, color: '#98A2B3', letterSpacing: '0.06em', mb: 1 }}>
    {children}
  </Typography>
);

const BuyerDetailCard = ({ chatId }) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [marking, setMarking] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const [noteText, setNoteText] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['buyer-detail', chatId],
    queryFn: () => apiService.getBuyerDetail(chatId),
    enabled: !!chatId,
  });
  const detail = data?.data;

  useEffect(() => {
    setNoteText(localStorage.getItem(`buyer-note-${chatId}`) || '');
    setNoteOpen(false);
  }, [chatId]);

  // Buyer (new shape) with graceful fallback to the old `user` shape.
  const buyer = detail?.buyer || detail?.user || null;
  const isHot = detail?.isHot;
  const buybox = detail?.buybox;
  const totalEvents = detail?.totalEvents ?? detail?.activity?.totalEvents ?? 0;
  const viewedProperties = detail?.viewedProperties || detail?.activity?.viewedProperties || [];
  const watchlist = detail?.watchlist || [];
  const property = detail?.property;

  const tags = useMemo(() => {
    const t = new Set(detail?.tags || []);
    if (isHot) t.add('Hot Buyer');
    return Array.from(t);
  }, [detail, isHot]);

  // Buyer interest summary (real, derived).
  const interestLines = useMemo(() => {
    if (!detail) return [];
    const lines = [];
    if (buybox) {
      const typ = buybox.propertyTypes?.length ? buybox.propertyTypes.join('/') : 'properties';
      const price = buybox.maxPrice ? `under $${Number(buybox.maxPrice).toLocaleString()}` : '';
      const city = buybox.cities?.length ? `in ${buybox.cities.join(', ')}` : '';
      const parts = [`Interested in ${typ}`, price, city].filter(Boolean).join(' ');
      if (parts.trim() !== 'Interested in properties') lines.push(parts);
    }
    if (viewedProperties.length) lines.push(`Viewed ${viewedProperties.length} ${viewedProperties.length === 1 ? 'property' : 'properties'} from you`);
    if (watchlist.length) lines.push(`Saved ${watchlist.length} ${watchlist.length === 1 ? 'property' : 'properties'}`);
    if (detail.eventSummary?.offer_button_click) lines.push('Submitted an offer');
    if (detail.eventSummary?.showing_request) lines.push('Requested a showing');
    return lines;
  }, [detail, buybox, viewedProperties, watchlist]);

  const handleMarkHot = async () => {
    setMarking(true);
    try {
      await apiService.toggleChatHot(chatId);
      queryClient.invalidateQueries(['buyer-detail', chatId]);
      queryClient.invalidateQueries(['chats']);
      toast.success(isHot ? 'Removed hot tag' : 'Marked as hot buyer! 🔥');
    } catch {
      toast.error('Failed to update');
    } finally {
      setMarking(false);
    }
  };

  // Keep communication ON-PLATFORM: these dispatch to ChatWindow's input
  // (no email/phone, no external contact).
  const handleSendDeal = () =>
    window.dispatchEvent(new CustomEvent('inbox:prefill', {
      detail: { text: "Hi! I have a deal that might match what you're looking for — ", focus: true },
    }));
  const handleReply = () =>
    window.dispatchEvent(new CustomEvent('inbox:prefill', { detail: { focus: true } }));

  const handleSaveNote = () => {
    localStorage.setItem(`buyer-note-${chatId}`, noteText);
    toast.success('Note saved');
    setNoteOpen(false);
  };

  if (isLoading) {
    return (
      <Box sx={{ width: 340, flexShrink: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', bgcolor: '#fff' }}>
        <CircularProgress size={28} sx={{ color: GOLD }} />
      </Box>
    );
  }
  if (!detail || !buyer) return null;

  return (
    <Box sx={{ width: 340, flexShrink: 0, bgcolor: '#FBFBFC', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ p: 2.25 }}>
        {/* Profile */}
        <Box sx={{ textAlign: 'center', mb: 2 }}>
          <Avatar src={buyer.imgUrl} sx={{ width: 68, height: 68, mx: 'auto', mb: 1, bgcolor: toneFor(buyer.name), fontWeight: 700, fontSize: 24 }}>
            {initials(buyer.name)}
          </Avatar>
          <Typography sx={{ fontWeight: 800, fontSize: 17, color: '#0F172A' }}>{buyer.name}</Typography>
          <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center', flexWrap: 'wrap', mt: 1 }}>
            {tags.length === 0 ? (
              <Chip label="New Buyer" size="small" sx={{ height: 22, fontSize: 11, fontWeight: 700, bgcolor: '#F2F4F7', color: '#475467' }} />
            ) : tags.map((t) => {
              const tt = tagTone(t);
              return <Chip key={t} icon={tt.icon || undefined} label={t} size="small" sx={{ height: 22, fontSize: 10.5, fontWeight: 700, bgcolor: tt.bg, color: tt.color, '& .MuiChip-icon': { color: tt.color } }} />;
            })}
          </Box>
        </Box>

        {/* Quick stats */}
        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1, mb: 2 }}>
          <Box sx={{ bgcolor: '#fff', border: '1px solid #ECEEF2', borderRadius: 2, p: 1.25, textAlign: 'center' }}>
            <Typography sx={{ fontWeight: 800, fontSize: 18, color: '#0F172A' }}>{totalEvents}</Typography>
            <Typography sx={{ fontSize: 10.5, color: '#667085' }}>Total Activity</Typography>
          </Box>
          <Box sx={{ bgcolor: '#fff', border: '1px solid #ECEEF2', borderRadius: 2, p: 1.25, textAlign: 'center' }}>
            <Typography sx={{ fontWeight: 800, fontSize: 13, color: '#0F172A', mt: 0.4 }}>{formatDate(buyer.joinedAt || buyer.createdAt)}</Typography>
            <Typography sx={{ fontSize: 10.5, color: '#667085' }}>Joined</Typography>
          </Box>
        </Box>

        {/* Interest summary */}
        {interestLines.length > 0 && (
          <Box sx={{ bgcolor: '#FFFBEC', border: '1px solid #F5E6B8', borderRadius: 2, p: 1.5, mb: 2 }}>
            <Typography sx={{ fontWeight: 800, fontSize: 10.5, letterSpacing: '0.06em', color: GOLD_DARK, mb: 0.75 }}>BUYER INTEREST</Typography>
            {interestLines.map((l, i) => (
              <Box key={i} sx={{ display: 'flex', gap: 0.75, mb: 0.4 }}>
                <Box sx={{ width: 5, height: 5, borderRadius: '50%', bgcolor: GOLD, mt: 0.7, flexShrink: 0 }} />
                <Typography sx={{ fontSize: 12, color: '#475467', lineHeight: 1.4 }}>{l}</Typography>
              </Box>
            ))}
          </Box>
        )}

        {/* Action buttons */}
        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1, mb: 2 }}>
          <Button onClick={handleSendDeal} startIcon={<Send size={15} />}
            sx={{ textTransform: 'none', fontWeight: 700, fontSize: 12.5, color: '#fff', bgcolor: GOLD, borderRadius: 2, py: 0.9, '&:hover': { bgcolor: GOLD_DARK } }}>
            Send Deal
          </Button>
          <Button onClick={handleMarkHot} disabled={marking} startIcon={<Flame size={15} />}
            sx={{ textTransform: 'none', fontWeight: 700, fontSize: 12.5, borderRadius: 2, py: 0.9,
              color: isHot ? '#fff' : '#B42318', bgcolor: isHot ? '#EF4444' : '#FEE4E2',
              '&:hover': { bgcolor: isHot ? '#DC2626' : '#FECDCA' } }}>
            {isHot ? 'Hot ✓' : 'Mark Hot'}
          </Button>
          <Button onClick={() => setNoteOpen((v) => !v)} startIcon={<StickyNote size={15} />}
            sx={{ textTransform: 'none', fontWeight: 700, fontSize: 12.5, color: '#344054', bgcolor: '#F2F4F7', borderRadius: 2, py: 0.9, '&:hover': { bgcolor: '#E4E7EC' } }}>
            Add Note
          </Button>
          <Button onClick={handleReply} startIcon={<MessageSquare size={15} />}
            sx={{ textTransform: 'none', fontWeight: 700, fontSize: 12.5, color: '#344054', bgcolor: '#F2F4F7', borderRadius: 2, py: 0.9, '&:hover': { bgcolor: '#E4E7EC' } }}>
            Reply
          </Button>
        </Box>

        {/* Note editor / saved note */}
        {noteOpen && (
          <Box sx={{ mb: 2 }}>
            <TextField fullWidth multiline minRows={2} size="small" placeholder="Private note about this buyer..."
              value={noteText} onChange={(e) => setNoteText(e.target.value)}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2, bgcolor: '#fff', fontSize: 13 } }} />
            <Button onClick={handleSaveNote} size="small" sx={{ mt: 1, textTransform: 'none', fontWeight: 700, color: '#fff', bgcolor: GOLD, borderRadius: 2, '&:hover': { bgcolor: GOLD_DARK } }}>
              Save Note
            </Button>
          </Box>
        )}
        {!noteOpen && noteText && (
          <Box sx={{ bgcolor: '#fff', border: '1px dashed #D0D5DD', borderRadius: 2, p: 1.25, mb: 2 }}>
            <Typography sx={{ fontSize: 10, fontWeight: 700, color: '#98A2B3', mb: 0.4 }}>YOUR NOTE</Typography>
            <Typography sx={{ fontSize: 12.5, color: '#475467', whiteSpace: 'pre-wrap' }}>{noteText}</Typography>
          </Box>
        )}

        {/* Buy Box */}
        {buybox && (buybox.cities?.length || buybox.maxPrice || buybox.propertyTypes?.length) ? (
          <Box sx={{ mb: 2 }}>
            <SectionLabel>BUY BOX</SectionLabel>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.6 }}>
              {buybox.cities?.length > 0 && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                  <MapPin size={13} color={GOLD} />
                  <Typography sx={{ fontSize: 12, color: '#475467' }}>{buybox.cities.join(', ')}</Typography>
                </Box>
              )}
              {(buybox.minPrice || buybox.maxPrice) && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                  <Box sx={{ color: GOLD, fontWeight: 800, fontSize: 13, width: 13, textAlign: 'center' }}>$</Box>
                  <Typography sx={{ fontSize: 12, color: '#475467' }}>
                    {buybox.minPrice ? `$${buybox.minPrice.toLocaleString()}` : '0'} – {buybox.maxPrice ? `$${buybox.maxPrice.toLocaleString()}` : 'Any'}
                  </Typography>
                </Box>
              )}
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.6, mt: 0.3 }}>
                {buybox.propertyTypes?.map((t) => <Chip key={t} label={t} size="small" sx={{ height: 21, fontSize: 10.5, bgcolor: '#FFFBEC', color: GOLD_DARK, fontWeight: 600 }} />)}
                {buybox.beds && <Chip label={`${buybox.beds}+ beds`} size="small" sx={{ height: 21, fontSize: 10.5, bgcolor: '#FFFBEC', color: GOLD_DARK, fontWeight: 600 }} />}
                {buybox.bath && <Chip label={`${buybox.bath}+ bath`} size="small" sx={{ height: 21, fontSize: 10.5, bgcolor: '#FFFBEC', color: GOLD_DARK, fontWeight: 600 }} />}
              </Box>
            </Box>
          </Box>
        ) : null}

        {/* Properties viewed */}
        <SectionLabel>PROPERTIES VIEWED ({viewedProperties.length})</SectionLabel>
        {viewedProperties.length === 0 ? (
          <Typography sx={{ fontSize: 12, color: '#98A2B3', mb: 2 }}>No properties viewed yet.</Typography>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mb: 2 }}>
            {viewedProperties.map((p) => (
              <Box key={p._id} onClick={() => navigate(`/property/${p._id}`)}
                sx={{ display: 'flex', gap: 1, p: 1, bgcolor: '#fff', border: '1px solid #ECEEF2', borderRadius: 2, cursor: 'pointer', '&:hover': { borderColor: GOLD } }}>
                {p.image ? (
                  <Box component="img" src={p.image} alt="" sx={{ width: 52, height: 52, borderRadius: 1.5, objectFit: 'cover', flexShrink: 0 }} />
                ) : (
                  <Box sx={{ width: 52, height: 52, borderRadius: 1.5, bgcolor: '#F2F4F7', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Home size={20} color="#CCC" /></Box>
                )}
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: '#101828', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {p.title || p.address?.streetAddress || 'Property'}
                  </Typography>
                  {p.price != null && <Typography sx={{ fontSize: 12, color: GOLD, fontWeight: 700 }}>${Number(p.price).toLocaleString()}</Typography>}
                  <Box sx={{ display: 'flex', gap: 1.25, mt: 0.3, flexWrap: 'wrap', alignItems: 'center' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.3 }}><Eye size={12} color="#2563EB" /><Typography sx={{ fontSize: 10.5, color: '#667085' }}>{p.views}</Typography></Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.3 }}><Clock size={12} color="#98A2B3" /><Typography sx={{ fontSize: 10.5, color: '#667085' }}>{formatDuration(p.totalDuration)}</Typography></Box>
                    <Typography sx={{ fontSize: 10.5, color: '#98A2B3' }}>· {timeAgo(p.lastViewed)}</Typography>
                  </Box>
                </Box>
              </Box>
            ))}
          </Box>
        )}

        {/* Saved / watchlisted */}
        {watchlist.length > 0 && (
          <>
            <SectionLabel>SAVED PROPERTIES ({watchlist.length})</SectionLabel>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {watchlist.map((p) => (
                <Box key={p._id} onClick={() => p._id && navigate(`/property/${p._id}`)}
                  sx={{ display: 'flex', alignItems: 'center', gap: 1, p: 1, bgcolor: '#fff', border: '1px solid #ECEEF2', borderRadius: 2, cursor: 'pointer', '&:hover': { borderColor: GOLD } }}>
                  {p.image ? (
                    <Box component="img" src={p.image} alt="" sx={{ width: 40, height: 40, borderRadius: 1.5, objectFit: 'cover', flexShrink: 0 }} />
                  ) : (
                    <Box sx={{ width: 40, height: 40, borderRadius: 1.5, bgcolor: '#F2F4F7', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Home size={18} color="#CCC" /></Box>
                  )}
                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: '#101828', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {p.title || p.address?.streetAddress || 'Property'}
                    </Typography>
                    {p.price != null && <Typography sx={{ fontSize: 11.5, color: GOLD, fontWeight: 700 }}>${Number(p.price).toLocaleString()}</Typography>}
                  </Box>
                  <Heart size={16} color="#EC4899" fill="#EC4899" style={{ flexShrink: 0 }} />
                </Box>
              ))}
            </Box>
          </>
        )}
      </Box>
    </Box>
  );
};

export default BuyerDetailCard;
