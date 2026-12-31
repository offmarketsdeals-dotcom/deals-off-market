import React, { useEffect, useState, useRef, useCallback } from 'react';
import {
  Box, Typography, Avatar, IconButton,
  TextField, Button, useMediaQuery, CircularProgress,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import SendIcon from '@mui/icons-material/Send';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ScheduleIcon from '@mui/icons-material/Schedule';
import CheckIcon from '@mui/icons-material/Check';
import DoneAllIcon from '@mui/icons-material/DoneAll';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import CloseIcon from '@mui/icons-material/Close';
import ForumOutlinedIcon from '@mui/icons-material/ForumOutlined';
import { useSearchParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { isPageUnfocused, playMessageSound } from '../../utils/messageSound';
import { useQuery, useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiService from '../../api/api_service';
import { useApp } from '../../context/AppContext';
import { useSocket } from '../../context/SocketContext';

const LIMIT = 30;
// How many px from the top edge trigger a fetch
const SCROLL_THRESHOLD = 80;
const GOLD = '#B68A37';

// Uniform dark avatars with gold initials — brand-consistent, no rainbow tones.
const AVATAR_BG = '#F6E9D2';
const AVATAR_GOLD = '#A67C2E';
const initials = (name) =>
  (name || 'A').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('') || 'A';

// Human day label for the centered date separators (Today / Yesterday / Mon DD).
const dayKey = (ts) => new Date(ts).toDateString();
const dayLabel = (ts) => {
  const d = new Date(ts);
  const today = new Date();
  const yest = new Date(); yest.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === yest.toDateString()) return 'Yesterday';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: d.getFullYear() === today.getFullYear() ? undefined : 'numeric' });
};

