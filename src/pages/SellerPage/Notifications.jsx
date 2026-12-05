import React, { useEffect, useState } from 'react';
import { Box, Typography, List, ListItem, ListItemIcon, ListItemText, Divider, useMediaQuery, Button } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import ChatBubbleOutlineOutlinedIcon from '@mui/icons-material/ChatBubbleOutlineOutlined';
import NotificationsNoneOutlinedIcon from '@mui/icons-material/NotificationsNoneOutlined';
import CircularProgress from '@mui/material/CircularProgress';
import Pagination from '@mui/material/Pagination';
import apiService from '../../api/api_service';
import { useNavigate } from 'react-router-dom';

const Notifications = () => {
  document.title = "Notifications";
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const navigate = useNavigate();

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    apiService.getNotifications({ page, limit: 10 })
      .then(res => {
        if (mounted) {
          setNotifications(res.data || []);
          setTotalPages(res.meta?.pages || 1);
        }
      })
      .catch(() => setNotifications([]))
      .finally(() => setLoading(false));
    return () => { mounted = false; };
  }, [page]);


  const getIcon = (type) => {
    const iconProps = { sx: { color: 'primary.main', fontSize: isMobile ? 20 : 28 } };
    switch (type) {
      case 'listing':
        return <HomeOutlinedIcon {...iconProps} />;
      case 'message':
        return <ChatBubbleOutlineOutlinedIcon {...iconProps} />;
      case 'price_reduction':
        return <NotificationsNoneOutlinedIcon {...iconProps} />;
      default:
        return null;
    }
  };

  const handleNotificationClick = async (notification) => {
    if (notification.chatId) {
      if (!notification.isRead) {
        try {
          await apiService.markNotificationRead(notification._id);
          setNotifications((prev) => prev.map(n => n._id === notification._id ? { ...n, isRead: true } : n));
          window.dispatchEvent(new Event('refreshNotifications'));
        } catch (e) {
          // Optionally handle error
        }
      }
      navigate(`/user/inbox?chatId=${notification.chatId}`);
    }
  };

  const handlePageChange = (event, value) => {
    setPage(value);
  };

  const handleClear = async (notificationId) => {
    try {
      await apiService.clearNotification(notificationId);
      setNotifications((prev) => prev.filter(n => n._id !== notificationId));
      setTotalPages((prev) => Math.max(1, prev));
    } catch (e) {
      // silently ignore for now
    }
  };

  return (
    <Box sx={{ p: { xs: 1.5, sm: 3 }, backgroundColor: '#fff', borderRadius: 2, width: '100%', overflowX: 'auto', minHeight: 480, display: 'flex', flexDirection: 'column', justifyContent: 'flex-start' }}>
      <Typography variant="h6" component="h1" gutterBottom sx={{ fontWeight: 600, mb: 3, fontSize: isMobile ? 17 : 20 }}>
        Notifications
      </Typography>
      <Divider sx={{ mb: 2 }} />
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 1 }}>
        <Button size="small" variant="outlined" color="primary" onClick={async () => {
          try {
            await apiService.clearAllNotifications();
            setNotifications([]);
            setPage(1);
            setTotalPages(1);
          } catch (e) {
            // ignore
          }
        }} sx={{ textTransform: 'none' }}>
          Clear All
        </Button>
      </Box>
      <Box sx={{ flexGrow: 1, minHeight: 320, display: 'flex', flexDirection: 'column', justifyContent: 'flex-start' }}>
        {loading ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 6 }}>
            <CircularProgress size={36} sx={{ mb: 2 }} />
            <Typography>Loading...</Typography>
          </Box>
        ) : notifications.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 6, color: '#bbb', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <NotificationsNoneOutlinedIcon sx={{ fontSize: 48, mb: 1 }} />
            <Typography variant="body1" sx={{ fontWeight: 500, color: '#bbb' }}>No notifications yet</Typography>
          </Box>
        ) : (
      <List>
            {notifications.map((notification) => (
              <React.Fragment key={notification._id}>
                <ListItem
                  alignItems="flex-start"
                  sx={{
                    py: isMobile ? 0.5 : 1,
                    cursor: notification.chatId ? 'pointer' : 'default',
                    bgcolor: !notification.isRead ? '#fffbe6' : undefined
                  }}
                  onClick={() => handleNotificationClick(notification)}
                >
              <ListItemIcon sx={{ minWidth: isMobile ? 32 : 40, mt: 1.1 }}>
                    <NotificationsNoneOutlinedIcon sx={{ color: 'primary.main', fontSize: isMobile ? 20 : 28 }} />
              </ListItemIcon>
              <ListItemText
                primary={
                  <Typography variant="subtitle2" sx={{ fontWeight: 600, fontSize: isMobile ? 13 : 15 }}>
                        {notification.fromUser?.name || 'New Message'}
                  </Typography>
                }
                secondary={
                  <Typography fontSize={isMobile ? 11 : 12} color="text.secondary" sx={{ wordBreak: 'break-word' }}>
                        {notification.message}
                  </Typography>
                  }
                />
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Typography fontSize={isMobile ? 9 : 10} color="text.secondary" sx={{ alignSelf: 'flex-start', whiteSpace: 'nowrap' }}>
                    {new Date(notification.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })}
                  </Typography>
                  <Button size="small" variant="text" color="primary" onClick={(e) => { e.stopPropagation(); handleClear(notification._id); }} sx={{ textTransform: 'none', fontSize: isMobile ? 10 : 12 }}>
                    Clear
                  </Button>
                </Box>
            </ListItem>
            <Divider component="li" />
          </React.Fragment>
        ))}
      </List>
        )}
      </Box>
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
        <Pagination
          count={totalPages}
          page={page}
          onChange={handlePageChange}
          color="primary"
          shape="rounded"
          showFirstButton
          showLastButton
          siblingCount={isMobile ? 0 : 1}
          boundaryCount={isMobile ? 1 : 2}
        />
      </Box>
    </Box>
  );
};

export default Notifications; 