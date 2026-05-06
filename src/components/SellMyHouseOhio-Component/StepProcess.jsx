import React from 'react';
import { Box, Typography, Paper } from '@mui/material';
import AssignmentTurnedInIcon from '@mui/icons-material/AssignmentTurnedIn';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import TaskAltIcon from '@mui/icons-material/TaskAlt';

const steps = [
  {
    title: 'Tell Us About Your Property',
    description: 'Complete our simple online form with your property details. It takes just 2-3 minutes.',
    icon: <AssignmentTurnedInIcon sx={{ fontSize: 30, color: '#fff' }} />
  },
  {
    title: 'Receive Your Offer',
    description: 'We\'ll review your submission and respond within 24 hours with a fair cash offer.',
    icon: <ChatBubbleOutlineIcon sx={{ fontSize: 30, color: '#fff' }} />
  },
  {
    title: 'Close The Deal',
    description: 'Accept our offer and we\'ll handle all paperwork. Receive a non-refundable deposit within 72 hours.',
    icon: <TaskAltIcon sx={{ fontSize: 30, color: '#fff' }} />
  }
];

const ThreeStepProcess = () => {
  return (
    <Box sx={{ backgroundColor: '#f0f6fe', py: 10, px: 2 }}>
      <Typography
        fontSize={32}
        align="center"
        fontWeight={650}
        sx={{ mb: 6, color: '#000' }}
      >
        Our Simple 3-Step Process
      </Typography>

      {/* Flex container instead of Grid */}
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: 4,
          maxWidth: '1200px',
          mx: 'auto',
        }}
      >
        {steps.map((step, index) => (
          <Paper
            key={index}
            elevation={3}
            sx={{
              flex: '1 1 300px',
              maxWidth: 360,
              borderRadius: 2,
              p: 3,
              textAlign: 'center',
              position: 'relative',
              overflow: 'visible',
              backgroundColor: '#fff',
            }}
          >
            {/* Circle Icon on top */}
            <Box
              sx={{
                position: 'absolute',
                top: -30,
                left: '50%',
                transform: 'translateX(-50%)',
                width: 60,
                height: 60,
                bgcolor: '#2563eb',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: 3
              }}
            >
              {step.icon}
            </Box>

            {/* Content */}
            <Typography
              fontSize={16}
              fontWeight={500}
              sx={{ mt: 4, mb: 2, color: '#000' }}
            >
              {step.title}
            </Typography>
            <Typography fontSize={13} sx={{ color: '#4a4a4a' }}>
              {step.description}
            </Typography>
          </Paper>
        ))}
      </Box>
    </Box>
  );
};

export default ThreeStepProcess;
