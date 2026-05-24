import React from 'react';
import { Box, Typography } from '@mui/material';

// Colored circular "Interest Score" meter (traffic-light by level).
export const LEVEL_COLORS = {
  High: { main: '#2E9E5B', soft: 'rgba(46,158,91,0.12)', label: 'High Interest' },
  Medium: { main: '#E0A12E', soft: 'rgba(224,161,46,0.14)', label: 'Medium Interest' },
  Low: { main: '#D8593E', soft: 'rgba(216,89,62,0.12)', label: 'Low Interest' },
};

// Seller-facing engagement labels (client direction 2026-05-24). Used by
// the Portfolio Interest Score SemiGauge — replaces the old terse
// "HIGH/MEDIUM/LOW" with phrasing that reads like investor intelligence.
export const LEVEL_LABELS = {
  High: 'Strong Demand',
  Medium: 'Moderate Interest',
  Low: 'Needs Attention',
};

// Semicircle ("half") gauge — used for the Portfolio Interest Score.
// Renders "<score> / 100" inline (big score, smaller /100) and a colored
// dot + engagement-tier label below.
export const SemiGauge = ({ score = 0, level = 'Low', size = 132, stroke = 11 }) => {
  const r = (size - stroke) / 2;
  const cy = r + stroke / 2;
  const height = cy + stroke / 2;
  const arcLen = Math.PI * r;
  const clamped = Math.max(0, Math.min(100, score));
  const offset = arcLen * (1 - clamped / 100);
  const color = (LEVEL_COLORS[level] || LEVEL_COLORS.Low).main;
  const labelText = LEVEL_LABELS[level] || LEVEL_LABELS.Low;
  const d = `M ${stroke / 2} ${cy} A ${r} ${r} 0 0 1 ${size - stroke / 2} ${cy}`;

  return (
    <Box sx={{ position: 'relative', width: size, height: height + 26 }}>
      <svg width={size} height={height} style={{ display: 'block' }}>
        <path d={d} fill="none" stroke="rgba(0,0,0,0.08)" strokeWidth={stroke} strokeLinecap="round" />
        <path
          d={d}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={arcLen}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.7s ease' }}
        />
      </svg>
      <Box sx={{ position: 'absolute', left: 0, right: 0, bottom: 0, textAlign: 'center' }}>
        <Box sx={{ display: 'inline-flex', alignItems: 'baseline', gap: 0.4 }}>
          <Typography component="span" sx={{ fontWeight: 800, fontSize: size * 0.22, color: '#161616', lineHeight: 1 }}>{clamped}</Typography>
          <Typography component="span" sx={{ fontWeight: 700, fontSize: size * 0.11, color: '#7C786E', lineHeight: 1, letterSpacing: '0.02em' }}>/ 100</Typography>
        </Box>
        <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, mt: 0.4 }}>
          <Box sx={{ width: size * 0.062, height: size * 0.062, borderRadius: '50%', bgcolor: color, flexShrink: 0 }} />
          <Typography sx={{ fontSize: size * 0.085, fontWeight: 800, color, letterSpacing: '0.04em' }}>{labelText}</Typography>
        </Box>
      </Box>
    </Box>
  );
};

const InterestGauge = ({ score = 0, level = 'Low', size = 64, stroke = 6, showScoreLabel = false }) => {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, score));
  const offset = circ - (clamped / 100) * circ;
  const color = (LEVEL_COLORS[level] || LEVEL_COLORS.Low).main;

  return (
    <Box sx={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(0,0,0,0.07)" strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: 'stroke-dashoffset 0.7s ease' }}
        />
      </svg>
      <Box sx={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <Typography sx={{ fontWeight: 800, fontSize: size * 0.3, color: '#161616', lineHeight: 1 }}>{clamped}</Typography>
        {showScoreLabel && (
          <Typography sx={{ fontSize: size * 0.13, fontWeight: 700, color, letterSpacing: '0.04em', textTransform: 'uppercase', mt: 0.2 }}>
            {level}
          </Typography>
        )}
      </Box>
    </Box>
  );
};

export default InterestGauge;
