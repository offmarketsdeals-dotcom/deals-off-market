import React, { useEffect, useState, useRef, useCallback } from 'react';
import {
  Box, Typography, Paper, Avatar, IconButton,
  TextField, Button, useMediaQuery, CircularProgress,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import SendIcon from '@mui/icons-material/Send';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ScheduleIcon from '@mui/icons-material/Schedule';
import CheckIcon from '@mui/icons-material/Check';
import DoneAllIcon from '@mui/icons-material/DoneAll';
import VisibilityIcon from '@mui/icons-material/Visibility';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import HomeWorkIcon from '@mui/icons-material/HomeWork';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import AddBusinessIcon from '@mui/icons-material/AddBusiness';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useQuery, useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiService from '../../api/api_service';
import { useApp } from '../../context/AppContext';
import { useSocket } from '../../context/SocketContext';
import timeAgo from '../../utils/time-ago';

const LIMIT = 30;
// How many px from the top edge trigger a fetch
const SCROLL_THRESHOLD = 80;
const GOLD = '#C49A00';

const AVATAR_TONES = ['#6366F1', '#10B981', '#F59E0B', '#EC4899', '#06B6D4', '#8B5CF6', '#EF4444', '#14B8A6'];
const toneFor = (str) => {
  let h = 0;
  for (let i = 0; i < (str || '').length; i++) h = (h * 31 + str.charCodeAt(i)) % AVATAR_TONES.length;
  return AVATAR_TONES[h];
};
const initials = (name) =>
  (name || 'A').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('') || 'A';

const ChatWindow = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const chatId = searchParams.get('chatId');
  const queryClient = useQueryClient();
  const [message, setMessage] = useState('');

  // Scroll container ref – used for position math
  const scrollContainerRef = useRef(null);
  // Sentinel div at the very bottom (scroll-to-bottom target)
  const messagesEndRef = useRef(null);
  // Height of the scroll container just BEFORE a "load older" fetch completes
  // We save it so we can restore the visual position after prepending messages.
  const savedScrollHeightRef = useRef(null);
  // True only on the very first load so we can jump straight to the bottom
  const isFirstLoad = useRef(true);

  const navigate = useNavigate();
  const { chatSocket } = useSocket();
  const authState = useApp();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // ─── Socket listeners ──────────────────────────────────────────────────────

  useEffect(() => {
    if (chatSocket && chatId) {
      chatSocket.on('new-message', onNewMessage);
      chatSocket.on('read', onRead);
      return () => {
        chatSocket.off('new-message');
        chatSocket.off('read');
      };
    }
  }, [chatSocket, chatId]);

  // Buyer-card actions (Send Deal / Reply) prefill + focus the chat input so
  // all communication stays on-platform — no email/phone is ever exposed.
  const inputRef = useRef(null);
  useEffect(() => {
    const onPrefill = (e) => {
      const { text, focus } = e.detail || {};
      if (text) setMessage((prev) => prev || text);
      if (focus) setTimeout(() => inputRef.current?.focus(), 50);
    };
    window.addEventListener('inbox:prefill', onPrefill);
    return () => window.removeEventListener('inbox:prefill', onPrefill);
  }, []);

  // ─── Queries ───────────────────────────────────────────────────────────────

  const { data: chatHead, isLoading, isError } = useQuery({
    queryKey: ['chatHead', chatId],
    queryFn: () => apiService.getChatHead(chatId),
    enabled: !!chatId,
    retry: false,
  });

  const {
    data,
    isLoading: messagesLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ['messages', chatId],
    queryFn: ({ pageParam = 1 }) => apiService.getMessages(chatId, pageParam, LIMIT),
    enabled: !!chatId,
    retry: false,
    getNextPageParam: (lastPage, allPages) =>
      lastPage.data?.length === LIMIT ? allPages.length + 1 : undefined,
  });

  // Flatten pages: page[0] = newest, page[1] = older, etc.
  // We render them reversed (oldest → newest top → bottom).
  const messages = data?.pages?.flatMap(page => page.data) || [];

  // ─── Unread count sync ─────────────────────────────────────────────────────

  useEffect(() => {
    if (!messagesLoading && !isFetchingNextPage && messages.length) {
      if (data?.pages[0]?.meta) {
        queryClient.setQueryData(['chats'], old => {
          if (!old) return old;
          return {
            ...old,
            pages: old.pages.map(page => ({
              ...page,
              data: page.data.map(chat =>
                chat._id === chatId
                  ? { ...chat, unreadCount: chat.unreadCount - data.pages[0].meta }
                  : chat
              ),
            })),
          };
        });
      }
    }
  }, [messagesLoading, isFetchingNextPage, messages]);

  // ─── Scroll helpers ────────────────────────────────────────────────────────

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  /**
   * After `fetchNextPage` resolves, `isFetchingNextPage` flips false.
   * At that point the DOM has grown upward with prepended messages.
   * We restore the scroll position so the user stays where they were.
   */
  useEffect(() => {
    if (!isFetchingNextPage && savedScrollHeightRef.current !== null) {
      const container = scrollContainerRef.current;
      if (container) {
        const newScrollHeight = container.scrollHeight;
        const delta = newScrollHeight - savedScrollHeightRef.current;
        container.scrollTop += delta;
      }
      savedScrollHeightRef.current = null;
    }
  }, [isFetchingNextPage]);

  /** Jump to the bottom only when the very first batch of messages arrives. */
  useEffect(() => {
    if (!messagesLoading && messages.length && isFirstLoad.current) {
      isFirstLoad.current = false;
      // Use instant scroll here (no smooth) so it's invisible to the user
      messagesEndRef.current?.scrollIntoView({ behavior: 'instant' });
    }
  }, [messagesLoading, messages.length]);

  /** Keep the view pinned to the bottom when the *current user* sends a message. */
  const lastMessageIdRef = useRef(null);
  useEffect(() => {
    if (!messages.length) return;
    const newestId = messages[0]?._id;
    const isOwnMessage = messages[0]?.user === authState.user?._id;
    if (newestId !== lastMessageIdRef.current && isOwnMessage) {
      lastMessageIdRef.current = newestId;
      scrollToBottom();
    }
  }, [messages, scrollToBottom]);

  // ─── Infinite scroll trigger ───────────────────────────────────────────────

  const handleScroll = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const nearTop = container.scrollTop <= SCROLL_THRESHOLD;

    if (nearTop && hasNextPage && !isFetchingNextPage) {
      // Snapshot the current scroll height BEFORE fetching so we can
      // restore the visual position after new messages are prepended.
      savedScrollHeightRef.current = container.scrollHeight;
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  // ─── Mutation ──────────────────────────────────────────────────────────────

  const mutation = useMutation({
    mutationFn: ({ message, tmpId }) => apiService.sendMessage(chatId, message, tmpId),
    onMutate: ({ message, tmpId }) => {
      const previousMessages = queryClient.getQueryData(['messages', chatId]);
      queryClient.setQueryData(['messages', chatId], old => {
        const newMessage = {
          _id: tmpId,
          content: message,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          user: authState.user._id,
          chat: chatId,
          isRead: false,
          isDelivered: false,
        };
        if (!old) {
          return { pageParams: [undefined], pages: [{ data: [newMessage] }] };
        }
        return {
          ...old,
          pages: [
            { ...old.pages[0], data: [newMessage, ...old.pages[0].data] },
            ...old.pages.slice(1),
          ],
        };
      });
      return { previousMessages };
    },
  });

  // ─── Socket handlers ───────────────────────────────────────────────────────

  const onNewMessage = async (message) => {
    queryClient.setQueryData(['messages', chatId], old => {
      if (!old) {
        return { pageParams: [undefined], pages: [{ data: [message] }] };
      }
      let messageFound = false;
      const updatedPages = old.pages.map(page => ({
        ...page,
        data: page.data.map(m => {
          if (m._id === message.tmpId) {
            messageFound = true;
            return { ...message, isDelivered: true };
          }
          return m;
        }),
      }));

      if (!messageFound) {
        return {
          ...old,
          pages: [
            { ...old.pages[0], data: [message, ...old.pages[0].data] },
            ...old.pages.slice(1),
          ],
        };
      }
      return { ...old, pages: updatedPages };
    });

    if (message.user !== authState.user._id) {
      chatSocket.emit('read', { messageId: message._id, chatId });
      await new Promise(resolve => setTimeout(resolve, 150));
      queryClient.setQueryData(['chats'], old => {
        if (!old) return old;
        return {
          ...old,
          pages: old.pages.map(page => ({
            ...page,
            data: page.data.map(chat =>
              chat._id === chatId
                ? { ...chat, unreadCount: chat.unreadCount - 1 }
                : chat
            ),
          })),
        };
      });
    }
  };

  const onRead = (messageIdsList) => {
    queryClient.setQueryData(['messages', chatId], old => {
      if (!old) return old;
      return {
        ...old,
        pages: old.pages.map(page => ({
          ...page,
          data: page.data.map(m =>
            messageIdsList.includes(m._id) ? { ...m, isRead: true } : m
          ),
        })),
      };
    });
  };

  // ─── Send ──────────────────────────────────────────────────────────────────

  const sendMessageClick = () => {
    if (message.trim() === '') return;
    const tmpId = Date.now().toString() + Math.random().toString(36).substring(2, 15);
    mutation.mutate({ message, tmpId });
    setMessage('');
  };

  // ─── Render helpers ────────────────────────────────────────────────────────

  const avatarTone = toneFor(chatHead?.data?.name);

  const renderMessage = (msg) => {
    const timeString = new Date(msg.createdAt).toLocaleTimeString([], {
      hour: '2-digit', minute: '2-digit', hour12: true,
    });

    const timeSx = {
      fontSize: isMobile ? 9 : 11,
      color: 'text.secondary',
      minWidth: isMobile ? 48 : 60,
      maxWidth: isMobile ? 70 : 90,
      textAlign: 'right',
      ml: 1,
      mt: 0.5,
      display: 'inline-block',
      fontWeight: 400,
      opacity: 0.8,
    };

    if (msg.user === authState.user._id) {
      return (
        <Box key={msg._id} sx={{ display: 'flex', justifyContent: 'flex-end', mb: 1.5 }}>
          <Box sx={{
            px: 1.75, py: 1.25, maxWidth: '72%', minWidth: isMobile ? 70 : 100,
            background: 'linear-gradient(135deg, #C49A00 0%, #A68200 100%)', color: '#fff',
            borderRadius: '16px 16px 4px 16px',
            boxShadow: '0 4px 12px -4px rgba(196,154,0,0.45)',
          }}>
            <div style={{ whiteSpace: 'pre-line', fontSize: isMobile ? 13 : 14, lineHeight: 1.45, wordBreak: 'break-word' }}>
              {msg.content}
            </div>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', mt: 0.4, gap: 0.4 }}>
              <Typography sx={{ fontSize: isMobile ? 9 : 10, color: 'rgba(255,255,255,0.85)' }}>{timeString}</Typography>
              {msg.isDelivered === false ? (
                <ScheduleIcon sx={{ fontSize: 13, color: 'rgba(255,255,255,0.8)' }} />
              ) : msg.isRead ? (
                <DoneAllIcon sx={{ fontSize: 13, color: '#fff' }} />
              ) : (
                <CheckIcon sx={{ fontSize: 13, color: 'rgba(255,255,255,0.8)' }} />
              )}
            </Box>
          </Box>
        </Box>
      );
    }

    return (
      <Box key={msg._id} sx={{ display: 'flex', alignItems: 'flex-end', gap: 1, mb: 1.5 }}>
        <Avatar
          src={chatHead?.data?.imgUrl}
          sx={{ width: isMobile ? 26 : 30, height: isMobile ? 26 : 30, bgcolor: avatarTone, fontSize: 12, fontWeight: 700 }}
        >
          {initials(chatHead?.data?.name)}
        </Avatar>
        <Box sx={{
          px: 1.75, py: 1.25, maxWidth: '72%', minWidth: isMobile ? 70 : 100,
          bgcolor: '#fff', color: '#1D2939', border: '1px solid #ECEEF2',
          borderRadius: '16px 16px 16px 4px',
          boxShadow: '0 1px 2px rgba(16,24,40,0.05)',
        }}>
          <div style={{ whiteSpace: 'pre-line', fontSize: isMobile ? 13 : 14, lineHeight: 1.45, wordBreak: 'break-word' }}>
            {msg.content}
          </div>
          <Typography sx={{ fontSize: isMobile ? 9 : 10, color: '#98A2B3', mt: 0.4 }}>{timeString}</Typography>
        </Box>
      </Box>
    );
  };

  // ─── Dashboard stats (for empty state) ──────────────────────────────────

  const { data: dashStats } = useQuery({
    queryKey: ['property-stats'],
    queryFn: () => apiService.getPropertyStats(),
    staleTime: 60_000,
    enabled: !chatId,
    retry: false,
  });
  const dStats = dashStats?.data || {};

  // Recent conversations for the empty-state dashboard's "Recent Messages" list.
  // Separate key from RecentChatsSidebar's infinite ['chats'] query (diff shape).
  const { data: recentChatsData } = useQuery({
    queryKey: ['chats-recent'],
    queryFn: () => apiService.getChats(1),
    enabled: !chatId,
    retry: false,
  });
  const recentChats = recentChatsData?.data || [];

  // ─── Early returns ─────────────────────────────────────────────────────────

  if (isLoading) {
    return (
      <Box sx={{ flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: '#fff', borderRadius: 2 }}>
        <Typography variant="h6" color="text.secondary">Loading…</Typography>
      </Box>
    );
  }

  if (!chatId || isError) {
    const firstName = (authState.user?.name || '').split(' ')[0] || 'there';
    const unreadTotal = recentChats.reduce((s, c) => s + (c.unreadCount || 0), 0);
    const statCards = [
      { label: "Today's Views", value: dStats.dailyViews?.totalViews ?? 0, icon: <VisibilityIcon />, color: '#2563EB', bg: '#E7EEFE' },
      { label: 'Conversations', value: recentChats.length, icon: <MailOutlineIcon />, color: '#7C3AED', bg: '#F1E8FF' },
      { label: 'Active Listings', value: dStats.totalProperties ?? 0, icon: <HomeWorkIcon />, color: '#059669', bg: '#D6F5E6' },
      { label: 'Total Views', value: dStats.totalViews ?? 0, icon: <TrendingUpIcon />, color: '#D97706', bg: '#FEF1CF' },
    ];
    const topDeals = dStats.topViewedProperties || [];

    const avatarTones = ['#6366F1', '#10B981', '#F59E0B', '#EC4899', '#06B6D4', '#8B5CF6', '#EF4444', '#14B8A6'];
    const tone = (str) => { let h = 0; for (let i = 0; i < (str || '').length; i++) h = (h * 31 + str.charCodeAt(i)) % avatarTones.length; return avatarTones[h]; };
    const inits = (n) => (n || 'A').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('') || 'A';

    return (
      <Box sx={{
        flexGrow: 1, minWidth: 0, bgcolor: '#F5F6F8', overflowY: 'auto',
        p: { xs: 2, sm: 3 },
      }}>
        {/* Welcome banner */}
        <Box sx={{
          position: 'relative', overflow: 'hidden', borderRadius: 3, mb: 2.5,
          p: { xs: 2.5, sm: 3.5 },
          background: 'linear-gradient(120deg, #161616 0%, #2A2010 55%, #1B1408 100%)',
        }}>
          <Box sx={{ position: 'absolute', top: -40, right: -30, width: 200, height: 200, borderRadius: '50%', background: 'radial-gradient(circle, rgba(196,154,0,0.35) 0%, transparent 70%)' }} />
          <Box sx={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}>
            <Box>
              <Typography sx={{ fontWeight: 800, fontSize: { xs: 22, sm: 28 }, color: '#fff', letterSpacing: '-0.02em' }}>
                Welcome back, {firstName} 👋
              </Typography>
              <Typography sx={{ fontSize: 14, color: 'rgba(255,255,255,0.7)', mt: 0.5 }}>
                {unreadTotal > 0
                  ? `You have ${unreadTotal} unread message${unreadTotal === 1 ? '' : 's'} from buyers.`
                  : 'Select a conversation on the left to reply to your buyers.'}
              </Typography>
            </Box>
            <Box sx={{
              width: 64, height: 64, borderRadius: '50%', flexShrink: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'linear-gradient(135deg, #EFD58A 0%, #B68A37 100%)',
              boxShadow: '0 10px 24px -8px rgba(196,154,0,0.6)',
            }}>
              <ChatBubbleOutlineIcon sx={{ fontSize: 30, color: '#1B1408' }} />
            </Box>
          </Box>
        </Box>

        {/* Today's Overview — 4 stat cards */}
        <Typography sx={{ fontWeight: 800, fontSize: 11, letterSpacing: '0.06em', color: '#98A2B3', mb: 1.25 }}>
          TODAY'S OVERVIEW
        </Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' }, gap: 1.75, mb: 3 }}>
          {statCards.map((s) => (
            <Box key={s.label} sx={{
              p: 2, borderRadius: 3, border: '1px solid #ECEEF2', bgcolor: '#fff',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1,
              boxShadow: '0 1px 2px rgba(16,24,40,0.04), 0 12px 28px -22px rgba(16,24,40,0.2)',
            }}>
              <Box>
                <Typography sx={{ fontWeight: 800, fontSize: 26, lineHeight: 1, color: '#0F172A' }}>{s.value}</Typography>
                <Typography sx={{ fontSize: 11.5, color: '#667085', mt: 0.6, fontWeight: 500 }}>{s.label}</Typography>
              </Box>
              <Box sx={{ width: 42, height: 42, borderRadius: 2, bgcolor: s.bg, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {React.cloneElement(s.icon, { sx: { fontSize: 22, color: s.color } })}
              </Box>
            </Box>
          ))}
        </Box>

        {/* Two columns: Recent Messages + Top Properties */}
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1.4fr 1fr' }, gap: 2, mb: 3 }}>
          {/* Recent Messages */}
          <Box sx={{ bgcolor: '#fff', borderRadius: 3, border: '1px solid #ECEEF2', overflow: 'hidden' }}>
            <Box sx={{ px: 2.25, py: 1.75, borderBottom: '1px solid #F1F2F4', display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box sx={{ width: 26, height: 26, borderRadius: 1.25, bgcolor: '#EEF0FF', color: '#6366F1', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><MailOutlineIcon sx={{ fontSize: 16 }} /></Box>
              <Typography sx={{ fontWeight: 700, fontSize: 14.5, color: '#111827' }}>Recent Messages</Typography>
            </Box>
            {recentChats.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 5, px: 2 }}>
                <ChatBubbleOutlineIcon sx={{ fontSize: 36, color: '#E0E0E0', mb: 1 }} />
                <Typography sx={{ fontSize: 13, color: '#667085' }}>No conversations yet.</Typography>
              </Box>
            ) : (
              recentChats.slice(0, 5).map((c, i) => {
                const preview = c.lastMessage === 'Started a Conversation' ? 'New conversation' : (c.lastMessage || 'No messages yet');
                return (
                  <Box key={c._id || i}
                    onClick={() => setSearchParams({ chatId: c._id })}
                    sx={{
                      display: 'flex', alignItems: 'center', gap: 1.25, px: 2.25, py: 1.4,
                      borderBottom: i < Math.min(recentChats.length, 5) - 1 ? '1px solid #F4F5F7' : 'none',
                      cursor: 'pointer', '&:hover': { bgcolor: '#FAFBFC' },
                    }}
                  >
                    <Avatar src={c.user?.imgUrl} sx={{ width: 42, height: 42, bgcolor: tone(c.user?.name), fontWeight: 700, fontSize: 15 }}>
                      {inits(c.user?.name)}
                    </Avatar>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}>
                        <Typography sx={{ fontWeight: 700, fontSize: 13.5, color: '#101828', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.user?.name || 'Unknown'}</Typography>
                        <Typography sx={{ fontSize: 10.5, color: '#98A2B3', flexShrink: 0 }}>{c.updatedAt ? timeAgo(c.updatedAt) : ''}</Typography>
                      </Box>
                      <Typography sx={{ fontSize: 12.5, color: '#667085', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{preview}</Typography>
                    </Box>
                    {c.unreadCount > 0 && (
                      <Box sx={{ minWidth: 20, height: 20, px: 0.5, borderRadius: 999, bgcolor: GOLD, color: '#fff', fontSize: 11, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{c.unreadCount}</Box>
                    )}
                  </Box>
                );
              })
            )}
          </Box>

          {/* Top Performing Properties */}
          <Box sx={{ bgcolor: '#fff', borderRadius: 3, border: '1px solid #ECEEF2', overflow: 'hidden' }}>
            <Box sx={{ px: 2.25, py: 1.75, borderBottom: '1px solid #F1F2F4', display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box sx={{ width: 26, height: 26, borderRadius: 1.25, bgcolor: '#FEF3C7', color: '#B45309', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><EmojiEventsIcon sx={{ fontSize: 16 }} /></Box>
              <Typography sx={{ fontWeight: 700, fontSize: 14.5, color: '#111827' }}>Top Performing Properties</Typography>
            </Box>
            {topDeals.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 5, px: 2 }}>
                <HomeWorkIcon sx={{ fontSize: 36, color: '#E0E0E0', mb: 1 }} />
                <Typography sx={{ fontSize: 13, color: '#667085' }}>No property views yet.</Typography>
              </Box>
            ) : (
              topDeals.slice(0, 5).map((p, i) => (
                <Box key={p._id || i}
                  onClick={() => navigate(`/property/${p._id}`)}
                  sx={{
                    display: 'flex', alignItems: 'center', gap: 1.25, px: 2.25, py: 1.4,
                    borderBottom: i < Math.min(topDeals.length, 5) - 1 ? '1px solid #F4F5F7' : 'none',
                    cursor: 'pointer', '&:hover': { bgcolor: '#FFFBEC' },
                  }}
                >
                  <Box sx={{ width: 24, height: 24, borderRadius: '50%', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11.5, fontWeight: 800, bgcolor: i === 0 ? '#FEF3C7' : '#F2F4F7', color: i === 0 ? '#B45309' : '#667085' }}>{i + 1}</Box>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography sx={{ fontSize: 13, fontWeight: 700, color: '#101828', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.title || 'Property'}</Typography>
                    {p.price && <Typography sx={{ fontSize: 11.5, color: GOLD, fontWeight: 700 }}>${p.price.toLocaleString()}</Typography>}
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.4, color: '#2563EB', flexShrink: 0 }}>
                    <VisibilityIcon sx={{ fontSize: 15 }} />
                    <Typography sx={{ fontSize: 13, fontWeight: 700 }}>{p.totalViews ?? 0}</Typography>
                  </Box>
                </Box>
              ))
            )}
          </Box>
        </Box>

        {/* Gold CTA banner */}
        <Box sx={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap',
          borderRadius: 3, p: { xs: 2, sm: 2.5 },
          background: 'linear-gradient(120deg, #C49A00 0%, #EFD58A 50%, #A68200 100%)',
          boxShadow: '0 12px 28px -12px rgba(196,154,0,0.5)',
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box sx={{ width: 46, height: 46, borderRadius: 2, bgcolor: 'rgba(27,20,8,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <AddBusinessIcon sx={{ fontSize: 24, color: '#1B1408' }} />
            </Box>
            <Box>
              <Typography sx={{ fontWeight: 800, fontSize: 16, color: '#1B1408' }}>Ready to connect with more active buyers?</Typography>
              <Typography sx={{ fontSize: 12.5, color: 'rgba(27,20,8,0.7)' }}>Post a new deal and reach buyers whose Buy Box matches.</Typography>
            </Box>
          </Box>
          <Button
            onClick={() => navigate('/user/post-property')}
            endIcon={<ArrowForwardIcon />}
            sx={{ textTransform: 'none', fontWeight: 800, fontSize: 13.5, color: '#EFD58A', bgcolor: '#1B1408', borderRadius: 999, px: 2.5, py: 1, flexShrink: 0, '&:hover': { bgcolor: '#000' } }}
          >
            Post a Property
          </Button>
        </Box>
      </Box>
    );
  }

  const property = chatHead?.data?.property;

  // ─── Render ────────────────────────────────────────────────────────────────

  return (
    <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', bgcolor: '#fff', height: isMobile ? '100%' : 'auto', overflow: 'hidden', minWidth: 0 }}>
      {/* Header */}
      <Box sx={{ px: 2.25, py: 1.5, borderBottom: '1px solid #ECEEF2', display: 'flex', alignItems: 'center', gap: 1.25 }}>
        {isMobile && (
          <IconButton onClick={() => setSearchParams({})} sx={{ ml: -1 }}>
            <ArrowBackIcon fontSize="small" />
          </IconButton>
        )}
        <Avatar src={chatHead?.data?.imgUrl} sx={{ width: isMobile ? 36 : 42, height: isMobile ? 36 : 42, bgcolor: avatarTone, fontWeight: 700 }}>
          {initials(chatHead?.data?.name)}
        </Avatar>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography sx={{ fontWeight: 700, fontSize: isMobile ? 14 : 15.5, color: '#101828' }}>
            {chatHead?.data?.name}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6 }}>
            <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: '#10B981' }} />
            <Typography sx={{ fontSize: 11, color: '#98A2B3' }}>Active buyer · on-platform chat</Typography>
          </Box>
        </Box>
      </Box>

      {/* Pinned property card */}
      {property && typeof property === 'object' && (
        <Paper
          onClick={() => property._id && navigate(`/property/${property._id}`)}
          sx={{
            mx: isMobile ? 1.5 : 3,
            mt: 2, mb: 2, p: 2,
            bgcolor: '#fffbe6',
            borderRadius: 2,
            border: '1px solid #f0e6c3',
            display: 'flex',
            gap: 2,
            ...(property._id && { cursor: 'pointer', '&:hover': { bgcolor: '#fef7d3', borderColor: '#c39a01' } }),
          }}
        >
          {property.images?.length > 0 && (
            <Box
              component="img"
              src={property.images[property.mainPhotoIndex || 0]}
              alt={property.title || 'Property'}
              sx={{ width: isMobile ? 80 : 120, height: isMobile ? 80 : 120, objectFit: 'cover', borderRadius: 1, flexShrink: 0 }}
            />
          )}
          <Box sx={{ flexGrow: 1, minWidth: 0 }}>
            <Typography sx={{ fontWeight: 600, fontSize: isMobile ? 13 : 15, mb: 0.5, color: '#c39a01' }}>
              {property.title || 'Property Conversation'}
            </Typography>
            {property.location?.address && (
              <Typography sx={{ fontSize: isMobile ? 11 : 13, color: 'text.secondary', mb: 1 }}>
                {property.location.address.streetAddress}, {property.location.address.city}
              </Typography>
            )}
            {property.price && (
              <Typography sx={{ fontWeight: 600, fontSize: isMobile ? 14 : 16, color: '#c39a01' }}>
                ${property.price.toLocaleString()}
              </Typography>
            )}
          </Box>
        </Paper>
      )}

      {/* ── Message list ───────────────────────────────────────────────────── */}
      <Box
        ref={scrollContainerRef}
        onScroll={handleScroll}
        sx={{
          flexGrow: 1,
          p: isMobile ? 1.5 : 3,
          overflowY: 'auto',
          bgcolor: '#F9FAFB',
          // Needed so the scroll container has a defined height and scrolls
          // independently from the outer flex container.
          minHeight: 0,
        }}
      >
        {/* "Load older messages" spinner – sits at the very top of the list */}
        {isFetchingNextPage && (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 2, gap: 1 }}>
            <CircularProgress size={18} thickness={4} />
            <Typography variant="caption" color="text.secondary">
              Loading older messages…
            </Typography>
          </Box>
        )}

        {/* "All caught up" badge once every page has been loaded */}
        {!hasNextPage && !messagesLoading && messages.length > 0 && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 1.5 }}>
            <Typography
              variant="caption"
              sx={{
                px: 2, py: 0.5,
                bgcolor: '#f5f5f5',
                borderRadius: 10,
                color: 'text.disabled',
                fontSize: 11,
              }}
            >
              Beginning of conversation
            </Typography>
          </Box>
        )}

        {/* Initial loading skeleton */}
        {messagesLoading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', gap: 1 }}>
            <CircularProgress size={22} thickness={4} />
            <Typography variant="body2" color="text.secondary">Loading messages…</Typography>
          </Box>
        )}

        {/* Messages – stored newest-first, so we reverse before rendering */}
        {!messagesLoading && [...messages].reverse().map(msg => renderMessage(msg))}

        {/* Invisible anchor at the bottom */}
        <div ref={messagesEndRef} />
      </Box>

      {/* Input bar */}
      <Box sx={{ p: isMobile ? 1.25 : 2, borderTop: '1px solid #ECEEF2', display: 'flex', alignItems: 'center', gap: 1.25, bgcolor: '#fff' }}>
        <TextField
          variant="outlined"
          placeholder="Type your message…"
          fullWidth
          size="small"
          inputRef={inputRef}
          value={message}
          onChange={e => setMessage(e.target.value)}
          onKeyPress={e => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              sendMessageClick();
            }
          }}
          sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3, bgcolor: '#F7F8FA', '& fieldset': { borderColor: 'transparent' }, '&.Mui-focused fieldset': { borderColor: GOLD } } }}
        />
        <IconButton
          onClick={sendMessageClick}
          sx={{ bgcolor: GOLD, color: '#fff', width: 44, height: 44, flexShrink: 0, boxShadow: '0 4px 12px -4px rgba(196,154,0,0.5)', '&:hover': { bgcolor: '#A68200' } }}
        >
          <SendIcon sx={{ fontSize: 20 }} />
        </IconButton>
      </Box>
    </Box>
  );
};

export default ChatWindow;