import React, { useEffect, useState } from 'react';
import { Box, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import RecentChatsSidebar from '../../components/Inbox-comp/RecentChatsSidebar';
import ChatWindow from '../../components/Inbox-comp/ChatWindow';
import { useSocket } from '../../context/SocketContext';
import { useApp } from '../../context/AppContext';
import { useSearchParams } from 'react-router-dom';

const Inbox = () => {
  document.title = "Inbox";
  const [searchParams, setSearchParams] = useSearchParams();
  const chatId = searchParams.get('chatId');

  const {chatSocket} = useSocket();
  const authState = useApp();

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  //Join User to room
  useEffect(() => {
    if(chatSocket) {
      //Join User to Room
      chatSocket.emit('join-room', {roomId: authState.user._id});
      return () => {
        chatSocket.emit('leave-room', {roomId: authState.user._id});
      };
    }

  }, [chatSocket]);

  //Join user to chat room
  useEffect(() => {
    if(chatId && chatSocket) {
      chatSocket.emit('join-room', {roomId: chatId});
      return () => {
        chatSocket.emit('leave-room', {roomId: chatId});
      };
    }
  }, [chatId, chatSocket]);


  if (isMobile) {
    return (
      <Box sx={{ height: '100vh', bgcolor: '#D9D9D9', borderRadius: 2 }}>
        {!chatId ? (
          <RecentChatsSidebar />
        ) : (
          <ChatWindow/>
        )}
      </Box>
    );
  }

  // Desktop: show both
  return (
    <Box sx={{ display: 'flex', height: '100vh', bgcolor: '#D9D9D9', gap: 1, borderRadius: 2 }}>
      <RecentChatsSidebar />
      <ChatWindow />
    </Box>
  );
};

export default Inbox;
