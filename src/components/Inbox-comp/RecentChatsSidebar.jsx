import React, { useEffect } from 'react';
import {
  Box, Typography, Divider, Avatar, List, ListItem,
  ListItemAvatar, ListItemText, useMediaQuery, Chip,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query';
import apiService from '../../api/api_service';
import { useSearchParams } from 'react-router-dom';
import timeAgo from '../../utils/time-ago';
import { useSocket } from '../../context/SocketContext';
import { useApp } from '../../context/AppContext';
import LocalFireDepartmentIcon from '@mui/icons-material/LocalFireDepartment';

const LIMIT = 10;

const TAG_STYLES = {
  'Hot Buyer':       { bg: '#FFF3E0', color: '#E65100', icon: true },
  'Made Offer':      { bg: '#E8F5E9', color: '#2E7D32' },
  'Showing Request': { bg: '#E3F2FD', color: '#1565C0' },
  'Viewed Property': { bg: '#F3F4F6', color: '#6B7280' },
};

const formatPreview = (lastMessage, property) => {
  if (!lastMessage) return 'No messages yet';
  if (lastMessage === 'Started a Conversation') {
    if (property?.price) return `New inquiry · $${property.price.toLocaleString()}`;
    return 'New conversation';
  }
  const priceMatch = lastMessage.match(/\$[\d,]+/);
  if (priceMatch) return `Offer: ${priceMatch[0]}`;
  if (lastMessage.length > 45) return lastMessage.slice(0, 45) + '…';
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
  const chats = data?.pages?.flatMap(page => page.data) || [];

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
      const updatedPages = old.pages.map(page => {
        const idx = page.data.findIndex(c => c._id === message.chat);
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

  return (
    <Box sx={{
      width: isMobile ? '100%' : 300, bgcolor: '#fff',
      borderRight: isMobile ? 'none' : '1px solid #ddd',
      display: 'flex', flexDirection: 'column', borderRadius: 2, height: '100%',
    }}>
      <Box sx={{ p: 2 }}>
        <Typography fontSize={isMobile ? 16 : 18} fontWeight={600} sx={{ mb: 2 }}>
          Recent Chats
        </Typography>
        <Divider />
      </Box>

      <Box sx={{ flexGrow: 1, overflowY: 'auto' }}>
        <List>
          {isLoading && (
            <Typography variant="body1" sx={{ textAlign: 'center', p: 2 }}>Loading...</Typography>
          )}

          {!isLoading && chats.length === 0 && (
            <Box sx={{ textAlign: 'center', py: 6, px: 2 }}>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                No conversations yet
              </Typography>
              <Typography variant="caption" color="text.disabled">
                When buyers message you about your properties, they'll appear here.
              </Typography>
            </Box>
          )}

          {!isLoading && chats.map((item) => {
            const tags = item.tags || [];
            const isSelected = chatId === item._id;
            const preview = formatPreview(item.lastMessage, item.property);
            const propertyLabel = item.property?.location?.address?.city
              || item.property?.title
              || null;

            return (
              <ListItem
                button
                key={item._id}
                sx={{
                  alignItems: 'flex-start', py: isMobile ? 0.8 : 1,
                  px: isMobile ? 1.5 : 2,
                  bgcolor: isSelected ? '#F5F0E0' : 'transparent',
                  borderLeft: isSelected ? '3px solid #C49A00' : '3px solid transparent',
                  '&:hover': { bgcolor: isSelected ? '#F5F0E0' : '#FAFAFA' },
                }}
                onClick={() => setSearchParams({ chatId: item._id })}
              >
                <ListItemAvatar sx={{ minWidth: isMobile ? 40 : 50, mt: 0.5 }}>
                  <Avatar src={item.user?.imgUrl} sx={{ width: isMobile ? 32 : 40, height: isMobile ? 32 : 40 }} />
                </ListItemAvatar>
                <ListItemText
                  disableTypography
                  primary={
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', mb: 0.3 }}>
                      <Typography sx={{
                        fontWeight: item.unreadCount > 0 ? 700 : 600,
                        fontSize: isMobile ? 11 : 13,
                        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                        flexGrow: 1, pr: 1,
                      }}>
                        {item.user?.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ fontSize: isMobile ? 9 : 10, flexShrink: 0 }}>
                        {timeAgo(item.updatedAt)}
                      </Typography>
                    </Box>
                  }
                  secondary={
                    <Box>
                      {/* Property context */}
                      {propertyLabel && (
                        <Typography sx={{
                          fontSize: isMobile ? 9 : 10, color: '#C49A00', fontWeight: 600,
                          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                          mb: 0.3,
                        }}>
                          {item.property?.price ? `$${item.property.price.toLocaleString()} · ` : ''}
                          {propertyLabel}
                        </Typography>
                      )}

                      {/* Tags */}
                      {tags.length > 0 && (
                        <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mb: 0.4 }}>
                          {tags.map(tag => {
                            const style = TAG_STYLES[tag] || TAG_STYLES['Viewed Property'];
                            return (
                              <Chip
                                key={tag}
                                label={tag}
                                size="small"
                                icon={style.icon ? <LocalFireDepartmentIcon sx={{ fontSize: '0.7rem !important', color: `${style.color} !important` }} /> : undefined}
                                sx={{
                                  height: 18, fontSize: '0.6rem', fontWeight: 600,
                                  bgcolor: style.bg, color: style.color,
                                  '& .MuiChip-label': { px: 0.6 },
                                  '& .MuiChip-icon': { ml: 0.3 },
                                }}
                              />
                            );
                          })}
                        </Box>
                      )}

                      {/* Message preview + unread badge */}
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                        <Typography variant="body2" sx={{
                          fontSize: isMobile ? 10 : 11,
                          color: item.unreadCount > 0 ? 'text.primary' : 'text.secondary',
                          fontWeight: item.unreadCount > 0 ? 600 : 400,
                          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                          flexGrow: 1, pr: 1,
                        }}>
                          {preview}
                        </Typography>
                        {item.unreadCount > 0 && (
                          <Typography
                            variant="caption"
                            sx={{
                              bgcolor: '#C49A00', color: 'white', borderRadius: '50%',
                              width: isMobile ? 15 : 18, height: isMobile ? 15 : 18,
                              display: 'flex', justifyContent: 'center', alignItems: 'center',
                              fontSize: isMobile ? 8 : 10, fontWeight: 'bold', flexShrink: 0,
                            }}
                          >
                            {item.unreadCount}
                          </Typography>
                        )}
                      </Box>
                    </Box>
                  }
                />
              </ListItem>
            );
          })}

          {/* Load more trigger */}
          {hasNextPage && !isFetchingNextPage && (
            <Box
              sx={{ textAlign: 'center', py: 1, cursor: 'pointer' }}
              onClick={() => fetchNextPage()}
            >
              <Typography variant="caption" color="primary" sx={{ fontSize: 11 }}>
                Load more...
              </Typography>
            </Box>
          )}
          {isFetchingNextPage && (
            <Typography variant="caption" sx={{ textAlign: 'center', display: 'block', py: 1 }}>
              Loading...
            </Typography>
          )}
        </List>
      </Box>
    </Box>
  );
};

export default RecentChatsSidebar;
