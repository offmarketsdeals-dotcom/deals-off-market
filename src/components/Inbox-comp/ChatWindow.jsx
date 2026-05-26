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
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useQuery, useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiService from '../../api/api_service';
import { useApp } from '../../context/AppContext';
import { useSocket } from '../../context/SocketContext';

const LIMIT = 30;
// How many px from the top edge trigger a fetch
const SCROLL_THRESHOLD = 80;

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
        <Box key={msg._id} sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
          <Paper sx={{ p: 1.2, bgcolor: '#d1e7dd', maxWidth: '60%', minWidth: isMobile ? 80 : 120 }}>
            <div style={{ whiteSpace: 'pre-line', fontSize: isMobile ? 12 : 14, wordBreak: 'break-word' }}>
              {msg.content}
            </div>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', mt: 0.5 }}>
              <Typography sx={timeSx}>{timeString}</Typography>
              {msg.isDelivered === false ? (
                <ScheduleIcon sx={{ fontSize: isMobile ? 12 : 14, color: 'text.secondary', opacity: 0.7, ml: 0.5 }} />
              ) : msg.isRead ? (
                <DoneAllIcon sx={{ fontSize: isMobile ? 12 : 14, color: '#1976d2', opacity: 0.9, ml: 0.5 }} />
              ) : (
                <CheckIcon sx={{ fontSize: isMobile ? 12 : 14, color: 'text.secondary', opacity: 0.7, ml: 0.5 }} />
              )}
            </Box>
          </Paper>
        </Box>
      );
    }

    return (
      <Box key={msg._id} sx={{ display: 'flex', mb: 2 }}>
        <Avatar
          src={chatHead?.data?.imgUrl}
          sx={{ mr: 1, width: isMobile ? 22 : 30, height: isMobile ? 22 : 30 }}
        />
        <Paper sx={{ p: 1.2, bgcolor: '#e0e0e0', maxWidth: '60%', minWidth: isMobile ? 80 : 120 }}>
          <div style={{ whiteSpace: 'pre-line', fontSize: isMobile ? 12 : 14, wordBreak: 'break-word' }}>
            {msg.content}
          </div>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start', mt: 0.5 }}>
            <Typography sx={{ ...timeSx, textAlign: 'left', ml: 0, mr: 1 }}>{timeString}</Typography>
          </Box>
        </Paper>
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

  // ─── Early returns ─────────────────────────────────────────────────────────

  if (isLoading) {
    return (
      <Box sx={{ flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: '#fff', borderRadius: 2 }}>
        <Typography variant="h6" color="text.secondary">Loading…</Typography>
      </Box>
    );
  }

  if (!chatId || isError) {
    return (
      <Box sx={{
        flexGrow: 1, bgcolor: '#fff', borderRadius: 2,
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        p: { xs: 2, sm: 4 }, overflowY: 'auto',
      }}>
        <Typography sx={{ fontWeight: 700, fontSize: { xs: 18, sm: 22 }, mb: 0.5, mt: { xs: 2, sm: 4 } }}>
          Today's Activity
        </Typography>
        <Typography color="text.secondary" sx={{ fontSize: 13, mb: 3 }}>
          Your deal performance at a glance
        </Typography>

        {/* Stat cards */}
        <Box sx={{
          display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', sm: '1fr 1fr 1fr' },
          gap: 2, width: '100%', maxWidth: 500, mb: 4,
        }}>
          {[
            { label: "Today's Views", value: dStats.dailyViews?.totalViews ?? 0, icon: <VisibilityIcon />, color: '#C49A00' },
            { label: 'Total Listings', value: dStats.totalProperties ?? 0, icon: <HomeWorkIcon />, color: '#2E7D32' },
            { label: 'Total Views', value: dStats.totalViews ?? 0, icon: <TrendingUpIcon />, color: '#1565C0' },
          ].map(s => (
            <Paper key={s.label} elevation={0} sx={{
              p: 2, borderRadius: 2, border: '1px solid #F0F0F0',
              textAlign: 'center',
            }}>
              <Box sx={{ color: s.color, mb: 0.5 }}>{React.cloneElement(s.icon, { sx: { fontSize: 28 } })}</Box>
              <Typography sx={{ fontWeight: 700, fontSize: 22, lineHeight: 1 }}>{s.value}</Typography>
              <Typography sx={{ fontSize: 11, color: 'text.secondary', mt: 0.5 }}>{s.label}</Typography>
            </Paper>
          ))}
        </Box>

        {/* Top deals */}
        {dStats.topViewedProperties?.length > 0 && (
          <Box sx={{ width: '100%', maxWidth: 500 }}>
            <Typography sx={{ fontWeight: 600, fontSize: 14, mb: 1.5 }}>
              Top Deals
            </Typography>
            {dStats.topViewedProperties.slice(0, 3).map((p, i) => (
              <Box key={p._id || i} sx={{
                display: 'flex', alignItems: 'center', gap: 1.5,
                p: 1.5, mb: 1, borderRadius: 1.5, border: '1px solid #F0F0F0',
                cursor: 'pointer', '&:hover': { bgcolor: '#FAFAFA' },
              }}
                onClick={() => navigate(`/property/${p._id}`)}
              >
                <Box sx={{
                  width: 10, height: 10, borderRadius: '50%',
                  bgcolor: i === 0 ? '#C49A00' : i === 1 ? '#9E9E9E' : '#CD7F32',
                  flexShrink: 0,
                }} />
                <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                  <Typography sx={{
                    fontSize: 13, fontWeight: 600,
                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                  }}>
                    {p.title || 'Property'}
                  </Typography>
                  {p.price && (
                    <Typography sx={{ fontSize: 11, color: '#C49A00', fontWeight: 600 }}>
                      ${p.price.toLocaleString()}
                    </Typography>
                  )}
                </Box>
                <Box sx={{ textAlign: 'right', flexShrink: 0 }}>
                  <Typography sx={{ fontSize: 15, fontWeight: 700 }}>{p.totalViews ?? 0}</Typography>
                  <Typography sx={{ fontSize: 9, color: 'text.secondary' }}>views</Typography>
                </Box>
              </Box>
            ))}
          </Box>
        )}

        {/* Empty state fallback */}
        {!dStats.topViewedProperties?.length && !dStats.totalProperties && (
          <Box sx={{ textAlign: 'center', mt: 2 }}>
            <ChatBubbleOutlineIcon sx={{ fontSize: 40, color: '#E0E0E0', mb: 1 }} />
            <Typography color="text.secondary" sx={{ fontSize: 13 }}>
              Select a conversation to start messaging
            </Typography>
          </Box>
        )}
      </Box>
    );
  }

  const property = chatHead?.data?.property;

  // ─── Render ────────────────────────────────────────────────────────────────

  return (
    <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', bgcolor: '#fff', borderRadius: 2, height: isMobile ? '100vh' : 'auto' }}>
      {/* Header */}
      <Box sx={{ p: 2, borderBottom: '1px solid #ddd', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          {isMobile && (
            <IconButton onClick={() => setSearchParams({})} sx={{ mr: 1 }}>
              <ArrowBackIcon fontSize="small" />
            </IconButton>
          )}
          <Avatar src={chatHead?.data?.imgUrl} sx={{ mr: 2, width: isMobile ? 32 : 40, height: isMobile ? 32 : 40 }} />
          <Typography sx={{ fontWeight: 600, fontSize: isMobile ? 13 : 14 }}>
            {chatHead?.data?.name}
          </Typography>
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
          bgcolor: '#fff',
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
      <Box sx={{ p: isMobile ? 1 : 2, borderTop: '1px solid #ddd', display: 'flex', alignItems: 'center' }}>
        <TextField
          variant="outlined"
          placeholder="Type your message here…"
          fullWidth
          size="small"
          sx={{ mr: 2 }}
          value={message}
          onChange={e => setMessage(e.target.value)}
          onKeyPress={e => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              sendMessageClick();
            }
          }}
        />
        <Button
          onClick={sendMessageClick}
          variant="contained"
          color="primary"
          endIcon={<SendIcon fontSize={isMobile ? 'small' : 'medium'} />}
          sx={{ minWidth: isMobile ? 32 : 40, px: isMobile ? 1 : 2 }}
        >
          Send
        </Button>
      </Box>
    </Box>
  );
};

export default ChatWindow;