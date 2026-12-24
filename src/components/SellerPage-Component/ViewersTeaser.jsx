import React from 'react';
import { Box, Button, Typography } from '@mui/material';
import { Users, Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { D } from '../../theme/design';

// "Who viewed my property": every seller sees how many registered buyers looked;
// who they are is a VIP feature (the server never sends names below VIP).
const ViewersTeaser = ({ count = 0, isVip, onSee, sx }) => {
  const navigate = useNavigate();
  const n = Number(count) || 0;
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: 1, ...sx }}>
      <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.6, color: '#161616' }}>
        <Users size={15} color={D.goldDark} />
        <Typography sx={{ fontSize: '0.8rem', fontWeight: 700 }}>
          {n === 0 ? 'No registered buyers have viewed yet' : `${n.toLocaleString('en-US')} registered buyer${n === 1 ? '' : 's'} viewed`}
        </Typography>
      </Box>
      {isVip ? (
        onSee && <Button size="small" onClick={onSee} sx={{ textTransform: 'none', fontWeight: 700, fontSize: '0.78rem', color: D.goldDark }}>See who</Button>
      ) : (
        <Button
          size="small"
          startIcon={<Lock size={13} />}
          onClick={() => navigate('/user/subscription')}
          sx={{ textTransform: 'none', fontWeight: 700, fontSize: '0.76rem', color: '#161616', background: D.shine, borderRadius: '8px', px: 1.25, '&:hover': { background: D.shine, filter: 'brightness(1.05)' } }}
        >
          Upgrade to VIP to See Who Viewed Your Property
        </Button>
      )}
    </Box>
  );
};

export default ViewersTeaser;
