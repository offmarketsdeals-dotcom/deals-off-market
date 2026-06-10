import React, { useEffect } from 'react';
import { Box, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import RecentChatsSidebar from '../../components/Inbox-comp/RecentChatsSidebar';
import ChatWindow from '../../components/Inbox-comp/ChatWindow';
import BuyerDetailCard from '../../components/Inbox-comp/BuyerDetailCard';
import { useSocket } from '../../context/SocketContext';
import { useApp } from '../../context/AppContext';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import apiService from '../../api/api_service';

const Inbox = () => {
  document.title = "Inbox";
  const [searchParams] = useSearchParams();
  const chatId = searchParams.get('chatId');

  const { chatSocket } = useSocket();
  const authState = useApp();

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isWide = useMediaQuery(theme.breakpoints.up('lg'));

  // The right-side Buyer Profile panel is a seller tool — it shows the other
  // party's buyer activity. Buyers shouldn't see it; it appears only after the
  // user posts their first property (client spec). property-stats is app-cached.
  const { data: statsData } = useQuery({
    queryKey: ['property-stats'],
    queryFn: () => apiService.getPropertyStats(),
    staleTime: 60_000,
    retry: false,
  });
  const isSeller = (statsData?.data?.totalProperties || 0) > 0;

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

  // Full-bleed: cancel the dashboard content padding (p:3 = 24px) so the
  // inbox covers the whole content area edge-to-edge (no grey gap).
  const fullBleed = { m: -3, height: 'calc(100% + 48px)' };

  if (isMobile) {
    return (
      <Box sx={{ ...fullBleed, bgcolor: '#F5F6F8', overflow: 'hidden' }}>
        {!chatId ? <RecentChatsSidebar /> : <ChatWindow />}
      </Box>
    );
  }

  return (
    <Box sx={{ ...fullBleed, display: 'flex', bgcolor: '#F5F6F8', gap: '1px', overflow: 'hidden' }}>
      <RecentChatsSidebar />
      <ChatWindow />
      {chatId && isWide && isSeller && <BuyerDetailCard chatId={chatId} />}
    </Box>
  );
};

export default Inbox;
