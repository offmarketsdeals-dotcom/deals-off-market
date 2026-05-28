import React from 'react';
import { Box, Typography, Paper } from '@mui/material';
import AssignmentTurnedInIcon from '@mui/icons-material/AssignmentTurnedIn';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import TaskAltIcon from '@mui/icons-material/TaskAlt';

const INK = '#161616';
const MUTED = '#7C786E';
const CREAM = '#F7F3E9';
const goldCircle = 'linear-gradient(135deg, #EFD58A 0%, #B68A37 100%)';

const steps = [
  { title: 'Tell Us About Your Property', description: 'Complete our simple online form with your property details. It takes just 2-3 minutes.', icon: <AssignmentTurnedInIcon sx={{ fontSize: 28, color: '#1B1408' }} /> },
  { title: 'Receive Your Offer', description: "We'll review your submission and respond within 24 hours with a fair cash offer.", icon: <ChatBubbleOutlineIcon sx={{ fontSize: 28, color: '#1B1408' }} /> },
  { title: 'Close The Deal', description: "Accept our offer and we'll handle all paperwork. Receive a non-refundable deposit within 72 hours.", icon: <TaskAltIcon sx={{ fontSize: 28, color: '#1B1408' }} /> },
];

const ThreeStepProcess = () => {
  return (
    <Box sx={{ backgroundColor: CREAM, py: 10, px: 2 }}>
      <Typography align="center" sx={{ fontFamily: '"Sora",sans-serif', fontSize: { xs: 26, md: 32 }, fontWeight: 800, mb: 7, color: INK }}>
        Our Simple 3-Step Process
      </Typography>

      <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 4, maxWidth: 1200, mx: 'auto' }}>
        {steps.map((step, index) => (
          <Paper
            key={index}
            elevation={0}
            sx={{
              flex: '1 1 300px',
              maxWidth: 360,
              borderRadius: '16px',
              p: 3,
              pt: 5,
              textAlign: 'center',
              position: 'relative',
              overflow: 'visible',
              backgroundColor: '#fff',
              border: '1px solid rgba(182,138,55,0.18)',
              boxShadow: '0 18px 40px -22px rgba(20,18,10,0.4)',
            }}
          >
            <Box
              sx={{
                position: 'absolute',
                top: -28,
                left: '50%',
                transform: 'translateX(-50%)',
                width: 56,
                height: 56,
                background: goldCircle,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 10px 24px -8px rgba(143,100,30,0.5)',
              }}
            >
              {step.icon}
            </Box>
            <Typography sx={{ mt: 2, mb: 1.5, fontSize: 17, fontWeight: 700, color: INK }}>{step.title}</Typography>
            <Typography sx={{ fontSize: 14, color: MUTED, lineHeight: 1.6 }}>{step.description}</Typography>
          </Paper>
        ))}
      </Box>
    </Box>
  );
};

export default ThreeStepProcess;
