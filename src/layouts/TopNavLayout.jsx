// Buyer/Seller switch and seller check, shared by the sidebar layout and the public navbar.
import { Box } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import ApiService from '../api/api_service';
import { D } from '../theme/design';

export const ViewToggle = ({ mode, onChange, hideBuyer }) => (
  <Box sx={{ display: 'inline-flex', p: '3px', bgcolor: '#F1EDE4', borderRadius: '9px' }}>
    {[['buyer', 'Buyer View'], ['seller', 'Seller View']].filter(([k]) => !(hideBuyer && k === 'buyer')).map(([k, label]) => (
      <Box
        key={k}
        role="button"
        onClick={() => onChange(k)}
        sx={{
          px: 1.75, py: 0.6, fontSize: '0.85rem', cursor: 'pointer', borderRadius: '7px', userSelect: 'none', whiteSpace: 'nowrap',
          fontWeight: mode === k ? 700 : 500,
          color: mode === k ? D.goldDark : D.muted,
          bgcolor: mode === k ? '#fff' : 'transparent',
          boxShadow: mode === k ? '0 1px 2px rgba(0,0,0,0.08)' : 'none',
        }}
      >
        {label}
      </Box>
    ))}
  </Box>
);

export const useIsSeller = () => {
  const { data } = useQuery({
    queryKey: ['property-stats'],
    queryFn: () => ApiService.getPropertyStats(),
    staleTime: 60_000,
    retry: false,
    enabled: !!localStorage.getItem('token'),
  });
  return (data?.data?.totalProperties || 0) > 0;
};
