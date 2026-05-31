import React, { useEffect, useState, useMemo } from 'react';
import {
  Box, Typography, Avatar, Chip, TextField, InputAdornment, CircularProgress,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query';
import apiService from '../../api/api_service';
import { useSearchParams } from 'react-router-dom';
import useMediaQuery from '@mui/material/useMediaQuery';
import timeAgo from '../../utils/time-ago';
import { useSocket } from '../../context/SocketContext';
import { useApp } from '../../context/AppContext';
import { Search, Flame, MessageSquare } from 'lucide-react';

const LIMIT = 10;
const GOLD = '#C49A00';

const TAG_TONE = {
  'Hot Buyer':       { bg: '#FEE4E2', color: '#B42318' },
  'Made Offer':      { bg: '#D6F5E6', color: '#067647' },
  'Showing Request': { bg: '#FFEAD6', color: '#B54708' },
  'Viewed Property': { bg: '#E7EEFE', color: '#2563EB' },
};
const tagTone = (t) => TAG_TONE[t] || { bg: '#F2F4F7', color: '#475467' };

const AVATAR_TONES = ['#6366F1', '#10B981', '#F59E0B', '#EC4899', '#06B6D4', '#8B5CF6', '#EF4444', '#14B8A6'];
const toneFor = (str) => {
  let h = 0;
  for (let i = 0; i < (str || '').length; i++) h = (h * 31 + str.charCodeAt(i)) % AVATAR_TONES.length;
  return AVATAR_TONES[h];
};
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
  if (lastMessage.length > 42) return lastMessage.slice(0, 42) + '…';
  return lastMessage;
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
    data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ['chats'],
    queryFn: ({ pageParam = 1 }) => apiService.getChats(pageParam),
    getNextPageParam: (lastPage, allPages) =>
      lastPage.data?.length === LIMIT ? allPages.length + 1 : undefined,
    retry: false,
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
    if (!search.trim()) return chats;
    const q = search.toLowerCase();
    return chats.filter((c) => c.user?.name?.toLowerCase().includes(q));
  }, [chats, search]);

  const totalUnread = chats.reduce((s, c) => s + (c.unreadCount || 0), 0);

  return (
    <Box sx={{
      width: isMobile ? '100%' : 320, bgcolor: '#fff',
      borderRight: isMobile ? 'none' : '1px solid #ECEEF2',
      display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden',
    }}>
      {/* Header */}
      <Box sx={{ px: 2.25, pt: 2.25, pb: 1.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
          <Typography sx={{ fontWeight: 800, fontSize: 20, color: '#0F172A' }}>Messages</Typography>
          {totalUnread > 0 && (
            <Box sx={{ bgcolor: GOLD, color: '#fff', borderRadius: 999, px: 1.1, height: 22, display: 'flex', alignItems: 'center', fontSize: 11.5, fontWeight: 800 }}>
              {totalUnread} new
            </Box>
          )}
        </Box>
        <TextField
          fullWidth size="small" placeholder="Search buyers..."
          value={search} onChange={(e) => setSearch(e.target.value)}
          sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2.5, bgcolor: '#F7F8FA', '& fieldset': { borderColor: 'transparent' }, '&:hover fieldset': { borderColor: '#E4E7EC' } } }}
          InputProps={{ startAdornment: (<InputAdornment position="start"><Search size={17} color="#98A2B3" /></InputAdornment>) }}
        />
      </Box>

      {/* List */}
      <Box sx={{ flexGrow: 1, overflowY: 'auto', px: 1, pb: 1 }}>
        {isLoading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}><CircularProgress size={24} sx={{ color: GOLD }} /></Box>
        )}

        {!isLoading && filteredChats.length === 0 && (
          <Box sx={{ textAlign: 'center', py: 6, px: 2 }}>
            <MessageSquare size={38} color="#E0E0E0" style={{ marginBottom: 8 }} />
            <Typography sx={{ fontSize: 13.5, color: '#667085', fontWeight: 600 }}>No conversations yet</Typography>
            <Typography sx={{ fontSize: 11.5, color: '#98A2B3', mt: 0.5 }}>
              When buyers message you, they'll appear here.
            </Typography>
          </Box>
        )}

        {!isLoading && filteredChats.map((item) => {
          const tags = item.tags || [];
          const isSelected = chatId === item._id;
          const preview = formatPreview(item.lastMessage, item.property);
          const propLabel = item.property?.location?.address?.city || item.property?.title || null;
          const unread = item.unreadCount || 0;
          const isChatHot = tags.includes('Hot Buyer');
          return (
            <Box
              key={item._id}
              onClick={() => setSearchParams({ chatId: item._id })}
              sx={{
                display: 'flex', gap: 1.25, p: 1.25, mb: 0.5, borderRadius: 2.5, cursor: 'pointer',
                bgcolor: isSelected ? '#FFFBEC' : 'transparent',
                border: isSelected ? `1px solid ${GOLD}55` : '1px solid transparent',
                '&:hover': { bgcolor: isSelected ? '#FFFBEC' : '#F7F8FA' },
                transition: 'all 0.12s',
              }}
            >
              {/* Avatar with hot ring + unread dot */}
              <Box sx={{ position: 'relative', flexShrink: 0 }}>
                <Avatar src={item.user?.imgUrl} sx={{
                  width: 46, height: 46, fontWeight: 700, fontSize: 16, bgcolor: toneFor(item.user?.name),
                  border: isChatHot ? '2px solid #EF4444' : '2px solid transparent',
                }}>
                  {initials(item.user?.name)}
                </Avatar>
                {unread > 0 && (
                  <Box sx={{ position: 'absolute', top: -2, right: -2, minWidth: 18, height: 18, px: 0.4, borderRadius: 999, bgcolor: GOLD, color: '#fff', fontSize: 10, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid #fff' }}>
                    {unread}
                  </Box>
                )}
              </Box>

              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
                  <Typography sx={{ fontWeight: unread > 0 ? 800 : 700, fontSize: 13.5, color: '#101828', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {item.user?.name || 'Unknown'}
                  </Typography>
                  <Typography sx={{ fontSize: 10.5, color: '#98A2B3', flexShrink: 0 }}>{timeAgo(item.updatedAt)}</Typography>
                </Box>

                {propLabel && (
                  <Typography sx={{ fontSize: 11, color: GOLD, fontWeight: 700, mt: 0.2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {item.property?.price ? `$${item.property.price.toLocaleString()} · ` : ''}{propLabel}
                  </Typography>
                )}

                <Typography sx={{
                  fontSize: 12.5, mt: 0.2,
                  color: unread > 0 ? '#344054' : '#667085', fontWeight: unread > 0 ? 600 : 400,
                  overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                }}>
                  {preview}
                </Typography>

                {tags.length > 0 && (
                  <Box sx={{ display: 'flex', gap: 0.5, mt: 0.6, flexWrap: 'wrap' }}>
                    {tags.slice(0, 2).map((tag) => {
                      const tt = tagTone(tag);
                      return (
                        <Chip
                          key={tag}
                          icon={tag === 'Hot Buyer' ? <Flame size={11} color={tt.color} /> : undefined}
                          label={tag} size="small"
                          sx={{ height: 19, fontSize: '0.6rem', fontWeight: 700, bgcolor: tt.bg, color: tt.color, '& .MuiChip-label': { px: 0.6 }, '& .MuiChip-icon': { ml: 0.4 } }}
                        />
                      );
                    })}
                  </Box>
                )}
              </Box>
            </Box>
          );
        })}

        {hasNextPage && !isFetchingNextPage && (
          <Box sx={{ textAlign: 'center', py: 1, cursor: 'pointer' }} onClick={() => fetchNextPage()}>
            <Typography sx={{ fontSize: 12, color: GOLD, fontWeight: 700 }}>Load more…</Typography>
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
