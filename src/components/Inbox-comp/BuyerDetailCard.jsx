import React, { useState, useEffect, useMemo } from 'react';
import {
  Box, Typography, Avatar, Chip, Button, CircularProgress, TextField,
} from '@mui/material';
import {
  MapPin, Home, Eye, Heart, Clock, Flame, Send, StickyNote, MessageSquare,
  Calendar, Activity, Bookmark, HelpCircle,
} from 'lucide-react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import apiService from '../../api/api_service';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'react-hot-toast';

const GOLD = '#B68A37';
const GOLD_DARK = '#a17d00';

const TAG_TONE = {
  'Hot Buyer':         { bg: '#FEF0C7', color: '#B45309', icon: <Flame size={12} /> },
  'Made Offer':        { bg: '#D6F5E6', color: '#067647', icon: <Activity size={12} /> },
  'Requested Showing': { bg: '#FFEAD6', color: '#B54708', icon: <Calendar size={12} /> },
  'Viewed Property':   { bg: '#EDE9FE', color: '#7C3AED', icon: <Eye size={12} /> },
  'Asked Question':    { bg: '#E0EAFF', color: '#3538CD', icon: <MessageSquare size={12} /> },
};
const tagTone = (t) => TAG_TONE[t] || { bg: '#F2F4F7', color: '#475467', icon: null };

// Uniform dark avatar with gold initials — brand-consistent, no rainbow.
const AVATAR_BG = '#F6E9D2';
const AVATAR_GOLD = '#A67C2E';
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

// Buy-box locations / property addresses can be strings OR objects
// ({ address: { city, state } } etc.) — normalise to a clean label so we never
// render "[object Object]".
const cityLabel = (c) => {
  if (!c) return '';
  if (typeof c === 'string') return c;
  const a = c.address || c;
  if (a.city && a.state) return `${a.city}, ${a.state}`;
  return a.city || a.state || a.country || a.formatted_address || a.description || a.name || '';
};
const addressLabel = (addr) => {
  if (!addr) return '';
  if (typeof addr === 'string') return addr;
  const parts = [addr.streetAddress, addr.city, addr.state].filter(Boolean);
  return parts.join(', ');
};

const SectionHead = ({ children, action }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
    <Typography sx={{ fontSize: 10.5, fontWeight: 800, color: '#98A2B3', letterSpacing: '0.06em' }}>
      {children}
    </Typography>
    {action}
  </Box>
);

const previewText = (lastMessage, property) => {
  if (!lastMessage || lastMessage === 'Started a Conversation') {
    return property?.price ? `New inquiry · $${Number(property.price).toLocaleString()}` : 'New conversation';
  }
  return lastMessage.length > 40 ? lastMessage.slice(0, 40) + '…' : lastMessage;
};

