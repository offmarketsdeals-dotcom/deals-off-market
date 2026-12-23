import React, { useEffect } from 'react';
import { Box, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import RecentChatsSidebar from '../../components/Inbox-comp/RecentChatsSidebar';
import ChatWindow from '../../components/Inbox-comp/ChatWindow';
import QuickActionsPanel from '../../components/Inbox-comp/QuickActionsPanel';
import { D } from '../../theme/design';
import { useSocket } from '../../context/SocketContext';
import { useApp } from '../../context/AppContext';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import apiService from '../../api/api_service';

const Inbox = () => {
  document.title = "Inbox";
  const [searchParams] = useSearchParams();
  const chatId = searchParams.get('chatId') || searchParams.get('chatid');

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

  // Three separate rounded cards on the page background (client design): Messages / Chat / Quick Actions.
  const card = { bgcolor: '#fff', border: `1px solid ${D.line}`, borderRadius: '14px', overflow: 'hidden', display: 'flex', minHeight: 0 };
  const H = { height: { xs: 'calc(100vh - 160px)', md: 'calc(100vh - 190px)' }, minHeight: 480 };

  if (isMobile) {
    return (
      <Box sx={{ ...card, ...H }}>
        {!chatId ? <RecentChatsSidebar /> : <ChatWindow />}
      </Box>
    );
  }

  const showPanel = Boolean(chatId) && isWide && isSeller;

  return (
    <Box sx={{ display: 'flex', gap: 2.5, ...H }}>
      <Box sx={{ ...card, flexShrink: 0 }}><RecentChatsSidebar /></Box>
      <Box sx={{ ...card, flex: 1, minWidth: 0 }}><ChatWindow hasSidePanel={showPanel} /></Box>
      {showPanel && <QuickActionsPanel chatId={chatId} />}
    </Box>
  );
};

export default Inbox;
