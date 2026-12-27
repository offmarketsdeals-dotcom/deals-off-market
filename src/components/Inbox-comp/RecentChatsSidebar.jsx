import React, { useEffect, useState, useMemo } from 'react';
import {
  Box, Typography, Avatar, TextField, InputAdornment, CircularProgress,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query';
import apiService from '../../api/api_service';
import { useSearchParams } from 'react-router-dom';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useSocket } from '../../context/SocketContext';
import { useApp } from '../../context/AppContext';
import {
  Search, Flame, MessageSquare,
} from 'lucide-react';

const LIMIT = 10;
const GOLD = '#B68A37';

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

const FILTERS = ['All', 'Unread', 'Offers', 'Hot'];
const FILTER_TAG = { Offers: 'Made Offer', Hot: 'Hot Buyer' };
const GRAD = 'linear-gradient(90deg, #B88932 0%, #D9B65E 25%, #F5DF9B 50%, #D9B65E 75%, #B88932 100%)';

// Compact age for the list: 40m, 23h, 2d, 1w, 7mo.
const shortAgo = (ts) => {
  if (!ts) return '';
  const min = Math.floor((Date.now() - new Date(ts).getTime()) / 60000);
  if (min < 1) return 'now';
  if (min < 60) return `${min}m`;
  if (min < 1440) return `${Math.floor(min / 60)}h`;
  const days = Math.floor(min / 1440);
  if (days < 7) return `${days}d`;
  if (days < 30) return `${Math.floor(days / 7)}w`;
  return days < 365 ? `${Math.floor(days / 30)}mo` : `${Math.floor(days / 365)}y`;
};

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
    else if (FILTER_TAG[filter]) list = list.filter((c) => (c.tags || []).includes(FILTER_TAG[filter]));
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter((c) => [c.user?.name, c.property?.title, c.property?.location?.address?.streetAddress, c.property?.location?.address?.city]
        .some((v) => v?.toLowerCase().includes(q)));
    }
    return list;
  }, [chats, search, filter]);

  const totalUnread = data?.pages?.[0]?.meta?.unread ?? chats.reduce((s, c) => s + (c.unreadCount || 0), 0);
  const totalChats = data?.pages?.[0]?.meta?.total ?? chats.length;

  // Search and the filters must cover every conversation, not just loaded pages.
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
      <Box sx={{ px: 2, pt: 2.25, pb: 1.25 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
          <Typography sx={{ fontWeight: 700, fontSize: 21, color: '#0F172A', letterSpacing: '-0.01em' }}>Inbox</Typography>
          {totalChats > 0 && <Box sx={{ px: 1, py: 0.2, borderRadius: 999, bgcolor: '#F2F0EB', color: '#667085', fontSize: 11.5, fontWeight: 700 }}>{totalChats}</Box>}
          {totalUnread > 0 && <Box sx={{ ml: 'auto', px: 1.1, py: 0.35, borderRadius: 999, bgcolor: '#FBF6E9', color: '#1B1408', fontSize: 12, fontWeight: 700 }}>{totalUnread} unread</Box>}
        </Box>
        <TextField
          fullWidth size="small" placeholder="Search buyers or properties..."
          value={search} onChange={(e) => setSearch(e.target.value)}
          sx={{ '& .MuiOutlinedInput-root': { borderRadius: 999, bgcolor: '#F6F5F2', fontSize: 13, '& fieldset': { borderColor: 'transparent' }, '&:hover fieldset': { borderColor: '#E4E2DC' }, '&.Mui-focused fieldset': { borderColor: GOLD } } }}
          InputProps={{ startAdornment: (<InputAdornment position="start"><Search size={16} color="#98A2B3" /></InputAdornment>) }}
        />
        <Box sx={{ display: 'flex', gap: 0.75, mt: 1.5, flexWrap: 'wrap' }}>
          {FILTERS.map((f) => (
            <Box key={f} component="button" type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}
              sx={{ border: 0, cursor: 'pointer', fontFamily: 'inherit', px: 1.6, py: 0.55, borderRadius: 999, fontSize: 12.5, fontWeight: 700,
                bgcolor: filter === f ? '#2F4050' : '#F6F5F2', color: filter === f ? '#fff' : '#475467' }}>
              {f}
            </Box>
          ))}
        </Box>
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
              {search.trim() ? 'Try a different name or property.' : filter !== 'All' ? 'Try a different filter.' : "When buyers message you, they'll appear here."}
            </Typography>
          </Box>
        )}

        {!isLoading && filteredChats.map((item) => {
          const tags = item.tags || [];
          const isSelected = chatId === item._id;
          const propCity = item.property?.location?.address?.city || item.property?.title || null;
          const propPrice = item.property?.price;
          const unread = item.unreadCount || 0;
          const preview = item.lastMessage === 'Started a Conversation' && tags.includes('Viewed Property') && propCity
            ? `Viewed your ${propCity} listing`
            : formatPreview(item.lastMessage, item.property);
          return (
            <Box
              key={item._id}
              onClick={() => setSearchParams({ chatId: item._id })}
              sx={{
                display: 'flex', gap: 1.5, px: 1.25, py: 1.6, mb: 0.25, borderRadius: 3, cursor: 'pointer',
                border: '1px solid', borderColor: isSelected ? '#EBDDBE' : 'transparent',
                bgcolor: isSelected ? '#FDF8EA' : 'transparent',
                '&:hover': { bgcolor: isSelected ? '#FDF8EA' : '#F9F8F5' },
              }}
            >
              <Avatar src={item.user?.imgUrl} sx={{
                width: 44, height: 44, fontWeight: 700, fontSize: 14, flexShrink: 0,
                bgcolor: AVATAR_BG, color: AVATAR_GOLD,
              }}>
                {initials(item.user?.name)}
              </Avatar>

              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6, minWidth: 0 }}>
                  <Typography sx={{ fontWeight: 700, fontSize: 14, color: '#101828', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 }}>
                    {item.user?.name || 'Unknown'}
                  </Typography>
                  {tags.includes('Hot Buyer') && <Flame size={13} color="#B45309" aria-label="Hot buyer" style={{ flexShrink: 0 }} />}
                  <Typography sx={{ fontSize: 11.5, color: '#667085', flexShrink: 0, ml: 'auto', pl: 0.5 }}>{shortAgo(item.updatedAt)}</Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mt: 0.4 }}>
                  <Typography sx={{ flex: 1, minWidth: 0, fontSize: 12.5, color: unread > 0 ? '#1D2939' : '#667085', fontWeight: unread > 0 ? 600 : 400, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {preview}
                  </Typography>
                  {unread > 0 && (
                    <Box sx={{ minWidth: 19, height: 19, px: 0.5, borderRadius: 999, background: GRAD, color: '#161616', fontSize: 10.5, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      {unread}
                    </Box>
                  )}
                </Box>

                {propCity && (
                  <Typography sx={{ fontSize: 11.5, color: '#667085', mt: 0.4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {propPrice ? `$${propPrice.toLocaleString()} · ${propCity}` : propCity}
                  </Typography>
                )}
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
