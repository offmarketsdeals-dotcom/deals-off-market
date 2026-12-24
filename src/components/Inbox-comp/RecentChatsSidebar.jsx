import React, { useEffect, useState, useMemo } from 'react';
import {
  Box, Typography, Avatar, TextField, InputAdornment, CircularProgress,
  Menu, MenuItem,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query';
import apiService from '../../api/api_service';
import { useSearchParams } from 'react-router-dom';
import useMediaQuery from '@mui/material/useMediaQuery';
import timeAgo from '../../utils/time-ago';
import { useSocket } from '../../context/SocketContext';
import { useApp } from '../../context/AppContext';
import {
  Search, Flame, MessageSquare, ChevronDown, Eye, Home, MapPin, Check,
} from 'lucide-react';

const LIMIT = 10;
const GOLD = '#B68A37';

// Tag pill tones — aligned to the approved reference (amber Hot Buyer, green
// Made Offer, lavender Viewed Property, blue Asked Question).
const TAG_TONE = {
  'Hot Buyer':       { bg: '#FEF0C7', color: '#B45309', icon: <Flame size={11} /> },
  'Made Offer':      { bg: '#D6F5E6', color: '#067647', icon: null },
  'Showing Request': { bg: '#FFEAD6', color: '#B54708', icon: null },
  'Requested Showing': { bg: '#FFEAD6', color: '#B54708', icon: null },
  'Viewed Property': { bg: '#EDE9FE', color: '#7C3AED', icon: <Eye size={11} /> },
  'Asked Question':  { bg: '#E0EAFF', color: '#3538CD', icon: <MessageSquare size={11} /> },
};
const tagTone = (t) => TAG_TONE[t] || { bg: '#F2F4F7', color: '#475467', icon: null };

// Uniform dark avatars (brand charcoal) with gold initials — per client direction.
const AVATAR_BG = '#F6E9D2';
const AVATAR_GOLD = '#A67C2E';
const initials = (name) =>
  (name || 'A').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('') || 'A';

const formatPreview = (lastMessage, property) => {
  if (!lastMessage) return 'No messages yet';
  if (lastMessage === 'Started a Conversation') {
    if (property?.price) return `New inquiry · $${property.price.toLocaleString()}`;
    return 'New conversation';
  }
  const priceMatch = lastMessage.match(/\$[\d,]+/);
  if (priceMatch) return `Offer: ${priceMatch[0]}`;
  if (lastMessage.length > 46) return lastMessage.slice(0, 46) + '…';
  return lastMessage;
};

const FILTERS = ['All', 'Unread', 'Hot'];

const RecentChatsSidebar = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const chatId = searchParams.get('chatId');
  const queryClient = useQueryClient();
  const { chatSocket } = useSocket();
  const authState = useApp();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [filterAnchor, setFilterAnchor] = useState(null);

  useEffect(() => {
    if (chatSocket) {
      chatSocket.on('new-chat', onNewChat);
      chatSocket.on('chat:new-message', onNewMessage);
      return () => {
        chatSocket.off('new-chat');
        chatSocket.off('chat:new-message');
      };
    }
  }, [chatSocket]);

  const {
    data, isLoading, isError, refetch, fetchNextPage, hasNextPage, isFetchingNextPage, isFetchNextPageError,
  } = useInfiniteQuery({
    queryKey: ['chats'],
    queryFn: ({ pageParam = 1 }) => apiService.getChats(pageParam, LIMIT),
    getNextPageParam: (lastPage, allPages) =>
      lastPage.data?.length === LIMIT ? allPages.length + 1 : undefined,
    retry: false,
    // No WebSockets on the serverless API: poll for new chats / unread counts.
    refetchInterval: chatSocket ? false : 4000,
    refetchIntervalInBackground: false,
  });
  const chats = data?.pages?.flatMap((page) => page.data) || [];

  const onNewChat = (chat) => {
    queryClient.setQueryData(['chats'], (old) => {
      if (!old) return { pageParams: [undefined], pages: [{ data: [chat] }] };
      return {
        ...old,
        pages: [
          { ...old.pages[0], data: [chat, ...old.pages[0].data] },
          ...old.pages.slice(1),
        ],
      };
    });
  };

  const onNewMessage = (message) => {
    queryClient.setQueryData(['chats'], (old) => {
      if (!old) return { pageParams: [undefined], pages: [] };
      let chatToUpdate = null;
      const updatedPages = old.pages.map((page) => {
        const idx = page.data.findIndex((c) => c._id === message.chat);
        if (idx !== -1 && !chatToUpdate) {
          chatToUpdate = { ...page.data[idx] };
          return { ...page, data: page.data.filter((_, i) => i !== idx) };
        }
        return page;
      });
      if (chatToUpdate) {
        chatToUpdate.lastMessage = message.content;
        chatToUpdate.updatedAt = message.createdAt;
        if (message.user !== authState.user._id) {
          chatToUpdate.unreadCount = (chatToUpdate.unreadCount || 0) + 1;
        }
        return {
          ...old,
          pages: [
            { ...updatedPages[0], data: [chatToUpdate, ...updatedPages[0].data] },
            ...updatedPages.slice(1),
          ],
        };
      }
      return old;
    });
  };

  const filteredChats = useMemo(() => {
    let list = chats;
    if (filter === 'Unread') list = list.filter((c) => (c.unreadCount || 0) > 0);
    else if (filter === 'Hot') list = list.filter((c) => (c.tags || []).includes('Hot Buyer'));
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((c) => c.user?.name?.toLowerCase().includes(q));
    }
    return list;
  }, [chats, search, filter]);

  const totalUnread = data?.pages?.[0]?.meta?.unread ?? chats.reduce((s, c) => s + (c.unreadCount || 0), 0);
  const totalChats = data?.pages?.[0]?.meta?.total ?? chats.length;

  // Search and the Unread/Hot filters must cover every conversation, not just loaded pages.
  const narrowing = !!search.trim() || filter !== 'All';
  useEffect(() => {
    if (narrowing && hasNextPage && !isFetchingNextPage && !isFetchNextPageError) fetchNextPage();
  }, [narrowing, hasNextPage, isFetchingNextPage, isFetchNextPageError, fetchNextPage]);

  return (
    <Box sx={{
      width: isMobile ? '100%' : 326, flexShrink: 0, bgcolor: '#fff',
      borderRight: isMobile ? 'none' : '1px solid #ECEEF2',
      display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden',
    }}>
      {/* Header */}
      <Box sx={{ px: 2.25, pt: 2.25, pb: 1.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography sx={{ fontWeight: 700, fontSize: 18.5, color: '#0F172A', letterSpacing: '-0.01em' }}>Messages</Typography>
            {totalUnread > 0 && (
              <Box sx={{ minWidth: 20, height: 20, px: 0.7, borderRadius: 999, background: 'linear-gradient(90deg, #B88932 0%, #D9B65E 25%, #F5DF9B 50%, #D9B65E 75%, #B88932 100%)', color: '#161616', fontSize: 11, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {totalUnread}
              </Box>
            )}
          </Box>
          {/* Filter dropdown */}
          <Box
            onClick={(e) => setFilterAnchor(e.currentTarget)}
            sx={{
              display: 'flex', alignItems: 'center', gap: 0.4, cursor: 'pointer',
              border: '1px solid #E4E7EC', borderRadius: 2, px: 1, py: 0.45,
              fontSize: 12.5, fontWeight: 700, color: '#344054',
              '&:hover': { bgcolor: '#F9FAFB', borderColor: '#D0D5DD' },
            }}
          >
            {filter} ({filter === 'All' ? totalChats : filteredChats.length})
            <ChevronDown size={14} color="#667085" />
          </Box>
          <Menu
            anchorEl={filterAnchor}
            open={Boolean(filterAnchor)}
            onClose={() => setFilterAnchor(null)}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            transformOrigin={{ vertical: 'top', horizontal: 'right' }}
            slotProps={{ paper: { sx: { borderRadius: 2, minWidth: 140, boxShadow: '0 8px 24px -8px rgba(16,24,40,0.18)', border: '1px solid #ECEEF2' } } }}
          >
            {FILTERS.map((f) => (
              <MenuItem
                key={f}
                onClick={() => { setFilter(f); setFilterAnchor(null); }}
                sx={{ fontSize: 13, fontWeight: 600, py: 0.9, display: 'flex', justifyContent: 'space-between', gap: 2 }}
              >
                {f}
                {filter === f && <Check size={15} color={GOLD} />}
              </MenuItem>
            ))}
          </Menu>
        </Box>
        <TextField
          fullWidth size="small" placeholder="Search buyers..."
          value={search} onChange={(e) => setSearch(e.target.value)}
          sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px', bgcolor: '#fff', '& fieldset': { borderColor: '#E4E5E2' }, '&:hover fieldset': { borderColor: '#D5D3CC' }, '&.Mui-focused fieldset': { borderColor: GOLD } } }}
          InputProps={{ startAdornment: (<InputAdornment position="start"><Search size={17} color="#98A2B3" /></InputAdornment>) }}
        />
      </Box>

      {/* List */}
      <Box sx={{ flexGrow: 1, overflowY: 'auto', px: 1, pb: 1 }}>
        {isLoading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}><CircularProgress size={24} sx={{ color: GOLD }} /></Box>
        )}

        {isError && chats.length === 0 && (
          <Box sx={{ textAlign: 'center', py: 6, px: 2 }}>
            <Typography sx={{ fontSize: 13.5, color: '#667085', fontWeight: 600 }}>Could not load conversations</Typography>
            <Typography role="button" onClick={() => refetch()} sx={{ fontSize: 12.5, color: GOLD, fontWeight: 700, mt: 0.75, cursor: 'pointer' }}>Try again</Typography>
          </Box>
        )}

        {!isLoading && !(isError && chats.length === 0) && filteredChats.length === 0 && (
          <Box sx={{ textAlign: 'center', py: 6, px: 2 }}>
            <MessageSquare size={38} color="#E0E0E0" style={{ marginBottom: 8 }} />
            <Typography sx={{ fontSize: 13.5, color: '#667085', fontWeight: 600 }}>
              {search.trim() ? 'No matching conversations' : filter !== 'All' ? `No ${filter.toLowerCase()} conversations` : 'No conversations yet'}
            </Typography>
            <Typography sx={{ fontSize: 11.5, color: '#98A2B3', mt: 0.5 }}>
              {search.trim() ? 'Try a different name.' : filter !== 'All' ? 'Try a different filter.' : "When buyers message you, they'll appear here."}
            </Typography>
          </Box>
        )}

        {!isLoading && filteredChats.map((item) => {
          const tags = item.tags || [];
          const primaryTag = tags.find((t) => t === 'Hot Buyer') || tags[0];
          const isSelected = chatId === item._id;
          const preview = formatPreview(item.lastMessage, item.property);
          const propCity = item.property?.location?.address?.city || item.property?.title || null;
          const propPrice = item.property?.price;
          const unread = item.unreadCount || 0;
          return (
            <Box
              key={item._id}
              onClick={() => setSearchParams({ chatId: item._id })}
              sx={{
                position: 'relative',
                display: 'flex', gap: 1.25, p: 1.25, pl: 1.5, mb: 0.25, borderRadius: 2.5, cursor: 'pointer',
                bgcolor: isSelected ? '#FFFBEC' : 'transparent',
                '&:hover': { bgcolor: isSelected ? '#FFFBEC' : '#F7F8FA' },
                transition: 'background-color 0.12s',
                '&::before': isSelected ? {
                  content: '""', position: 'absolute', left: 3, top: 10, bottom: 10,
                  width: 3, borderRadius: 3, background: 'linear-gradient(90deg, #B88932 0%, #D9B65E 25%, #F5DF9B 50%, #D9B65E 75%, #B88932 100%)',
                } : {},
              }}
            >
              <Avatar src={item.user?.imgUrl} sx={{
                width: 44, height: 44, fontWeight: 700, fontSize: 15, flexShrink: 0,
                bgcolor: AVATAR_BG, color: AVATAR_GOLD,
              }}>
                {initials(item.user?.name)}
              </Avatar>

              <Box sx={{ flex: 1, minWidth: 0 }}>
                {/* Row 1: name + badge ........ time */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, minWidth: 0 }}>
                  <Typography sx={{ fontWeight: unread > 0 ? 800 : 700, fontSize: 13.5, color: '#101828', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flexShrink: 1, minWidth: 0 }}>
                    {item.user?.name || 'Unknown'}
                  </Typography>
                  {primaryTag && (() => {
                    const tt = tagTone(primaryTag);
                    return (
                      <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.3, flexShrink: 0, bgcolor: tt.bg, color: tt.color, borderRadius: 999, px: 0.7, height: 18, fontSize: 9.5, fontWeight: 800, lineHeight: 1, '& svg': { display: 'block' } }}>
                        {tt.icon}{primaryTag}
                      </Box>
                    );
                  })()}
                  <Typography sx={{ fontSize: 10.5, color: '#98A2B3', flexShrink: 0, ml: 'auto', pl: 0.5 }}>{timeAgo(item.updatedAt)}</Typography>
                </Box>

                {/* Row 2: preview */}
                <Typography sx={{
                  fontSize: 12.5, mt: 0.35,
                  color: unread > 0 ? '#344054' : '#667085', fontWeight: unread > 0 ? 600 : 400,
                  overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                }}>
                  {preview}
                </Typography>

                {/* Row 3: meta (property context) + unread badge */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.5, minWidth: 0 }}>
                  {propCity && (
                    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.35, minWidth: 0 }}>
                      {propPrice ? <Home size={11} color="#98A2B3" /> : <MapPin size={11} color="#98A2B3" />}
                      <Typography sx={{ fontSize: 10.5, color: '#98A2B3', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {propPrice ? `$${propPrice.toLocaleString()} · ${propCity}` : propCity}
                      </Typography>
                    </Box>
                  )}
                  {unread > 0 && (
                    <Box sx={{ ml: 'auto', minWidth: 18, height: 18, px: 0.45, borderRadius: 999, background: 'linear-gradient(90deg, #B88932 0%, #D9B65E 25%, #F5DF9B 50%, #D9B65E 75%, #B88932 100%)', color: '#161616', fontSize: 10, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      {unread}
                    </Box>
                  )}
                </Box>
              </Box>
            </Box>
          );
        })}

        {hasNextPage && !isFetchingNextPage && (
          <Box sx={{ textAlign: 'center', py: 1.25, cursor: 'pointer' }} onClick={() => fetchNextPage()}>
            <Typography sx={{ fontSize: 12, color: GOLD, fontWeight: 700, display: 'inline-block', px: 2, py: 0.6, borderRadius: 999, border: '1px solid #F0E6C3', '&:hover': { bgcolor: '#FFFBEC' } }}>Load more</Typography>
          </Box>
        )}
        {isFetchingNextPage && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 1 }}><CircularProgress size={18} sx={{ color: GOLD }} /></Box>
        )}
      </Box>
    </Box>
  );
};

export default RecentChatsSidebar;