const BuyerDetailCard = ({ chatId }) => {
  const navigate = useNavigate();
  const [, setSearchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const [marking, setMarking] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [showAllViewed, setShowAllViewed] = useState(false);
  const [showAllSaved, setShowAllSaved] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['buyer-detail', chatId],
    queryFn: () => apiService.getBuyerDetail(chatId),
    enabled: !!chatId,
  });
  const detail = data?.data;

  useEffect(() => {
    setNoteText(localStorage.getItem(`buyer-note-${chatId}`) || '');
    setNoteOpen(false);
    setShowAllViewed(false);
    setShowAllSaved(false);
  }, [chatId]);

  // Buyer (new shape) with graceful fallback to the old `user` shape.
  const buyer = detail?.buyer || detail?.user || null;
  const isHot = detail?.isHot;
  const buybox = detail?.buybox;
  // Normalised city labels (handles string OR location-object shapes).
  const cityNames = (buybox?.cities || buybox?.locations || []).map(cityLabel).filter(Boolean);
  const totalEvents = detail?.totalEvents ?? detail?.activity?.totalEvents ?? 0;
  const viewedProperties = detail?.viewedProperties || detail?.activity?.viewedProperties || [];
  const watchlist = detail?.watchlist || [];

  // Questions asked — derived from the event summary when the backend provides it.
  const questionsAsked = detail?.eventSummary?.question
    ?? detail?.eventSummary?.ask_question
    ?? detail?.questionsAsked
    ?? 0;

  const tags = useMemo(() => {
    const t = new Set(detail?.tags || []);
    if (isHot) t.add('Hot Buyer');
    return Array.from(t);
  }, [detail, isHot]);

  // Previous conversations with THIS seller — derived from the seller's already
  // loaded chat list (['chats'] cache). We match the same buyer (by id, name
  // fallback) and exclude the current chat. No backend change needed, and it
  // keeps everything on-platform (no email/phone).
  const previousConversations = useMemo(() => {
    if (!buyer) return [];
    const cache = queryClient.getQueryData(['chats']);
    const allChats = cache?.pages?.flatMap((p) => p.data) || [];
    const matches = (c) => {
      if (buyer._id && c.user?._id) return String(c.user._id) === String(buyer._id);
      return c.user?.name && buyer.name && c.user.name === buyer.name;
    };
    return allChats.filter((c) => c._id !== chatId && matches(c)).slice(0, 5);
  }, [queryClient, buyer, chatId, detail]);

  // Buyer interest summary (real, derived).
  const interestLines = useMemo(() => {
    if (!detail) return [];
    const lines = [];
    if (buybox) {
      const typ = buybox.propertyTypes?.length ? buybox.propertyTypes.join('/') : 'properties';
      const price = buybox.maxPrice ? `under $${Number(buybox.maxPrice).toLocaleString()}` : '';
      const city = cityNames.length ? `in ${cityNames.join(', ')}` : '';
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
      <Box sx={{ width: { xs: 344, xl: 392 }, flexShrink: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', bgcolor: '#fff', borderLeft: '1px solid #ECEEF2' }}>
        <CircularProgress size={28} sx={{ color: GOLD }} />
      </Box>
    );
  }
  if (!detail || !buyer) return null;

  // Activity Summary rows — bound to real counts.
  const summaryRows = [
    { label: 'Properties Viewed from You', value: viewedProperties.length, icon: <Eye size={15} color="#2563EB" />, bg: '#E7EEFE' },
    { label: 'Saved / Watchlisted',        value: watchlist.length,        icon: <Bookmark size={15} color="#7C3AED" />, bg: '#EDE9FE' },
    { label: 'Questions Asked',            value: questionsAsked,          icon: <HelpCircle size={15} color="#067647" />, bg: '#D6F5E6' },
    { label: 'Total Activities',           value: totalEvents,             icon: <Activity size={15} color={GOLD_DARK} />, bg: '#FEF0C7' },
  ];

  const viewedShown = showAllViewed ? viewedProperties : viewedProperties.slice(0, 4);
  const savedShown = showAllSaved ? watchlist : watchlist.slice(0, 4);

  const SeeAll = ({ onClick }) => (
    <Typography onClick={onClick} sx={{ fontSize: 11, fontWeight: 700, color: GOLD, cursor: 'pointer', '&:hover': { color: GOLD_DARK } }}>
      See all
    </Typography>
  );

  return (
    <Box sx={{ width: { xs: 344, xl: 392 }, flexShrink: 0, bgcolor: '#FBFBFC', borderLeft: '1px solid #ECEEF2', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
      {/* Panel heading */}
      <Box sx={{ px: 2.25, py: 1.85, borderBottom: '1px solid #ECEEF2', position: 'sticky', top: 0, bgcolor: '#FBFBFC', zIndex: 2 }}>
        <Typography sx={{ fontWeight: 800, fontSize: 15.5, color: '#0F172A', letterSpacing: '-0.01em' }}>Buyer Profile</Typography>
      </Box>

      <Box sx={{ p: 2.25 }}>
        {/* Profile — left aligned */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2.25 }}>
          <Avatar src={buyer.imgUrl} sx={{ width: 54, height: 54, bgcolor: AVATAR_BG, color: AVATAR_GOLD, fontWeight: 700, fontSize: 21, flexShrink: 0 }}>
            {initials(buyer.name)}
          </Avatar>
          <Box sx={{ minWidth: 0 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexWrap: 'wrap' }}>
              <Typography sx={{ fontWeight: 800, fontSize: 16, color: '#0F172A' }}>{buyer.name}</Typography>
              {isHot && (() => {
                const tt = tagTone('Hot Buyer');
                return (
                  <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.3, bgcolor: tt.bg, color: tt.color, borderRadius: 999, px: 0.75, height: 19, fontSize: 10, fontWeight: 800, '& svg': { display: 'block' } }}>
                    {tt.icon}Hot Buyer
                  </Box>
                );
              })()}
            </Box>
            <Typography sx={{ fontSize: 11.5, color: '#667085', mt: 0.4 }}>
              Joined {formatDate(buyer.joinedAt || buyer.createdAt)} · {totalEvents} Total {totalEvents === 1 ? 'Activity' : 'Activities'}
            </Typography>
            {tags.filter((t) => t !== 'Hot Buyer').length > 0 && (
              <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mt: 0.65 }}>
                {tags.filter((t) => t !== 'Hot Buyer').map((t) => {
                  const tt = tagTone(t);
                  return <Chip key={t} icon={tt.icon || undefined} label={t} size="small" sx={{ height: 19, fontSize: 10, fontWeight: 700, bgcolor: tt.bg, color: tt.color, '& .MuiChip-icon': { color: tt.color, ml: 0.4 } }} />;
                })}
              </Box>
            )}
          </Box>
        </Box>

        {/* Activity Summary */}
        <Box sx={{ mb: 2.25 }}>
          <SectionHead>ACTIVITY SUMMARY</SectionHead>
          <Box sx={{ bgcolor: '#fff', border: '1px solid #ECEEF2', borderRadius: 2.5, overflow: 'hidden' }}>
            {summaryRows.map((r, i) => (
              <Box key={r.label} sx={{
                display: 'flex', alignItems: 'center', gap: 1.25, px: 1.5, py: 1.15,
                borderBottom: i < summaryRows.length - 1 ? '1px solid #F4F5F7' : 'none',
              }}>
                <Box sx={{ width: 28, height: 28, borderRadius: 1.5, bgcolor: r.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  {r.icon}
                </Box>
                <Typography sx={{ fontSize: 12.5, color: '#475467', flex: 1, fontWeight: 500 }}>{r.label}</Typography>
                <Typography sx={{ fontSize: 14, fontWeight: 800, color: '#0F172A' }}>{r.value}</Typography>
              </Box>
            ))}
          </Box>
        </Box>

        {/* Properties viewed */}
        <Box sx={{ mb: 2.25 }}>
          <SectionHead action={viewedProperties.length > 4 ? <SeeAll onClick={() => setShowAllViewed((v) => !v)} /> : null}>
            PROPERTIES VIEWED ({viewedProperties.length})
          </SectionHead>
          {viewedProperties.length === 0 ? (
            <Typography sx={{ fontSize: 12, color: '#98A2B3' }}>No properties viewed yet.</Typography>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
              {viewedShown.map((p) => (
                <Box key={p._id} onClick={() => navigate(`/property/${p._id}`)}
                  sx={{ display: 'flex', gap: 1.25, p: 1.25, bgcolor: '#fff', border: '1px solid #ECEEF2', borderRadius: 2, cursor: 'pointer', '&:hover': { borderColor: GOLD, bgcolor: '#FFFDF6' } }}>
                  {p.image ? (
                    <Box component="img" src={p.image} alt="" sx={{ width: 72, height: 72, borderRadius: 1.5, objectFit: 'cover', flexShrink: 0 }} />
                  ) : (
                    <Box sx={{ width: 72, height: 72, borderRadius: 1.5, bgcolor: '#F2F4F7', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Home size={26} color="#CCC" /></Box>
                  )}
                  <Box sx={{ minWidth: 0, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                    <Typography sx={{ fontSize: 13, fontWeight: 700, color: '#101828', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {p.title || addressLabel(p.address) || 'Property'}
                    </Typography>
                    {p.title && addressLabel(p.address) && (
                      <Typography sx={{ fontSize: 11.5, color: '#98A2B3', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {addressLabel(p.address)}
                      </Typography>
                    )}
                    {p.price != null && <Typography sx={{ fontSize: 12.5, color: GOLD, fontWeight: 700, mt: 0.2 }}>${Number(p.price).toLocaleString()}</Typography>}
                    <Box sx={{ display: 'flex', gap: 1.25, mt: 0.4, flexWrap: 'wrap', alignItems: 'center' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.3 }}><Eye size={12} color="#2563EB" /><Typography sx={{ fontSize: 11, color: '#667085' }}>{p.views}</Typography></Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.3 }}><Clock size={12} color="#98A2B3" /><Typography sx={{ fontSize: 11, color: '#667085' }}>{formatDuration(p.totalDuration)}</Typography></Box>
                      <Typography sx={{ fontSize: 11, color: '#98A2B3' }}>· {timeAgo(p.lastViewed)}</Typography>
                    </Box>
                  </Box>
                </Box>
              ))}
            </Box>
          )}
        </Box>

        {/* Saved / watchlisted */}
        {watchlist.length > 0 && (
          <Box sx={{ mb: 2.25 }}>
            <SectionHead action={watchlist.length > 4 ? <SeeAll onClick={() => setShowAllSaved((v) => !v)} /> : null}>
              SAVED / WATCHLISTED ({watchlist.length})
            </SectionHead>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
              {savedShown.map((p) => (
                <Box key={p._id} onClick={() => p._id && navigate(`/property/${p._id}`)}
                  sx={{ display: 'flex', gap: 1.25, p: 1.25, bgcolor: '#fff', border: '1px solid #ECEEF2', borderRadius: 2, cursor: 'pointer', '&:hover': { borderColor: GOLD, bgcolor: '#FFFDF6' } }}>
                  {p.image ? (
                    <Box component="img" src={p.image} alt="" sx={{ width: 72, height: 72, borderRadius: 1.5, objectFit: 'cover', flexShrink: 0 }} />
                  ) : (
                    <Box sx={{ width: 72, height: 72, borderRadius: 1.5, bgcolor: '#F2F4F7', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Home size={26} color="#CCC" /></Box>
                  )}
                  <Box sx={{ minWidth: 0, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                      <Typography sx={{ fontSize: 13, fontWeight: 700, color: '#101828', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
                        {p.title || addressLabel(p.address) || 'Property'}
                      </Typography>
                      <Heart size={15} color={GOLD} fill={GOLD} style={{ flexShrink: 0 }} />
                    </Box>
                    {p.title && addressLabel(p.address) && (
                      <Typography sx={{ fontSize: 11.5, color: '#98A2B3', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {addressLabel(p.address)}
                      </Typography>
                    )}
                    {p.price != null && <Typography sx={{ fontSize: 12.5, color: GOLD, fontWeight: 700, mt: 0.2 }}>${Number(p.price).toLocaleString()}</Typography>}
                  </Box>
                </Box>
              ))}
            </Box>
          </Box>
        )}

        {/* Previous conversations with this seller */}
        {previousConversations.length > 0 && (
          <Box sx={{ mb: 2.25 }}>
            <SectionHead>PREVIOUS CONVERSATIONS ({previousConversations.length})</SectionHead>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {previousConversations.map((c) => {
                const propLabel = c.property?.title
                  || c.property?.location?.address?.streetAddress
                  || c.property?.location?.address?.city
                  || 'Property conversation';
                return (
                  <Box key={c._id} onClick={() => setSearchParams({ chatId: c._id })}
                    sx={{ p: 1.15, bgcolor: '#fff', border: '1px solid #ECEEF2', borderRadius: 2, cursor: 'pointer', '&:hover': { borderColor: GOLD, bgcolor: '#FFFDF6' } }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.65, mb: 0.35 }}>
                      <MessageSquare size={12} color={GOLD} style={{ flexShrink: 0 }} />
                      <Typography sx={{ fontSize: 12, fontWeight: 700, color: '#101828', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
                        {propLabel}
                      </Typography>
                      <Typography sx={{ fontSize: 10, color: '#98A2B3', flexShrink: 0 }}>{timeAgo(c.updatedAt)}</Typography>
                    </Box>
                    <Typography sx={{ fontSize: 11.5, color: '#667085', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {previewText(c.lastMessage, c.property)}
                    </Typography>
                  </Box>
                );
              })}
            </Box>
          </Box>
        )}

        {/* Buy Box */}
        {buybox && (cityNames.length || buybox.maxPrice || buybox.propertyTypes?.length) ? (
          <Box sx={{ mb: 2.25 }}>
            <SectionHead>BUY BOX</SectionHead>
            <Box sx={{ bgcolor: '#fff', border: '1px solid #ECEEF2', borderRadius: 2.5, p: 1.5, display: 'flex', flexDirection: 'column', gap: 0.7 }}>
              {cityNames.length > 0 && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                  <MapPin size={13} color={GOLD} />
                  <Typography sx={{ fontSize: 12, color: '#475467' }}>{cityNames.join(', ')}</Typography>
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

        {/* Buyer interest summary (cream box) — behavioural recap, near the end */}
        {interestLines.length > 0 && (
          <Box sx={{ bgcolor: '#FFFBEC', border: '1px solid #F5E6B8', borderRadius: 2.5, p: 1.65, mb: 2.25 }}>
            <Typography sx={{ fontWeight: 800, fontSize: 10.5, letterSpacing: '0.06em', color: GOLD_DARK, mb: 0.85 }}>BUYER INTEREST SUMMARY</Typography>
            {interestLines.map((l, i) => (
              <Box key={i} sx={{ display: 'flex', gap: 0.85, mb: i < interestLines.length - 1 ? 0.55 : 0 }}>
                <Box sx={{ width: 5, height: 5, borderRadius: '50%', background: 'linear-gradient(90deg, #B88932 0%, #D9B65E 25%, #F5DF9B 50%, #D9B65E 75%, #B88932 100%)', mt: 0.7, flexShrink: 0 }} />
                <Typography sx={{ fontSize: 12, color: '#475467', lineHeight: 1.45 }}>{l}</Typography>
              </Box>
            ))}
          </Box>
        )}

        {/* Note editor / saved note */}
        {noteOpen && (
          <Box sx={{ mb: 2.25 }}>
            <TextField fullWidth multiline minRows={2} size="small" placeholder="Private note about this buyer..."
              value={noteText} onChange={(e) => setNoteText(e.target.value)}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2, bgcolor: '#fff', fontSize: 13 } }} />
            <Button onClick={handleSaveNote} size="small" sx={{ mt: 1, textTransform: 'none', fontWeight: 700, color: '#161616', background: 'linear-gradient(90deg, #B88932 0%, #D9B65E 25%, #F5DF9B 50%, #D9B65E 75%, #B88932 100%)', borderRadius: 2, '&:hover': { bgcolor: GOLD_DARK } }}>
              Save Note
            </Button>
          </Box>
        )}
        {!noteOpen && noteText && (
          <Box sx={{ bgcolor: '#fff', border: '1px dashed #D0D5DD', borderRadius: 2, p: 1.25, mb: 2.25 }}>
            <Typography sx={{ fontSize: 10, fontWeight: 700, color: '#98A2B3', mb: 0.4 }}>YOUR NOTE</Typography>
            <Typography sx={{ fontSize: 12.5, color: '#475467', whiteSpace: 'pre-wrap' }}>{noteText}</Typography>
          </Box>
        )}
      </Box>

      {/* Actions — sticky footer */}
      <Box sx={{ mt: 'auto', position: 'sticky', bottom: 0, bgcolor: '#FBFBFC', borderTop: '1px solid #ECEEF2', px: 2.25, py: 1.75 }}>
        <Typography sx={{ fontSize: 10.5, fontWeight: 800, color: '#98A2B3', letterSpacing: '0.06em', mb: 1 }}>ACTIONS</Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
          <Button onClick={handleSendDeal} startIcon={<Send size={15} />}
            sx={{ textTransform: 'none', fontWeight: 700, fontSize: 12.5, color: '#161616', background: 'linear-gradient(90deg, #B88932 0%, #D9B65E 25%, #F5DF9B 50%, #D9B65E 75%, #B88932 100%)', borderRadius: 2, py: 0.95, boxShadow: '0 6px 14px -8px rgba(196,154,0,0.6)', '&:hover': { bgcolor: GOLD_DARK } }}>
            Send Deal
          </Button>
          <Button onClick={handleMarkHot} disabled={marking} startIcon={<Flame size={15} />}
            sx={{ textTransform: 'none', fontWeight: 700, fontSize: 12.5, borderRadius: 2, py: 0.95,
              color: isHot ? '#fff' : '#B45309', bgcolor: isHot ? '#F59E0B' : '#FEF0C7',
              '&:hover': { bgcolor: isHot ? '#D97706' : '#FDE68A' } }}>
            {isHot ? 'Hot ✓' : 'Mark as Hot'}
          </Button>
          <Button onClick={() => setNoteOpen((v) => !v)} startIcon={<StickyNote size={15} />}
            sx={{ textTransform: 'none', fontWeight: 700, fontSize: 12.5, color: '#344054', bgcolor: '#fff', border: '1px solid #E4E7EC', borderRadius: 2, py: 0.95, '&:hover': { bgcolor: '#F9FAFB', borderColor: '#D0D5DD' } }}>
            Add Note
          </Button>
          <Button onClick={handleReply} startIcon={<MessageSquare size={15} />}
            sx={{ textTransform: 'none', fontWeight: 700, fontSize: 12.5, color: '#344054', bgcolor: '#fff', border: '1px solid #E4E7EC', borderRadius: 2, py: 0.95, '&:hover': { bgcolor: '#F9FAFB', borderColor: '#D0D5DD' } }}>
            Reply in Chat
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

export default BuyerDetailCard;
