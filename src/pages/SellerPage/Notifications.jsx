import React, { useCallback, useEffect, useState } from 'react';
import { Box, Typography, Button, Pagination, CircularProgress } from '@mui/material';
import DoneAllIcon from '@mui/icons-material/DoneAll';
import NotificationsNoneOutlinedIcon from '@mui/icons-material/NotificationsNoneOutlined';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import apiService from '../../api/api_service';
import timeAgo from '../../utils/time-ago';
import { D, cardSx } from '../../theme/design';

const PAGE = 10;
const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'unread', label: 'Unread' },
  { key: 'messages', label: 'Messages' },
  { key: 'offers', label: 'Offers & Inquiries' },
  { key: 'buyer_activity', label: 'Buyer Activity' },
  { key: 'property_alerts', label: 'Property Alerts' },
  { key: 'system', label: 'System' },
];

const initials = (n = '') => n.trim().split(/\s+/).slice(0, 2).map((s) => s[0]?.toUpperCase()).join('') || '?';
const timeText = (d) => {
  const x = new Date(d);
  if (x.toDateString() === new Date().toDateString()) return x.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  return timeAgo(d);
};

const Notifications = () => {
  document.title = 'Notifications | DealsOffMarket';
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  // The header bell and sidebar dot read this query.
  const refreshBell = () => queryClient.invalidateQueries({ queryKey: ['sidebar-notifications'] });
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ count: 0, pages: 1, unread: 0, all: 0 });
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    // "Messages" and "All" both show every stored notification (all of them are chat messages today).
    const server = ['all', 'messages'].includes(filter) ? undefined : filter;
    const q = new URLSearchParams({ page, limit: PAGE, ...(server ? { filter: server } : {}) });
    return apiService.client.get(`/chat/getNotifications?${q}`)
      .then((res) => { setItems(res.data || []); setMeta({ count: 0, pages: 1, unread: 0, all: 0, ...(res.meta || {}) }); })
      .catch((err) => { setItems([]); setMeta({ count: 0, pages: 1, unread: 0, all: 0 }); toast.error(err?.message || 'Could not load notifications'); })
      .finally(() => setLoading(false));
  }, [filter, page]);

  useEffect(() => { load(); }, [load]);

  const open = async (n) => {
    if (!n.isRead) {
      try { await apiService.markNotificationRead(n._id); refreshBell(); } catch { /* still open the chat */ }
    }
    if (n.chatId) navigate(`/user/inbox?chatId=${n.chatId}`);
    else if (n.type === 'plan_update') navigate('/user/subscription');
  };
  const clear = async (e, id) => {
    e.stopPropagation();
    try { await apiService.clearNotification(id); refreshBell(); load(); } catch (err) { toast.error(err?.message || 'Could not clear the notification'); }
  };
  const markAll = async () => {
    try { await apiService.client.patch('/chat/notifications/markAllRead'); refreshBell(); load(); } catch (err) { toast.error(err?.message || 'Could not mark notifications as read'); }
  };
  const clearAll = async () => {
    if (!window.confirm('Clear all notifications? They will be removed from this list.')) return;
    try { await apiService.clearAllNotifications(); refreshBell(); setPage(1); load(); } catch (err) { toast.error(err?.message || 'Could not clear notifications'); }
  };

  const from = meta.count === 0 ? 0 : (page - 1) * PAGE + 1;
  const to = Math.min(page * PAGE, meta.count);

  return (
    <Box sx={{ maxWidth: 900, mx: 'auto', py: 1 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 2, mb: 2.5 }}>
        <Box>
          <Typography component="h1" sx={{ fontSize: '1.75rem', fontWeight: 700, color: D.ink }}>Notifications</Typography>
          <Typography sx={{ color: D.muted, fontSize: '0.9rem' }}>Buyer messages, property inquiries, and watchlist alerts across your account</Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button startIcon={<DoneAllIcon sx={{ fontSize: 18 }} />} onClick={markAll} disabled={!meta.unread} sx={{ textTransform: 'none', fontWeight: 600, color: D.ink, bgcolor: '#fff', border: `1px solid ${D.line}`, borderRadius: '8px', px: 2, '&:hover': { bgcolor: D.goldSoft } }}>Mark All Read</Button>
          <Button onClick={clearAll} disabled={!meta.all} sx={{ textTransform: 'none', fontWeight: 600, color: D.ink, bgcolor: '#fff', border: `1px solid ${D.line}`, borderRadius: '8px', px: 2, '&:hover': { bgcolor: D.goldSoft } }}>Clear All</Button>
        </Box>
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1.5, mb: 2 }}>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.25, p: 0.5, bgcolor: '#fff', border: `1px solid ${D.line}`, borderRadius: '10px' }}>
          {FILTERS.map((f) => {
            const active = filter === f.key;
            return (
              <Box key={f.key} onClick={() => { setFilter(f.key); setPage(1); }} sx={{ px: 1.75, py: 0.8, borderRadius: '8px', cursor: 'pointer', fontSize: '0.86rem', fontWeight: active ? 700 : 500, background: active ? 'linear-gradient(90deg, #B88932 0%, #D9B65E 25%, #F5DF9B 50%, #D9B65E 75%, #B88932 100%)' : 'transparent', color: active ? '#1B1408' : D.ink, '&:hover': { bgcolor: active ? D.gold : D.goldSoft } }}>
                {f.label}{f.key === 'all' ? ` ${meta.all || ''}` : f.key === 'unread' && meta.unread ? ` ${meta.unread}` : ''}
              </Box>
            );
          })}
        </Box>
        <Typography sx={{ color: D.muted, fontSize: '0.8rem', fontFamily: 'monospace' }}>Showing {from}-{to} of {meta.count}</Typography>
      </Box>

      <Box sx={{ ...cardSx, overflow: 'hidden', minHeight: 200 }}>
        {loading ? (
          <Box sx={{ display: 'grid', placeItems: 'center', py: 8 }}><CircularProgress sx={{ color: D.gold }} /></Box>
        ) : items.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 8, color: D.muted }}>
            <NotificationsNoneOutlinedIcon sx={{ fontSize: 48, color: D.gold, mb: 1 }} />
            <Typography sx={{ fontWeight: 600 }}>No notifications here</Typography>
            <Typography sx={{ fontSize: '0.85rem' }}>New activity will appear as it happens.</Typography>
          </Box>
        ) : items.map((n, i) => {
          const name = n.fromUser?.name || 'New Message';
          return (
            <Box key={n._id} onClick={() => open(n)} sx={{ display: 'flex', gap: 2, p: 2.25, borderTop: i ? `1px solid ${D.line}` : 'none', cursor: n.chatId || n.type === 'plan_update' ? 'pointer' : 'default', bgcolor: n.isRead ? '#fff' : '#FBF3E0', '&:hover': { bgcolor: n.isRead ? D.bg : '#F8EDD0' } }}>
              <Box sx={{ position: 'relative', flexShrink: 0 }}>
                <Box sx={{ width: 40, height: 40, borderRadius: '50%', display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: '0.85rem', bgcolor: n.isRead ? '#EEE9DE' : D.goldDark, color: n.isRead ? D.ink : '#fff' }}>{initials(name)}</Box>
                {!n.isRead && <Box sx={{ position: 'absolute', top: -1, right: -1, width: 9, height: 9, borderRadius: '50%', bgcolor: '#D9480F', border: '2px solid #FBF3E0' }} />}
              </Box>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                  <Typography sx={{ fontWeight: 700, fontSize: '1rem' }}>{name}</Typography>
                  {n.propertyTitle && <Box component="span" sx={{ px: 1, py: 0.1, borderRadius: '6px', fontSize: '0.72rem', bgcolor: D.bg, border: `1px solid ${D.line}`, color: D.muted }}>{n.propertyTitle}</Box>}
                  <Box component="span" sx={{ px: 1, py: 0.1, borderRadius: '6px', fontSize: '0.72rem', bgcolor: D.purple, color: D.purpleInk }}>{n.type === 'plan_update' ? 'Account' : 'Message'}</Box>
                </Box>
                <Typography sx={{ color: D.ink, fontSize: '0.9rem', mt: 0.4, wordBreak: 'break-word' }}>{n.message}</Typography>
              </Box>
              <Box sx={{ textAlign: 'right', flexShrink: 0 }}>
                <Typography sx={{ fontFamily: 'monospace', fontSize: '0.78rem', color: D.muted }}>{timeText(n.createdAt)}</Typography>
                <Box onClick={(e) => clear(e, n._id)} sx={{ fontSize: '0.8rem', color: D.goldDark, fontWeight: 600, mt: 0.5, cursor: 'pointer' }}>Clear</Box>
              </Box>
            </Box>
          );
        })}
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
        <Typography sx={{ fontSize: '0.8rem', color: D.muted, fontFamily: 'monospace' }}>Page {page} of {meta.pages || 1}</Typography>
        <Pagination count={meta.pages || 1} page={page} onChange={(_, v) => setPage(v)} shape="rounded" showFirstButton showLastButton sx={{ '& .Mui-selected': { background: `${D.shine} !important`, color: '#1B1408' } }} />
      </Box>
    </Box>
  );
};

export default Notifications;
