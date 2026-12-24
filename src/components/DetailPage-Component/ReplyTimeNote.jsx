import { Box, Typography } from '@mui/material';
import { Zap } from 'lucide-react';

const TEXT = { 1: 'within 1 hour', 3: 'within 3 hours', 12: 'within 12 hours', 24: 'within a day' };

// Green line from the client's design. Shown only when the server has worked it out from real chats.
const ReplyTimeNote = ({ hours, sx }) =>
  TEXT[hours] ? (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 1.5, py: 1, borderRadius: '8px', bgcolor: '#DCFCE7', color: '#15803D', ...sx }}>
      <Zap size={14} />
      <Typography sx={{ fontSize: '0.78rem', fontWeight: 700 }}>Typically responds {TEXT[hours]}</Typography>
    </Box>
  ) : null;

export default ReplyTimeNote;
