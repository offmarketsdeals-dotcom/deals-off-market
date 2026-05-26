import React, { useEffect } from 'react';
import { Box, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import RecentChatsSidebar from '../../components/Inbox-comp/RecentChatsSidebar';
import ChatWindow from '../../components/Inbox-comp/ChatWindow';
import BuyerDetailCard from '../../components/Inbox-comp/BuyerDetailCard';
import { useSocket } from '../../context/SocketContext';
import { useApp } from '../../context/AppContext';
import { useSearchParams } from 'react-router-dom';

const Inbox = () => {
  document.title = "Inbox";
  const [searchParams] = useSearchParams();
  const chatId = searchParams.get('chatId');

  const { chatSocket } = useSocket();
  const authState = useApp();

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isWide = useMediaQuery(theme.breakpoints.up('lg'));

  useEffect(() => {
    if (chatSocket) {
      chatSocket.emit('join-room', { roomId: authState.user._id });
      return () => {
        chatSocket.emit('leave-room', { roomId: authState.user._id });
      };
    }
  }, [chatSocket]);

  useEffect(() => {
    if (chatId && chatSocket) {
      chatSocket.emit('join-room', { roomId: chatId });
      return () => {
        chatSocket.emit('leave-room', { roomId: chatId });
      };
    }
  }, [chatId, chatSocket]);

  if (isMobile) {
    return (
      <Box sx={{ height: '100vh', bgcolor: '#D9D9D9', borderRadius: 2 }}>
        {!chatId ? <RecentChatsSidebar /> : <ChatWindow />}
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', height: '100vh', bgcolor: '#D9D9D9', gap: 1, borderRadius: 2 }}>
      <RecentChatsSidebar />
      <ChatWindow />
      {chatId && isWide && <BuyerDetailCard chatId={chatId} />}
    </Box>
  );
};

export default Inbox;
