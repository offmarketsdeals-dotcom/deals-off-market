import React, { useEffect } from 'react';
import { Box, Typography, Paper, InputBase, IconButton, Divider, Avatar, List, ListItem, ListItemAvatar, ListItemText, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
// import SearchIcon from '@mui/icons-material/Search';
import { useInfiniteQuery, useQuery, useQueryClient } from '@tanstack/react-query';
import apiService from '../../api/api_service';
import { useSearchParams } from 'react-router-dom';
import timeAgo from '../../utils/time-ago';
import { useSocket } from '../../context/SocketContext';
import { useApp } from '../../context/AppContext';

const LIMIT = 10;

const RecentChatsSidebar = () => {

  const [searchParams, setSearchParams] = useSearchParams();
  const chatId = searchParams.get('chatId');

  const queryClient = useQueryClient();

  const {chatSocket} = useSocket();
  const authState = useApp();

  useEffect(() => {
    if(chatSocket) {
      chatSocket.on('new-chat', onNewChat);
      chatSocket.on('chat:new-message', onNewMessage);
      return () => {
        chatSocket.off('new-chat');
        chatSocket.off('chat:new-message');
      }
    }
  }, [chatSocket]);

  const {
    data, 
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage
  } = useInfiniteQuery({
    queryKey: ['chats'],
    queryFn: ({ pageParam = 1 }) => apiService.getChats(pageParam),
    getNextPageParam: (lastPage, allPages) => {
      return lastPage.data?.length === LIMIT ? allPages.length + 1 : undefined;
    },
    retry: false,
  });
  const chats = data?.pages?.flatMap(page => page.data) || [];

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  //On new chat add it in the top of the list
  const onNewChat = (chat) => {
    queryClient.setQueryData(['chats'], (old) => {
      if(!old) {
        return {pageParams: [undefined], pages: [{data: [chat]}]}
      };

      return {
        ...old,
        pages: [
          {
            ...old.pages[0],
            data: [chat, ...old.pages[0].data],
          },
          ...old.pages.slice(1),
        ],
      };
    });
  };

  //On new message update the last message and the updatedAt of the chat and the unreadCount and bring it to the top of the list
  const onNewMessage = (message) => {
    queryClient.setQueryData(['chats'], (old) => {
      if(!old) {
        return {
          pageParams: [undefined],
          pages: [],
        };
      }

      // Find the chat in all pages and remove it
      let chatToUpdate = null;
      const updatedPages = old.pages.map(page => {
        const chatIndex = page.data.findIndex(chat => chat._id === message.chat);
        if (chatIndex !== -1 && !chatToUpdate) {
          // Found the chat, remove it and store for later
          chatToUpdate = { ...page.data[chatIndex] };
          return {
            ...page,
            data: page.data.filter((_, index) => index !== chatIndex)
          };
        }
        return page;
      });

      // If chat was found, update it and add to the top of the first page
      if (chatToUpdate) {
        chatToUpdate.lastMessage = message.content;
        chatToUpdate.updatedAt = message.createdAt;
        if (message.user !== authState.user._id) {
          chatToUpdate.unreadCount = (chatToUpdate.unreadCount || 0) + 1;
        }

        return {
          ...old,
          pages: [
            {
              ...updatedPages[0],
              data: [chatToUpdate, ...updatedPages[0].data],
            },
            ...updatedPages.slice(1),
          ],
        };
      }

      // If chat wasn't found, return original data
      return old;
    });
  };
  
  return (
    <Box sx={{ width: isMobile ? '100%' : 300, bgcolor: '#fff', borderRight: isMobile ? 'none' : '1px solid #ddd', display: 'flex', flexDirection: 'column', borderRadius: 2, height: '100%' }}>
       <Box sx={{ p: 2 }}>
        <Typography fontSize={isMobile ? 16 : 18} fontWeight={600} sx={{ mb: 2 }}>Recent Chats</Typography>
        {/* <Paper
          component="form"
          sx={{ p: '0px 4px', display: 'flex', alignItems: 'center', width: '100%', borderRadius: 2, bgcolor: '#f1f1f1', height: 30 }}
        >
          <IconButton sx={{ p: '6px' }}>
            <SearchIcon sx={{ fontSize: isMobile ? 14 : 16 }} />
          </IconButton>
          <InputBase
            sx={{ ml: 1, flex: 1, fontSize: isMobile ? 11 : 12 }}
            placeholder="Search or start a new chat"
          />
        </Paper> */}
        {/* <Typography variant="subtitle1" sx={{ mt: 2, mb: 1, fontWeight: 500, fontSize: isMobile ? 12 : 14 }}>Recent Chats</Typography> */}
         <Divider />
       </Box>
      <Box sx={{ flexGrow: 1, overflowY: 'auto' }}>
        <List>
          {isLoading && <Typography variant="body1" sx={{ textAlign: 'center', p: 2 }}>Loading...</Typography>}
          {!isLoading && chats.map((item, index) => (
            <ListItem
              button
              key={index}
              sx={{ alignItems: 'center', py: isMobile ? 0.5 : 1, background: chatId === item._id ? '#f5f5f5' : 'none' }}
              onClick={() => setSearchParams({chatId: item._id})}
            >
              <ListItemAvatar sx={{ minWidth: isMobile ? 40 : 50 }}>
                <Avatar src={item.user?.imgUrl} sx={{ width: isMobile ? 32 : 40, height: isMobile ? 32 : 40 }} />
              </ListItemAvatar>
              <ListItemText
                primary={
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', mb: 0.5 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, fontSize: isMobile ? 11 : 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flexGrow: 1, pr: 1 }}>{item.user?.name}</Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ fontSize: isMobile ? 9 : 10, flexShrink: 0 }}>
                      {timeAgo(item.updatedAt)}
                    </Typography>
                  </Box>
                }
                secondary={
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: isMobile ? 10 : 11, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flexGrow: 1, pr: 1 }}>
                      {item.lastMessage}
                    </Typography>
                    {item.unreadCount > 0 && (
                      <Typography
                        variant="caption"
                        sx={{
                          bgcolor: '#C49A00',
                          color: 'white',
                          borderRadius: '50%',
                          width: isMobile ? 15 : 18,
                          height: isMobile ? 15 : 18,
                          display: 'flex',
                          justifyContent: 'center',
                          alignItems: 'center',
                          fontSize: isMobile ? 8 : 10,
                          fontWeight: 'bold',
                          flexShrink: 0,
                        }}
                      >
                        {item.unreadCount}
                      </Typography>
                    )}
                  </Box>
                }
              />
            </ListItem>
          ))}
        </List>
      </Box>
    </Box>
  );
};

export default RecentChatsSidebar; 