// Turn raw URLs and email addresses inside a chat message into clickable links
// so the recipient can tap them (client request). Everything else stays plain
// text. URLs open in a new tab; emails open the mail client (mailto:).
const LINK_RE = /((?:https?:\/\/|www\.)[^\s]+)|([^\s@]+@[^\s@]+\.[^\s@]+)/gi;
const TRAILING = /[.,!?;:)\]}'"]+$/;
const renderWithLinks = (text, color = '#B68A37') => {
  if (!text || typeof text !== 'string') return text;
  const nodes = [];
  let last = 0;
  let m;
  LINK_RE.lastIndex = 0;
  const linkStyle = { color, textDecoration: 'underline', wordBreak: 'break-all', fontWeight: 600 };
  while ((m = LINK_RE.exec(text)) !== null) {
    const [full, url, email] = m;
    if (m.index > last) nodes.push(text.slice(last, m.index));
    // Don't swallow trailing sentence punctuation into the link.
    const raw = url || email;
    const clean = raw.replace(TRAILING, '');
    const trailing = raw.slice(clean.length);
    if (url) {
      const href = clean.startsWith('http') ? clean : `https://${clean}`;
      nodes.push(
        <a key={`k-${m.index}`} href={href} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} style={linkStyle}>{clean}</a>
      );
    } else {
      nodes.push(
        <a key={`k-${m.index}`} href={`mailto:${clean}`} onClick={(e) => e.stopPropagation()} style={linkStyle}>{clean}</a>
      );
    }
    if (trailing) nodes.push(trailing);
    last = m.index + full.length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
};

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
  // Re-arm the jump-to-bottom whenever a different chat is opened.
  useEffect(() => { isFirstLoad.current = true; }, [chatId]);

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
    dataUpdatedAt,
  } = useInfiniteQuery({
    queryKey: ['messages', chatId],
    queryFn: ({ pageParam = 1 }) => apiService.getMessages(chatId, pageParam, LIMIT),
    enabled: !!chatId,
    retry: false,
    // Live updates are handled by the fast delta poll below (the API is
    // serverless, so no WebSockets); the full list only refetches on focus.
    getNextPageParam: (lastPage, allPages) =>
      lastPage.data?.length === LIMIT ? allPages.length + 1 : undefined,
  });

  // ─── Fast delta polling (WhatsApp-style) ──────────────────────────────────
  // Every ~1.5s while the tab is visible, ask only for messages that are new or
  // changed (read receipts) since the newest one we hold, and merge them in.
  const mergeDelta = useCallback((incoming) => {
    queryClient.setQueryData(['messages', chatId], (old) => {
      if (!old || !incoming.length) return old;
      const known = new Set(old.pages.flatMap((pg) => pg.data.map((m) => m._id)));
      const byId = new Map(incoming.map((m) => [m._id, m]));
      const pages = old.pages.map((pg, i) => ({
        ...pg,
        // Zero the "just read" meta so the unread sync effect never double-counts.
        meta: i === 0 ? 0 : pg.meta,
        data: pg.data
          .filter((m) => !(m.isDelivered === false && incoming.some((n) => n.content === m.content && n.user === m.user && !known.has(n._id))))
          .map((m) => (byId.has(m._id) ? { ...m, ...byId.get(m._id), isDelivered: true } : m)),
      }));
      const fresh = incoming.filter((m) => !known.has(m._id));
      if (fresh.length) {
        pages[0] = { ...pages[0], data: [...fresh, ...pages[0].data].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)) };
      }
      return { ...old, pages };
    });
  }, [queryClient, chatId]);

  useEffect(() => {
    if (!chatId || chatSocket) return undefined;
    let stopped = false;
    let timer = null;
    let inFlight = false;

    const tick = async () => {
      if (stopped) return;
      if (!inFlight) {
        const cached = queryClient.getQueryData(['messages', chatId]);
        const all = cached?.pages?.flatMap((pg) => pg.data) || [];
        const stamps = all.filter((m) => m.isDelivered !== false && m.updatedAt).map((m) => m.updatedAt);
        if (stamps.length) {
          const after = stamps.reduce((a, b) => (new Date(a) > new Date(b) ? a : b));
          inFlight = true;
          try {
            const res = await apiService.getMessages(chatId, 1, LIMIT, after);
            const incoming = res?.data || [];
            if (!stopped && incoming.length) {
              mergeDelta(incoming);
              if (isPageUnfocused() && incoming.some((m) => m.user !== authState.user?._id && m.isRead === false)) playMessageSound();
              const justRead = Number(res?.meta) || 0;
              if (justRead > 0) {
                queryClient.setQueryData(['chats'], (old) => old && ({
                  ...old,
                  pages: old.pages.map((pg) => ({
                    ...pg,
                    data: pg.data.map((c) => (c._id === chatId ? { ...c, unreadCount: Math.max(0, (c.unreadCount || 0) - justRead) } : c)),
                  })),
                }));
              }
              queryClient.invalidateQueries({ queryKey: ['chats'] });
              queryClient.invalidateQueries({ queryKey: ['nav-chats-unread'] });
            }
          } catch (_) {
            /* transient network error: the next tick retries */
          } finally {
            inFlight = false;
          }
        }
      }
      if (!stopped) timer = setTimeout(tick, document.visibilityState === 'visible' ? 1500 : 5000);
    };

    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        clearTimeout(timer);
        tick();
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', onVisible);
    timer = setTimeout(tick, 1500);
    return () => {
      stopped = true;
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', onVisible);
    };
  }, [chatId, chatSocket, queryClient, mergeDelta]);

  // Flatten pages: page[0] = newest, page[1] = older, etc.
  // We render them reversed (oldest → newest top → bottom).
  const messages = data?.pages?.flatMap(page => page.data) || [];

  // ─── Unread count sync ─────────────────────────────────────────────────────

  // Runs once per completed fetch (dataUpdatedAt), NOT on every render, so the
  // badge can never be decremented repeatedly while the user types.
  useEffect(() => {
    const justRead = Number(data?.pages?.[0]?.meta) || 0;
    if (!dataUpdatedAt || justRead <= 0) return;
    queryClient.setQueryData(['chats'], old => {
      if (!old) return old;
      return {
        ...old,
        pages: old.pages.map(page => ({
          ...page,
          data: page.data.map(chat =>
            chat._id === chatId
              ? { ...chat, unreadCount: Math.max(0, (chat.unreadCount || 0) - justRead) }
              : chat
          ),
        })),
      };
    });
    queryClient.invalidateQueries({ queryKey: ['nav-chats-unread'] });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataUpdatedAt, chatId]);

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
    // Replace the optimistic message with the saved one (clears the pending clock).
    onSuccess: (res, { tmpId }) => {
      const saved = res?.data;
      if (saved && saved._id) {
        queryClient.setQueryData(['messages', chatId], (old) => old && ({
          ...old,
          pages: old.pages.map((pg) => ({
            ...pg,
            data: pg.data.map((m) => (m._id === tmpId ? { ...saved, isDelivered: true } : m)),
          })),
        }));
      } else {
        queryClient.invalidateQueries({ queryKey: ['messages', chatId] });
      }
      queryClient.invalidateQueries({ queryKey: ['chats'] });
    },
    // Roll back and tell the user: a failed send must not look sent.
    onError: (err, _vars, context) => {
      if (context?.previousMessages !== undefined) {
        queryClient.setQueryData(['messages', chatId], context.previousMessages);
      } else {
        queryClient.invalidateQueries({ queryKey: ['messages', chatId] });
      }
      toast.error(err?.message || 'Message could not be sent. Please try again.');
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
    const mine = msg.user === authState.user._id;
    const isOffer = /^Offer Inquiry\b/.test(msg.content || '');
    const body = isOffer ? msg.content.replace(/^Offer Inquiry\s*/, '') : msg.content;

    return (
      <Box key={msg._id} sx={{ display: 'flex', justifyContent: mine ? 'flex-end' : 'flex-start', mb: 1.75 }}>
        <Box sx={{
          maxWidth: isMobile ? '86%' : '78%', minWidth: isMobile ? 90 : 120, px: 2, py: 1.5, borderRadius: '16px',
          bgcolor: mine ? '#FBF3DF' : '#fff', color: '#1D2939', border: '1px solid', borderColor: mine ? '#F3E6C4' : '#EEEDE9',
          boxShadow: mine ? 'none' : '0 1px 2px rgba(16,24,40,0.04)',
        }}>
          {isOffer && (
            <Box sx={{ display: 'inline-block', mb: 0.75, px: 1.1, py: 0.25, borderRadius: 999, bgcolor: '#FBF3DF', border: '1px solid #EBDDBE', fontSize: 11.5, fontWeight: 700 }}>Offer Inquiry</Box>
          )}
          <div style={{ whiteSpace: 'pre-line', fontSize: isMobile ? 13 : 14, lineHeight: 1.55, wordBreak: 'break-word' }}>
            {renderWithLinks(body, mine ? '#8A6A1F' : '#B68A37')}
          </div>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: mine ? 'flex-end' : 'flex-start', gap: 0.4, mt: 0.5 }}>
            <Typography sx={{ fontSize: 10.5, color: '#7C786E' }}>{timeString}</Typography>
            {mine && (msg.isDelivered === false ? (
              <ScheduleIcon sx={{ fontSize: 12.5, color: '#98A2B3' }} />
            ) : msg.isRead ? (
              <DoneAllIcon sx={{ fontSize: 13, color: '#B68A37' }} />
            ) : (
              <CheckIcon sx={{ fontSize: 13, color: '#98A2B3' }} />
            ))}
          </Box>
        </Box>
      </Box>
    );
  };

  // Centered date separator chip (Today / Yesterday / date).
  const renderDateChip = (ts, key) => (
    <Box key={key} sx={{ display: 'flex', justifyContent: 'center', my: 1.5, flexShrink: 0 }}>
      <Typography sx={{ px: 1.75, py: 0.4, bgcolor: '#fff', border: '1px solid #EEEDE9', borderRadius: 999, color: '#475467', fontSize: 12, fontWeight: 600 }}>
        {dayLabel(ts)}
      </Typography>
    </Box>
  );

  // Only used to word the empty state.
  const { data: recentChatsData } = useQuery({
    queryKey: ['chats-recent'],
    queryFn: () => apiService.getChats(1),
    enabled: !chatId,
    retry: false,
  });

  // ─── Early returns ─────────────────────────────────────────────────────────

  if (isLoading) {
    return (
      <Box sx={{ flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: '#fff', borderRadius: 2 }}>
        <Typography variant="h6" color="text.secondary">Loading…</Typography>
      </Box>
    );
  }

  if (!chatId || isError) {
    const none = recentChatsData && !recentChatsData.data?.length;
    return (
      <Box sx={{ flexGrow: 1, minWidth: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', p: 3 }}>
        <Box sx={{ width: 68, height: 68, borderRadius: '50%', bgcolor: '#FBF6E9', border: '1px solid #EBDDBE', display: 'grid', placeItems: 'center', mb: 2.5 }}>
          <ForumOutlinedIcon sx={{ fontSize: 30, color: GOLD }} />
        </Box>
        <Typography sx={{ fontWeight: 800, fontSize: { xs: 19, md: 24 }, color: '#101828', letterSpacing: '-0.01em', mb: 0.75 }}>
          Your Conversations, All in One Place
        </Typography>
        <Typography sx={{ fontSize: 14, color: '#667085', maxWidth: 420, lineHeight: 1.55 }}>
          {none ? 'No conversations yet. Your messages will appear here.' : 'Select a conversation to read and reply to your messages.'}
        </Typography>
      </Box>
    );
  }

  const property = chatHead?.data?.property && typeof chatHead.data.property === 'object' ? chatHead.data.property : null;
  const subtitle = property
    ? [property.location?.address?.streetAddress || property.title, property.price ? `$${property.price.toLocaleString()}` : null].filter(Boolean).join(' · ')
    : '';

  // ─── Render ────────────────────────────────────────────────────────────────

  return (
    <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', bgcolor: '#fff', height: isMobile ? '100%' : 'auto', overflow: 'hidden', minWidth: 0 }}>
      {/* Header */}
      <Box sx={{ px: isMobile ? 1.25 : 2.25, py: 1.5, borderBottom: '1px solid #ECEEF2', display: 'flex', alignItems: 'center', gap: 1.25 }}>
        {isMobile && (
          <IconButton onClick={() => setSearchParams({})} sx={{ ml: -0.5 }} aria-label="Back to conversations">
            <ArrowBackIcon fontSize="small" />
          </IconButton>
        )}
        <Avatar src={chatHead?.data?.imgUrl} sx={{ width: isMobile ? 36 : 42, height: isMobile ? 36 : 42, bgcolor: AVATAR_BG, color: AVATAR_GOLD, fontWeight: 700, fontSize: 14 }}>
          {initials(chatHead?.data?.name)}
        </Avatar>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography sx={{ fontWeight: 800, fontSize: isMobile ? 14.5 : 16, color: '#101828', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {chatHead?.data?.name}
          </Typography>
          {subtitle && <Typography sx={{ fontSize: 12, color: '#667085', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{subtitle}</Typography>}
          {(chatHead?.data?.email || chatHead?.data?.phone) && (
            <Box sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 1.5, rowGap: 0.25, mt: 0.25, fontSize: 12, wordBreak: 'break-all' }}>
              {chatHead?.data?.email && <Box component="a" href={`mailto:${chatHead.data.email}`} sx={{ color: '#7B5A1F', fontWeight: 700 }}>{chatHead?.data?.email}</Box>}
              {chatHead?.data?.phone && <Box component="a" href={`tel:${chatHead.data.phone}`} sx={{ color: '#7B5A1F', fontWeight: 700 }}>{chatHead?.data?.phone}</Box>}
            </Box>
          )}
        </Box>
        {property?._id && (
          <Button
            onClick={() => navigate(`/property/${property._id}`)}
            endIcon={!isMobile ? <OpenInNewIcon sx={{ fontSize: 15 }} /> : undefined}
            sx={{ flexShrink: 0, textTransform: 'none', fontWeight: 700, fontSize: 12.5, color: '#1D2939', border: '1px solid #EBDDBE', borderRadius: 999, px: isMobile ? 1.5 : 2, py: 0.6, minWidth: 0, '&:hover': { bgcolor: '#FBF6E9' } }}
          >
            {isMobile ? 'View' : 'View Property'}
          </Button>
        )}
        {!isMobile && (
          <IconButton onClick={() => setSearchParams({})} aria-label="Close conversation" sx={{ color: '#667085' }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        )}
      </Box>

      {/* ── Message list ───────────────────────────────────────────────────── */}
      <Box
        ref={scrollContainerRef}
        onScroll={handleScroll}
        sx={{
          flexGrow: 1,
          px: isMobile ? 1.5 : 3,
          pt: 1.5,
          pb: isMobile ? 1.5 : 2.5,
          overflowY: 'auto',
          bgcolor: '#FAF9F6',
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

        {/* Initial loading skeleton */}
        {messagesLoading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', gap: 1 }}>
            <CircularProgress size={22} thickness={4} />
            <Typography variant="body2" color="text.secondary">Loading messages…</Typography>
          </Box>
        )}

        {/* Messages – stored newest-first; reverse to oldest→newest and
            interleave centered date separators when the day changes. */}
        {!messagesLoading && (() => {
          const ordered = [...messages].reverse();
          let lastDay = null;
          const out = [];
          ordered.forEach((msg) => {
            const k = dayKey(msg.createdAt);
            if (k !== lastDay) {
              lastDay = k;
              out.push(renderDateChip(msg.createdAt, `day-${k}-${msg._id}`));
            }
            out.push(renderMessage(msg));
          });
          return out;
        })()}

        {/* Invisible anchor at the bottom */}
        <div ref={messagesEndRef} />
      </Box>

      {/* Input bar */}
      <Box sx={{ p: isMobile ? 1.25 : 2, borderTop: '1px solid #ECEEF2', display: 'flex', alignItems: 'center', gap: 1.25, bgcolor: '#fff' }}>
        <TextField
          variant="outlined"
          placeholder={chatHead?.data?.name ? `Type a message to ${chatHead.data.name}...` : 'Type your message...'}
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
          sx={{ '& .MuiOutlinedInput-root': { borderRadius: 999, bgcolor: '#F6F5F2', px: 0.75, '& fieldset': { borderColor: 'transparent' }, '&:hover fieldset': { borderColor: '#D5D3CC' }, '&.Mui-focused fieldset': { borderColor: GOLD } } }}
        />
        <Button
          onClick={sendMessageClick}
          disabled={message.trim() === ''}
          endIcon={<SendIcon sx={{ fontSize: 17 }} />}
          sx={{
            background: 'linear-gradient(90deg, #B88932 0%, #D9B65E 25%, #F5DF9B 50%, #D9B65E 75%, #B88932 100%)', color: '#161616', height: 40, px: 2.75, flexShrink: 0, borderRadius: 999, textTransform: 'none', fontWeight: 700, fontSize: '0.9rem',
            '&:hover': { bgcolor: '#A68200' },
            '&.Mui-disabled': { bgcolor: '#E1CA9D', color: '#fff' },
          }}
        >
          Send
        </Button>
      </Box>
    </Box>
  );
};

export default ChatWindow;