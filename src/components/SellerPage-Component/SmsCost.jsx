import React from 'react';
import { Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import ApiService from '../../api/api_service';
import { useApp } from '../../context/AppContext';
import { creditsFor, directSmsText } from '../../utils/sms-segments';

// What a direct text to one buyer will cost, and whether the balance covers it.
export const useSmsCost = (enabled, propertyTitle, message) => {
  const { user } = useApp();
  const { data } = useQuery({ queryKey: ['sms-credits'], queryFn: () => ApiService.getSmsCredits(), enabled });
  const credits = data?.data;
  const cost = creditsFor(directSmsText(user?.name, propertyTitle, message));
  const usable = Number(credits?.usable ?? credits?.balance ?? 0);
  const unlimited = !!credits?.unlimited || user?.isAdmin === true;
  return { cost, usable, unlimited, short: enabled && !!credits && !unlimited && cost > usable };
};

export const SmsCostNote = ({ cost, usable, unlimited, short }) => (
  unlimited ? null : (
    <Typography role={short ? 'alert' : undefined} sx={{ fontSize: '0.74rem', color: short ? '#B3382C' : '#7C786E', fontWeight: short ? 700 : 400, mt: 0.5 }}>
      This text uses {cost} SMS credit{cost === 1 ? '' : 's'} (including your name and the opt-out line). You have {usable.toLocaleString('en-US')} to use.
      {short ? ' Buy more on the Campaigns page, or shorten the message.' : ''}
    </Typography>
  )
);
