import React, { useEffect, useState, useRef, useCallback } from 'react';
import {
  Box, Typography, Avatar, IconButton, Menu, MenuItem,
  TextField, Button, useMediaQuery, CircularProgress,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import SendIcon from '@mui/icons-material/Send';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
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
import LockIcon from '@mui/icons-material/Lock';
import { useSearchParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { isPageUnfocused, playMessageSound } from '../../utils/messageSound';
import { useQuery, useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiService from '../../api/api_service';
import { useApp } from '../../context/AppContext';
import { useSocket } from '../../context/SocketContext';
import timeAgo from '../../utils/time-ago';

const LIMIT = 30;
// How many px from the top edge trigger a fetch
const SCROLL_THRESHOLD = 80;
const GOLD = '#C49A00';
// Outgoing (seller) bubble — dark charcoal per the approved reference design.
const CHARCOAL = '#23262E';

// Uniform dark avatars with gold initials — brand-consistent, no rainbow tones.
const AVATAR_BG = '#23262E';
const AVATAR_GOLD = '#EFD58A';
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
  const [menuAnchor, setMenuAnchor] = useState(null);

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

  const avatarTone = AVATAR_BG;

  const renderMessage = (msg) => {
    const timeString = new Date(msg.createdAt).toLocaleTimeString([], {
      hour: '2-digit', minute: '2-digit', hour12: true,
    });

    if (msg.user === authState.user._id) {
      // Outgoing (seller) — dark charcoal bubble; time + tick INSIDE the bubble
      // at the bottom-right (reference design), gold double-tick when read.
      return (
        <Box key={msg._id} sx={{ display: 'flex', justifyContent: 'flex-end', mb: 1.25 }}>
          <Box sx={{
            maxWidth: '74%', minWidth: isMobile ? 70 : 96,
            px: 1.6, py: 1.05,
            bgcolor: CHARCOAL, color: '#fff',
            borderRadius: '12px 12px 4px 12px',
            boxShadow: '0 6px 16px -10px rgba(15,23,42,0.55)',
          }}>
            <div style={{ whiteSpace: 'pre-line', fontSize: isMobile ? 13 : 14, lineHeight: 1.5, wordBreak: 'break-word' }}>
              {renderWithLinks(msg.content, '#EFD58A')}
            </div>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 0.4, mt: 0.35 }}>
              <Typography sx={{ fontSize: isMobile ? 9.5 : 10, color: 'rgba(255,255,255,0.55)' }}>{timeString}</Typography>
              {msg.isDelivered === false ? (
                <ScheduleIcon sx={{ fontSize: 12.5, color: 'rgba(255,255,255,0.5)' }} />
              ) : msg.isRead ? (
                <DoneAllIcon sx={{ fontSize: 13, color: '#E6C15A' }} />
              ) : (
                <CheckIcon sx={{ fontSize: 13, color: 'rgba(255,255,255,0.55)' }} />
              )}
            </Box>
          </Box>
        </Box>
      );
    }

    // Incoming (buyer) — light bubble with avatar; time muted below-left.
    return (
      <Box key={msg._id} sx={{ display: 'flex', alignItems: 'flex-end', gap: 1, mb: 1.25 }}>
        <Avatar
          src={chatHead?.data?.imgUrl}
          sx={{ width: isMobile ? 26 : 30, height: isMobile ? 26 : 30, bgcolor: avatarTone, color: AVATAR_GOLD, fontSize: 12, fontWeight: 700, flexShrink: 0 }}
        >
          {initials(chatHead?.data?.name)}
        </Avatar>
        <Box sx={{ maxWidth: '74%', minWidth: isMobile ? 70 : 96 }}>
          <Box sx={{
            px: 1.6, py: 1.05,
            bgcolor: '#fff', color: '#1D2939', border: '1px solid #ECEEF2',
            borderRadius: '12px 12px 12px 4px',
            boxShadow: '0 1px 2px rgba(16,24,40,0.04)',
          }}>
            <div style={{ whiteSpace: 'pre-line', fontSize: isMobile ? 13 : 14, lineHeight: 1.5, wordBreak: 'break-word' }}>
              {renderWithLinks(msg.content, '#B68A37')}
            </div>
          </Box>
          <Typography sx={{ fontSize: isMobile ? 9.5 : 10.5, color: '#98A2B3', mt: 0.35, pl: 0.5 }}>{timeString}</Typography>
        </Box>
      </Box>
    );
  };

  // Centered date separator chip (Today / Yesterday / date).
  const renderDateChip = (ts, key) => (
    <Box key={key} sx={{ display: 'flex', justifyContent: 'center', my: 1.5 }}>
      <Typography sx={{ px: 1.5, py: 0.4, bgcolor: '#EEF0F3', borderRadius: 999, color: '#667085', fontSize: 11, fontWeight: 700 }}>
        {dayLabel(ts)}
      </Typography>
    </Box>
  );

  // ─── Dashboard stats (for empty state) ──────────────────────────────────

  // Always enabled (not just on the empty state) so we know whether the user is
  // a seller in the active-conversation view too — the seller-only "View Buyer
  // Activity" banner is hidden for buyers. property-stats is app-cached.
  const { data: dashStats, isLoading: dashStatsLoading } = useQuery({
    queryKey: ['property-stats'],
    queryFn: () => apiService.getPropertyStats(),
    staleTime: 60_000,
    retry: false,
  });
  const dStats = dashStats?.data || {};
  // A user becomes a seller once they post their first property (client spec).
  const isSellerUser = (dStats.totalProperties || 0) > 0;

  // Recent conversations for the empty-state dashboard's "Recent Messages" list.
  // Separate key from RecentChatsSidebar's infinite ['chats'] query (diff shape).
  const { data: recentChatsData } = useQuery({
    queryKey: ['chats-recent'],
    queryFn: () => apiService.getChats(1),
    enabled: !chatId,
    retry: false,
  });
  const recentChats = recentChatsData?.data || [];

  // Subscription gate — Basic (non-subscribed) sellers must NOT see the actual
  // QUICK OVERVIEW numbers (client direction: "if he is not subscribed, he can't
  // see the number"). Same check used across the app (MyProperties / SellerCard).
  const { data: subData } = useQuery({
    queryKey: ['my-subscription'],
    queryFn: () => apiService.getMySubscription(),
    staleTime: 300_000,
    enabled: !chatId,
    retry: false,
  });
  const isSubscribed = !!subData?.data?.current?.autoEmailEnabled;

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
    // The seller performance dashboard below is seller-only — it appears only
    // after the user posts their first property (client spec). Buyers get a
    // simple "select a conversation" placeholder instead. The conversations
    // list on the left stays for everyone (separate component).

    // Wait for stats before deciding so a seller never flashes the buyer
    // placeholder (property-stats is app-cached, so this is usually instant).
    if (dashStatsLoading) {
      return (
        <Box sx={{ flexGrow: 1, minWidth: 0, bgcolor: '#F5F6F8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <CircularProgress size={26} sx={{ color: GOLD }} />
        </Box>
      );
    }

    if (!isSellerUser) {
      return (
        <Box sx={{ flexGrow: 1, minWidth: 0, bgcolor: '#F5F6F8', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', p: 3 }}>
          <Box sx={{ width: 66, height: 66, borderRadius: '50%', bgcolor: '#fff', border: '1px solid #ECEEF2', display: 'grid', placeItems: 'center', mb: 2, boxShadow: '0 1px 2px rgba(16,24,40,0.04)' }}>
            <ChatBubbleOutlineIcon sx={{ fontSize: 30, color: GOLD }} />
          </Box>
          <Typography sx={{ fontWeight: 800, fontSize: 18, color: '#101828', mb: 0.6 }}>
            {recentChats.length > 0 ? 'Select a conversation' : 'No conversations yet'}
          </Typography>
          <Typography sx={{ fontSize: 13.5, color: '#667085', maxWidth: 360, lineHeight: 1.55 }}>
            {recentChats.length > 0
              ? 'Choose a conversation from the list to continue chatting with sellers.'
              : 'When you message a seller about a property, your conversations will appear here.'}
          </Typography>
        </Box>
      );
    }

    const unreadTotal = recentChats.reduce((s, c) => s + (c.unreadCount || 0), 0);
    const todayViews = dStats.dailyViews?.totalViews ?? 0;
    // Subtitles only ever show REAL figures — no fabricated trend percentages.
    const statCards = [
      { label: 'Total Views', value: dStats.totalViews ?? 0, icon: <VisibilityIcon />, color: '#2563EB', bg: '#E7EEFE', sub: todayViews > 0 ? `+${todayViews} today` : null },
      { label: 'Active Listings', value: dStats.totalProperties ?? 0, icon: <HomeWorkIcon />, color: '#059669', bg: '#D6F5E6' },
      { label: 'Conversations', value: recentChats.length, icon: <ChatBubbleOutlineIcon />, color: '#7C3AED', bg: '#F1E8FF', sub: unreadTotal > 0 ? `${unreadTotal} unread` : null },
      { label: "Today's Views", value: todayViews, icon: <TrendingUpIcon />, color: '#D97706', bg: '#FEF1CF' },
    ];
    const topDeals = dStats.topViewedProperties || [];

    // The 4 stat cards as a single element so it can be rendered both as the
    // real (subscribed) grid and as the blurred ghost behind the Premium lock.
    const statGridEl = (
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' }, gap: 1.75 }}>
        {statCards.map((s) => (
          <Box key={s.label} sx={{
            p: 2, borderRadius: 3, border: '1px solid #ECEEF2', bgcolor: '#fff',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1,
            boxShadow: '0 1px 2px rgba(16,24,40,0.04), 0 12px 28px -22px rgba(16,24,40,0.2)',
          }}>
            <Box>
              <Typography sx={{ fontWeight: 800, fontSize: 26, lineHeight: 1, color: '#0F172A' }}>{s.value}</Typography>
              <Typography sx={{ fontSize: 11.5, color: '#667085', mt: 0.6, fontWeight: 500 }}>{s.label}</Typography>
              {s.sub && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.3, mt: 0.5 }}>
                  <TrendingUpIcon sx={{ fontSize: 13, color: '#059669' }} />
                  <Typography sx={{ fontSize: 11, color: '#059669', fontWeight: 700 }}>{s.sub}</Typography>
                </Box>
              )}
            </Box>
            <Box sx={{ width: 42, height: 42, borderRadius: 2, bgcolor: s.bg, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {React.cloneElement(s.icon, { sx: { fontSize: 22, color: s.color } })}
            </Box>
          </Box>
        ))}
      </Box>
    );

    return (
      <Box sx={{
        flexGrow: 1, minWidth: 0, bgcolor: '#F5F6F8', overflowY: 'auto',
        p: { xs: 2, sm: 3 },
      }}>
        {/* Welcome banner — light premium card with a luxury property photo */}
        <Box sx={{
          position: 'relative', overflow: 'hidden', borderRadius: 3, mb: 2.5,
          minHeight: { xs: 150, sm: 180 },
          display: 'flex', alignItems: 'center',
          backgroundColor: '#fff',
          border: '1px solid #ECEEF2',
          // Property photo on the right; white gradient keeps left text crisp.
          backgroundImage: `
            linear-gradient(100deg, #FFFFFF 0%, rgba(255,255,255,0.96) 40%, rgba(255,255,255,0.55) 64%, rgba(255,255,255,0.05) 100%),
            url('https://images.unsplash.com/photo-1613490493576-7fde63acd811?q=80&w=1600&auto=format&fit=crop')
          `,
          backgroundSize: 'cover',
          backgroundPosition: 'center right',
        }}>
          {/* gold accent tab, top-left */}
          <Box sx={{ position: 'absolute', top: 0, left: 0, width: 54, height: 4, borderRadius: '0 0 4px 0', background: 'linear-gradient(90deg, #EFD58A, #B68A37)' }} />
          <Box sx={{ position: 'relative', p: { xs: 2.5, sm: 3.5 }, maxWidth: 560 }}>
            <Typography sx={{ fontWeight: 800, fontSize: { xs: 22, sm: 28 }, color: '#161616', letterSpacing: '-0.02em' }}>
              Welcome back, {firstName} 👋
            </Typography>
            <Typography sx={{ fontSize: 14, color: '#475467', mt: 0.75, maxWidth: 420 }}>
              {recentChats.length > 0
                ? `You have ${recentChats.length} active conversation${recentChats.length === 1 ? '' : 's'}${unreadTotal > 0 ? ` and ${unreadTotal} buyer${unreadTotal === 1 ? '' : 's'} waiting for a response.` : '.'}`
                : 'Select a conversation on the left to reply to your buyers.'}
            </Typography>
            {recentChats.length > 0 && (
              <Button
                // Opens the most recent conversation so the click has a clear
                // effect (the desktop list is already visible on the left, so
                // the old scroll-to-section did nothing visible).
                onClick={() => setSearchParams({ chatId: recentChats[0]._id })}
                endIcon={<ArrowForwardIcon />}
                sx={{
                  mt: 2, textTransform: 'none', fontWeight: 800, fontSize: 13.5,
                  color: '#1B1408', borderRadius: 999, px: 2.5, py: 1,
                  background: 'linear-gradient(135deg, #EFD58A 0%, #B68A37 100%)',
                  boxShadow: '0 10px 24px -10px rgba(182,138,55,0.6)',
                  '&:hover': { background: 'linear-gradient(135deg, #F2DC92 0%, #A87E2E 100%)' },
                }}
              >
                View Conversations
              </Button>
            )}
          </Box>
        </Box>

        {/* Quick Overview — 4 stat cards. Premium-gated: Basic (non-subscribed)
            sellers see the real grid blurred behind a dark gold lock overlay so
            they "feel it but it's locked" (client: "if he is not subscribed he
            can't see the number"). Same upsell language/aesthetic as elsewhere. */}
        <Typography sx={{ fontWeight: 800, fontSize: 11, letterSpacing: '0.06em', color: '#98A2B3', mb: 1.25 }}>
          QUICK OVERVIEW
        </Typography>
        {isSubscribed ? (
          <Box sx={{ mb: 3 }}>{statGridEl}</Box>
        ) : (
          // Basic (non-subscribed) sellers: the REAL stat grid is rendered but
          // blurred behind a frosted lock overlay — same "blur the real content"
          // treatment used on the property Exposure Report page (client: blur it
          // here just like we did on the report page).
          <Box sx={{ position: 'relative', borderRadius: 3, overflow: 'hidden', mb: 3, minHeight: { xs: 215, sm: 185 } }}>
            {/* Real numbers, lightly blurred so they read as frosted-out but
                you can still feel there are numbers underneath */}
            <Box aria-hidden sx={{ filter: 'blur(4.5px)', opacity: 0.7, pointerEvents: 'none', userSelect: 'none' }}>
              {statGridEl}
            </Box>
            {/* Lock overlay on top of the blurred numbers. Veil fades toward the
                bottom so the blurred numbers peek through there ("feel it"). */}
            <Box sx={{
              position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center', textAlign: 'center',
              p: { xs: 2, sm: 2.5 },
              background: 'linear-gradient(180deg, rgba(247,243,233,0.78) 0%, rgba(247,243,233,0.60) 55%, rgba(247,243,233,0.22) 100%)',
            }}>
              <Box sx={{ display: 'grid', placeItems: 'center', mb: 1, color: '#7B5A1F' }}>
                <LockIcon sx={{ fontSize: 26 }} />
              </Box>
              <Typography sx={{ fontWeight: 800, fontSize: { xs: 15.5, sm: 17 }, color: '#161616', mb: 0.4 }}>
                Unlock your performance stats
              </Typography>
              <Typography sx={{ fontSize: 12.5, color: '#7C786E', maxWidth: 460, mb: 1.75, lineHeight: 1.5 }}>
                Upgrade to Premium to see your total views, active listings, conversations and daily activity.
              </Typography>
              <Button
                onClick={() => navigate('/user/subscription')}
                sx={{
                  textTransform: 'none', fontWeight: 800, fontSize: 13.5, color: '#1B1408',
                  background: 'linear-gradient(135deg, #B88B38 0%, #F1D98F 50%, #B88B38 100%)',
                  borderRadius: '10px', px: 3, py: 1, border: '1px solid rgba(184,139,56,0.7)',
                  boxShadow: '0 10px 22px -10px rgba(143,100,30,0.55)',
                  '&:hover': { background: 'linear-gradient(135deg, #B88B38 0%, #F1D98F 50%, #B88B38 100%)', transform: 'translateY(-1px)' },
                }}
              >
                Upgrade to Premium
              </Button>
            </Box>
          </Box>
        )}

        {/* Two columns: Recent Activity + Top Properties */}
        <Box id="dash-recent" sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1.4fr 1fr' }, gap: 2, mb: 3, scrollMarginTop: 16 }}>
          {/* Recent Activity */}
          <Box sx={{ bgcolor: '#fff', borderRadius: 3, border: '1px solid #ECEEF2', overflow: 'hidden' }}>
            <Box sx={{ px: 2.25, py: 1.75, borderBottom: '1px solid #F1F2F4', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box sx={{ width: 26, height: 26, borderRadius: 1.25, bgcolor: '#EEF0FF', color: '#6366F1', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><MailOutlineIcon sx={{ fontSize: 16 }} /></Box>
                <Typography sx={{ fontWeight: 700, fontSize: 14.5, color: '#111827' }}>Recent Activity</Typography>
              </Box>
              {recentChats.length > 0 && (
                <Typography onClick={() => setSearchParams({ chatId: recentChats[0]._id })} sx={{ fontSize: 12, fontWeight: 700, color: GOLD, cursor: 'pointer', '&:hover': { textDecoration: 'underline' } }}>View all</Typography>
              )}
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
                    {/* Activity-type icon (these are conversations → message icon) */}
                    <Box sx={{
                      width: 40, height: 40, borderRadius: '50%', flexShrink: 0,
                      bgcolor: '#FBF3DC', color: '#B68A37',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <ChatBubbleOutlineIcon sx={{ fontSize: 19 }} />
                    </Box>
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
            <Box sx={{ px: 2.25, py: 1.75, borderBottom: '1px solid #F1F2F4', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box sx={{ width: 26, height: 26, borderRadius: 1.25, bgcolor: '#FEF3C7', color: '#B45309', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><EmojiEventsIcon sx={{ fontSize: 16 }} /></Box>
                <Typography sx={{ fontWeight: 700, fontSize: 14.5, color: '#111827' }}>Top Performing Properties</Typography>
              </Box>
              {topDeals.length > 0 && (
                <Typography onClick={() => navigate('/user/properties')} sx={{ fontSize: 12, fontWeight: 700, color: GOLD, cursor: 'pointer', '&:hover': { textDecoration: 'underline' } }}>View all</Typography>
              )}
            </Box>
            {topDeals.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 5, px: 2 }}>
                <HomeWorkIcon sx={{ fontSize: 36, color: '#E0E0E0', mb: 1 }} />
                <Typography sx={{ fontSize: 13, color: '#667085' }}>No property views yet.</Typography>
              </Box>
            ) : (
              topDeals.slice(0, 5).map((p, i) => {
                const thumb = p.images?.[p.mainPhotoIndex || 0] || p.images?.[0];
                return (
                <Box key={p._id || i}
                  onClick={() => navigate(`/property/${p._id}`)}
                  sx={{
                    display: 'flex', alignItems: 'center', gap: 1.25, px: 2.25, py: 1.4,
                    borderBottom: i < Math.min(topDeals.length, 5) - 1 ? '1px solid #F4F5F7' : 'none',
                    cursor: 'pointer', '&:hover': { bgcolor: '#FFFBEC' },
                  }}
                >
                  <Box sx={{ width: 22, height: 22, borderRadius: '50%', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 800, bgcolor: i === 0 ? '#FEF3C7' : '#F2F4F7', color: i === 0 ? '#B45309' : '#667085' }}>{i + 1}</Box>
                  {/* Property thumbnail — wider landscape crop, per reference */}
                  <Box sx={{
                    width: 68, height: 52, borderRadius: 2, flexShrink: 0, overflow: 'hidden',
                    bgcolor: '#F2F4F7', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    backgroundImage: thumb ? `url(${thumb})` : 'none', backgroundSize: 'cover', backgroundPosition: 'center',
                  }}>
                    {!thumb && <HomeWorkIcon sx={{ fontSize: 22, color: '#C0C6CF' }} />}
                  </Box>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography sx={{ fontSize: 13, fontWeight: 700, color: '#101828', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.title || 'Property'}</Typography>
                    {p.price && <Typography sx={{ fontSize: 11.5, color: GOLD, fontWeight: 700 }}>${p.price.toLocaleString()}</Typography>}
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.4, color: '#2563EB', flexShrink: 0 }}>
                    <VisibilityIcon sx={{ fontSize: 15 }} />
                    <Typography sx={{ fontSize: 13, fontWeight: 700 }}>{p.totalViews ?? 0}</Typography>
                  </Box>
                </Box>
                );
              })
            )}
          </Box>
        </Box>

        {/* CTA banner — light cream so the gold button stays consistent */}
        <Box sx={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap',
          borderRadius: 3, p: { xs: 2, sm: 2.5 },
          background: 'linear-gradient(120deg, #FBF6E9 0%, #F5ECD3 100%)',
          border: '1px solid #EAD9A8',
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box sx={{ width: 46, height: 46, borderRadius: 2, bgcolor: '#F3E4BD', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <AddBusinessIcon sx={{ fontSize: 24, color: '#B68A37' }} />
            </Box>
            <Box>
              <Typography sx={{ fontWeight: 800, fontSize: 16, color: '#1B1408' }}>Ready to connect with more active buyers?</Typography>
              <Typography sx={{ fontSize: 12.5, color: '#7C6A3E' }}>Post a new deal and reach buyers whose Buy Box matches.</Typography>
            </Box>
          </Box>
          <Button
            onClick={() => navigate('/user/post-property')}
            endIcon={<ArrowForwardIcon />}
            sx={{
              textTransform: 'none', fontWeight: 800, fontSize: 13.5,
              color: '#1B1408', borderRadius: 999, px: 2.5, py: 1, flexShrink: 0,
              background: 'linear-gradient(135deg, #EFD58A 0%, #B68A37 100%)',
              boxShadow: '0 10px 24px -10px rgba(182,138,55,0.6)',
              '&:hover': { background: 'linear-gradient(135deg, #F2DC92 0%, #A87E2E 100%)' },
            }}
          >
            Post a Property
          </Button>
        </Box>
      </Box>
    );
  }

  const property = chatHead?.data?.property;
  const firstName = (authState.user?.name || '').split(' ')[0] || 'there';

  // ─── Render ────────────────────────────────────────────────────────────────

  return (
    <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', bgcolor: '#fff', height: isMobile ? '100%' : 'auto', overflow: 'hidden', minWidth: 0 }}>
      {/* Welcome banner — black, persistent above the active conversation
          (desktop). Seller-only: it nudges to Buyer Activity (a seller page),
          so buyers don't see it — only after they post a property. */}
      {!isMobile && isSellerUser && (
        <Box sx={{
          m: 3, mb: 0, borderRadius: 3, px: 3, py: 2,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap',
          background: 'linear-gradient(120deg, #161616 0%, #23262E 100%)',
        }}>
          <Box>
            <Typography sx={{ fontWeight: 800, fontSize: 20, color: '#fff', letterSpacing: '-0.02em' }}>
              Welcome back, {firstName} 👋
            </Typography>
            <Typography sx={{ fontSize: 13, color: 'rgba(255,255,255,0.7)', mt: 0.4 }}>
              Stay on top of your conversations and close more deals.
            </Typography>
          </Box>
          <Button
            onClick={() => navigate('/user/buyer-activity')}
            endIcon={<ArrowForwardIcon />}
            sx={{
              textTransform: 'none', fontWeight: 800, fontSize: 13,
              color: '#1B1408', borderRadius: 999, px: 2.25, py: 0.9, flexShrink: 0,
              background: 'linear-gradient(135deg, #EFD58A 0%, #B68A37 100%)',
              boxShadow: '0 10px 24px -10px rgba(182,138,55,0.6)',
              '&:hover': { background: 'linear-gradient(135deg, #F2DC92 0%, #A87E2E 100%)' },
            }}
          >
            View Buyer Activity
          </Button>
        </Box>
      )}

      {/* Header */}
      <Box sx={{ px: 2.25, py: 1.5, borderBottom: '1px solid #ECEEF2', display: 'flex', alignItems: 'center', gap: 1.25 }}>
        {isMobile && (
          <IconButton onClick={() => setSearchParams({})} sx={{ ml: -1 }}>
            <ArrowBackIcon fontSize="small" />
          </IconButton>
        )}
        <Avatar src={chatHead?.data?.imgUrl} sx={{ width: isMobile ? 38 : 44, height: isMobile ? 38 : 44, bgcolor: avatarTone, color: AVATAR_GOLD, fontWeight: 700 }}>
          {initials(chatHead?.data?.name)}
        </Avatar>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography sx={{ fontWeight: 800, fontSize: isMobile ? 14.5 : 16, color: '#101828', letterSpacing: '-0.01em', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {chatHead?.data?.name}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6 }}>
            <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: '#10B981' }} />
            <Typography sx={{ fontSize: 11.5, color: '#667085', fontWeight: 500 }}>Active buyer · on-platform chat</Typography>
          </Box>
        </Box>
        <IconButton onClick={(e) => setMenuAnchor(e.currentTarget)} sx={{ color: '#98A2B3' }}>
          <MoreVertIcon fontSize="small" />
        </IconButton>
        <Menu
          anchorEl={menuAnchor}
          open={Boolean(menuAnchor)}
          onClose={() => setMenuAnchor(null)}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          slotProps={{ paper: { sx: { borderRadius: 2, minWidth: 180, boxShadow: '0 8px 24px -8px rgba(16,24,40,0.18)', border: '1px solid #ECEEF2' } } }}
        >
          <MenuItem
            disabled={!chatHead?.data?.property?._id}
            onClick={() => { setMenuAnchor(null); const pid = chatHead?.data?.property?._id; if (pid) navigate(`/property/${pid}`); }}
            sx={{ fontSize: 13, fontWeight: 600, gap: 1.25, py: 1 }}
          >
            <OpenInNewIcon sx={{ fontSize: 17, color: GOLD }} /> View Property
          </MenuItem>
        </Menu>
      </Box>

      {/* Pinned property card — clean white card with View Property action */}
      {property && typeof property === 'object' && (
        <Box sx={{
          mx: isMobile ? 1.5 : 3, mt: 2, mb: 0.5, p: 1.5,
          bgcolor: '#fff', borderRadius: 2.5, border: '1px solid #ECEEF2',
          boxShadow: '0 1px 2px rgba(16,24,40,0.04), 0 14px 30px -24px rgba(16,24,40,0.25)',
          display: 'flex', alignItems: 'center', gap: 1.75,
        }}>
          {property.images?.length > 0 ? (
            <Box
              component="img"
              src={property.images[property.mainPhotoIndex || 0]}
              alt={property.title || 'Property'}
              sx={{ width: isMobile ? 64 : 104, height: isMobile ? 64 : 76, objectFit: 'cover', borderRadius: 2, flexShrink: 0 }}
            />
          ) : (
            <Box sx={{ width: isMobile ? 64 : 104, height: isMobile ? 64 : 76, borderRadius: 2, bgcolor: '#F2F4F7', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <HomeWorkIcon sx={{ color: '#CBD2DC', fontSize: 28 }} />
            </Box>
          )}
          <Box sx={{ flexGrow: 1, minWidth: 0 }}>
            <Typography sx={{ fontWeight: 800, fontSize: isMobile ? 13 : 14.5, color: GOLD, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {property.title || 'Property Conversation'}
            </Typography>
            {property.location?.address && (
              <Typography sx={{ fontSize: isMobile ? 11 : 12.5, color: '#667085', mt: 0.25, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {property.location.address.streetAddress}, {property.location.address.city}
              </Typography>
            )}
            {property.price && (
              <Typography sx={{ fontWeight: 800, fontSize: isMobile ? 14 : 16, color: '#0F172A', mt: 0.25 }}>
                ${property.price.toLocaleString()}
              </Typography>
            )}
          </Box>
          {property._id && (
            <Button
              onClick={() => navigate(`/property/${property._id}`)}
              endIcon={!isMobile ? <OpenInNewIcon sx={{ fontSize: 15 }} /> : undefined}
              sx={{
                flexShrink: 0, textTransform: 'none', fontWeight: 700, fontSize: 12.5,
                color: GOLD, border: `1px solid ${GOLD}`, borderRadius: 2, px: isMobile ? 1.25 : 1.75, py: 0.7,
                '&:hover': { bgcolor: '#FFFBEC', borderColor: '#A68200' },
              }}
            >
              {isMobile ? 'View' : 'View Property'}
            </Button>
          )}
        </Box>
      )}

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
          bgcolor: '#F7F8FA',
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
          sx={{ '& .MuiOutlinedInput-root': { borderRadius: 999, bgcolor: '#F4F5F7', px: 0.5, '& fieldset': { borderColor: 'transparent' }, '&:hover fieldset': { borderColor: '#E4E7EC' }, '&.Mui-focused fieldset': { borderColor: GOLD } } }}
        />
        <IconButton
          onClick={sendMessageClick}
          disabled={message.trim() === ''}
          sx={{
            bgcolor: GOLD, color: '#fff', width: 44, height: 44, flexShrink: 0,
            boxShadow: '0 6px 14px -6px rgba(196,154,0,0.6)',
            '&:hover': { bgcolor: '#A68200' },
            '&.Mui-disabled': { bgcolor: '#E4E7EC', color: '#fff', boxShadow: 'none' },
          }}
        >
          <SendIcon sx={{ fontSize: 19 }} />
        </IconButton>
      </Box>
    </Box>
  );
};

export default ChatWindow;