import React, { useState } from 'react';
import {
  Box, Typography, Avatar, Chip, ToggleButtonGroup, ToggleButton,
  CircularProgress, Pagination,
} from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EmailIcon from '@mui/icons-material/Email';
import TouchAppIcon from '@mui/icons-material/TouchApp';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import CameraAltIcon from '@mui/icons-material/CameraAlt';
import EventIcon from '@mui/icons-material/Event';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import HomeIcon from '@mui/icons-material/Home';
import { useQuery } from '@tanstack/react-query';
import apiService from '../../api/api_service';
import { useNavigate } from 'react-router-dom';

const GOLD = '#C49A00';
const LIMIT = 25;

const ICON_MAP = {
  property_view:       { icon: <VisibilityIcon />,       color: '#1565C0', bg: '#E3F2FD', label: 'View' },
  photo_click:         { icon: <CameraAltIcon />,        color: '#7B1FA2', bg: '#F3E5F5', label: 'Photo' },
  offer_button_click:  { icon: <TouchAppIcon />,         color: '#2E7D32', bg: '#E8F5E9', label: 'Offer' },
  showing_request:     { icon: <EventIcon />,            color: '#E65100', bg: '#FFF3E0', label: 'Showing' },
  email_open:          { icon: <EmailIcon />,            color: GOLD,      bg: '#FFF8E1', label: 'Email Open' },
  email_click:         { icon: <EmailIcon />,            color: '#2E7D32', bg: '#E8F5E9', label: 'Email Click' },
  message:             { icon: <ChatBubbleOutlineIcon />,color: '#1565C0', bg: '#E3F2FD', label: 'Message' },
};

