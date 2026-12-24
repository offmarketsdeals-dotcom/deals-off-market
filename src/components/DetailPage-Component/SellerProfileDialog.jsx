import { Avatar, Box, Button, Dialog, IconButton, Stack, Typography } from '@mui/material';
import { Mail, X } from 'lucide-react';
import { goldBtnSx, outlineBtnSx } from '../../theme/design';
import ReplyTimeNote from './ReplyTimeNote';

// The seller's public details. Email and phone are never shown here.
const SellerProfileDialog = ({ open, onClose, owner, initials, since, onMessage, onViewListings }) => {
  const name = owner.name || 'Owner';
  const stats = owner.stats || {};
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs" PaperProps={{ sx: { borderRadius: '16px' } }}>
      <Box sx={{ p: 3, textAlign: 'center', position: 'relative' }}>
        <IconButton aria-label="Close" onClick={onClose} sx={{ position: 'absolute', top: 8, right: 8 }}>
          <X size={18} />
        </IconButton>
        <Avatar src={owner.imgUrl || owner.avatar} alt={name} sx={{ width: 76, height: 76, mx: 'auto', mb: 1.5, bgcolor: '#1B1408', color: '#D9B65E', border: '2px solid #B88932', fontWeight: 600, fontSize: '1.5rem' }}>
          {initials}
        </Avatar>
        <Typography component="h2" sx={{ fontWeight: 700, fontSize: '1.15rem', color: '#161616', overflowWrap: 'anywhere' }}>{name}</Typography>
        {since && <Typography sx={{ fontSize: '0.82rem', color: '#7C786E' }}>Member since {since}</Typography>}
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 1, my: 2.5 }}>
          {[['Active', stats.activeListings], ['Sold', stats.dealsClosed], ['Total Deals', stats.totalListings]].map(([label, n]) => (
            <Box key={label} sx={{ bgcolor: '#F6F4F4', borderRadius: '10px', py: 1.5 }}>
              <Typography sx={{ fontWeight: 700, fontSize: '1.15rem', color: '#161616' }}>{n || 0}</Typography>
              <Typography sx={{ fontSize: '0.66rem', fontWeight: 700, textTransform: 'uppercase', color: '#7C786E' }}>{label}</Typography>
            </Box>
          ))}
        </Box>
        <ReplyTimeNote hours={stats.replyWithinHours} sx={{ justifyContent: 'center', mb: 2 }} />
        <Stack spacing={1}>
          {onMessage && (
            <Button fullWidth onClick={() => { onClose(); onMessage(); }} startIcon={<Mail size={16} />} sx={goldBtnSx}>Send a Message</Button>
          )}
          <Button fullWidth onClick={onViewListings} sx={outlineBtnSx}>View All Listings</Button>
        </Stack>
      </Box>
    </Dialog>
  );
};

export default SellerProfileDialog;