const formatTime = (ts) => {
  const d = new Date(ts);
  const now = new Date();
  const diffMs = now - d;
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay}d ago`;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

const BuyerActivity = () => {
  document.title = 'Buyer Activity';
  const navigate = useNavigate();
  const [range, setRange] = useState('30d');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['activity-feed', range, page],
    queryFn: () => apiService.getActivityFeed({ page, limit: LIMIT, range }),
    staleTime: 30_000,
    keepPreviousData: true,
  });

  const result = data?.data || {};
  const feed = result.feed || [];
  const total = result.total || 0;
  const stats = result.stats || {};
  const totalPages = Math.ceil(total / LIMIT);

  return (
    <Box sx={{ px: { xs: 1, sm: 2, md: 3 }, py: { xs: 1, sm: 2 } }}>
      {/* Header */}
      <Box sx={{
        display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between',
        alignItems: 'center', mb: 3, gap: 1.5,
      }}>
        <Box>
          <Typography sx={{ fontWeight: 700, fontSize: { xs: 20, sm: 24 } }}>
            Buyer Activity
          </Typography>
          <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>
            Real-time engagement across all your properties
          </Typography>
        </Box>
        <ToggleButtonGroup
          value={range}
          exclusive
          onChange={(_, v) => { if (v) { setRange(v); setPage(1); } }}
          size="small"
          sx={{ '& .MuiToggleButton-root': { textTransform: 'none', fontSize: 12, px: 1.5, py: 0.4 } }}
        >
          <ToggleButton value="7d">7 days</ToggleButton>
          <ToggleButton value="30d">30 days</ToggleButton>
          <ToggleButton value="90d">90 days</ToggleButton>
          <ToggleButton value="all">All</ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {/* Stats row */}
      <Box sx={{
        display: 'grid',
        gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(5, 1fr)' },
        gap: 1.5, mb: 3,
      }}>
        {[
          { label: 'Views', value: stats.views || 0, color: '#1565C0', icon: <VisibilityIcon sx={{ fontSize: 20 }} /> },
          { label: 'Emails Opened', value: stats.emails_opened || 0, color: GOLD, icon: <EmailIcon sx={{ fontSize: 20 }} /> },
          { label: 'Offer Clicks', value: stats.offers || 0, color: '#2E7D32', icon: <TouchAppIcon sx={{ fontSize: 20 }} /> },
          { label: 'Messages', value: stats.messages || 0, color: '#1565C0', icon: <ChatBubbleOutlineIcon sx={{ fontSize: 20 }} /> },
          { label: 'Showings', value: stats.showings || 0, color: '#E65100', icon: <EventIcon sx={{ fontSize: 20 }} /> },
        ].map(s => (
          <Box key={s.label} sx={{
            bgcolor: '#fff', borderRadius: 2, p: 1.5, border: '1px solid #F0F0F0',
            display: 'flex', alignItems: 'center', gap: 1.5,
          }}>
            <Box sx={{ color: s.color }}>{s.icon}</Box>
            <Box>
              <Typography sx={{ fontWeight: 700, fontSize: 18, lineHeight: 1 }}>{s.value}</Typography>
              <Typography sx={{ fontSize: 10, color: 'text.secondary' }}>{s.label}</Typography>
            </Box>
          </Box>
        ))}
      </Box>

      {/* Feed */}
      <Box sx={{ bgcolor: '#fff', borderRadius: 2, border: '1px solid #F0F0F0', overflow: 'hidden' }}>
        {isLoading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
            <CircularProgress size={28} sx={{ color: GOLD }} />
          </Box>
        )}

        {!isLoading && feed.length === 0 && (
          <Box sx={{ textAlign: 'center', py: 8, px: 3 }}>
            <TrendingUpIcon sx={{ fontSize: 48, color: '#E0E0E0', mb: 1 }} />
            <Typography sx={{ fontWeight: 600, fontSize: 16, mb: 0.5 }}>No activity yet</Typography>
            <Typography sx={{ fontSize: 13, color: 'text.secondary', maxWidth: 360, mx: 'auto' }}>
              When buyers view your properties, open emails, or send messages, their activity will appear here.
            </Typography>
          </Box>
        )}

        {!isLoading && feed.map((item, idx) => {
          const iconConfig = ICON_MAP[item.subtype] || ICON_MAP.property_view;
          const prop = item.property;
          return (
            <Box
              key={item._id || idx}
              sx={{
                display: 'flex', alignItems: 'flex-start', gap: 1.5,
                px: { xs: 1.5, sm: 2.5 }, py: 1.5,
                borderBottom: idx < feed.length - 1 ? '1px solid #F5F5F5' : 'none',
                '&:hover': { bgcolor: '#FAFAFA' },
                transition: 'background 0.1s',
              }}
            >
              {/* Icon */}
              <Box sx={{
                width: 36, height: 36, borderRadius: '50%', bgcolor: iconConfig.bg,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0, mt: 0.3,
                color: iconConfig.color,
                '& svg': { fontSize: 18 },
              }}>
                {iconConfig.icon}
              </Box>

              {/* Content */}
              <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexWrap: 'wrap', mb: 0.2 }}>
                  <Typography sx={{ fontWeight: 600, fontSize: 13 }}>
                    {item.buyerName}
                  </Typography>
                  <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>
                    {item.action}
                  </Typography>
                </Box>

                {/* Property card inline */}
                {prop && (
                  <Box
                    onClick={() => navigate(`/property/${prop._id}`)}
                    sx={{
                      display: 'flex', alignItems: 'center', gap: 1,
                      mt: 0.5, p: 0.8, borderRadius: 1, bgcolor: '#FAFAFA',
                      border: '1px solid #F0F0F0', cursor: 'pointer',
                      maxWidth: 340,
                      '&:hover': { borderColor: GOLD, bgcolor: '#FFF8E1' },
                      transition: 'all 0.15s',
                    }}
                  >
                    {prop.image ? (
                      <Box component="img" src={prop.image} alt=""
                        sx={{ width: 36, height: 36, borderRadius: 0.5, objectFit: 'cover', flexShrink: 0 }} />
                    ) : (
                      <Box sx={{ width: 36, height: 36, borderRadius: 0.5, bgcolor: '#F0F0F0', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <HomeIcon sx={{ fontSize: 16, color: '#CCC' }} />
                      </Box>
                    )}
                    <Box sx={{ minWidth: 0 }}>
                      <Typography sx={{ fontSize: 11, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {prop.title || prop.address?.streetAddress || 'Property'}
                      </Typography>
                      {prop.price && (
                        <Typography sx={{ fontSize: 10, color: GOLD, fontWeight: 600 }}>
                          ${prop.price.toLocaleString()}
                        </Typography>
                      )}
                    </Box>
                  </Box>
                )}

                {/* Meta info */}
                {item.meta?.preview && (
                  <Typography sx={{ fontSize: 11, color: 'text.secondary', mt: 0.4, fontStyle: 'italic' }}>
                    "{item.meta.preview}"
                  </Typography>
                )}
                {item.meta?.duration > 0 && (
                  <Typography sx={{ fontSize: 10, color: 'text.disabled', mt: 0.2 }}>
                    Spent {Math.floor(item.meta.duration / 60)}m {item.meta.duration % 60}s on page
                  </Typography>
                )}
              </Box>

              {/* Timestamp + tag */}
              <Box sx={{ textAlign: 'right', flexShrink: 0, minWidth: 60 }}>
                <Typography sx={{ fontSize: 10, color: 'text.secondary', whiteSpace: 'nowrap' }}>
                  {formatTime(item.timestamp)}
                </Typography>
                <Chip
                  label={iconConfig.label}
                  size="small"
                  sx={{
                    height: 18, fontSize: '0.58rem', fontWeight: 600,
                    bgcolor: iconConfig.bg, color: iconConfig.color, mt: 0.5,
                    '& .MuiChip-label': { px: 0.5 },
                  }}
                />
              </Box>
            </Box>
          );
        })}
      </Box>

      {/* Pagination */}
      {totalPages > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
          <Pagination
            count={totalPages}
            page={page}
            onChange={(_, p) => setPage(p)}
            size="small"
            sx={{
              '& .Mui-selected': { bgcolor: `${GOLD} !important`, color: '#fff' },
            }}
          />
        </Box>
      )}
    </Box>
  );
};

export default BuyerActivity;
