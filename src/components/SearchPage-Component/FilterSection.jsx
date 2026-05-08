import React, { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  Stack,
  TextField,
  Select,
  MenuItem,
  Collapse,
  Divider,
} from '@mui/material';
import { ChevronDown, ChevronUp, RotateCcw, SlidersHorizontal } from 'lucide-react';

const INK_HEADING = '#161616';
const INK_BODY = '#3A3A3A';
const INK_MUTED = '#7C786E';
const GOLD_HIGHLIGHT = '#EFD58A';
const GOLD_BRIGHT = '#D9B45F';
const GOLD = '#B68A37';
const GOLD_DEEP = '#7B5A1F';

const goldButtonShine = `linear-gradient(
  90deg,
  #6B4F1B 0%,
  #EFD58A 25%,
  #8C6920 50%,
  #F2DC92 75%,
  #6B4F1B 100%
)`;

const inputSx = {
  '& .MuiOutlinedInput-root': {
    bgcolor: '#fff',
    borderRadius: '10px',
    fontSize: '0.88rem',
    '& fieldset': { borderColor: 'rgba(182, 138, 55, 0.22)' },
    '&:hover fieldset': { borderColor: 'rgba(182, 138, 55, 0.4)' },
    '&.Mui-focused fieldset': {
      borderColor: GOLD_BRIGHT,
      borderWidth: '1.5px',
      boxShadow: '0 0 0 4px rgba(201, 161, 78, 0.12)',
    },
  },
  '& .MuiInputBase-input': { py: 1.1, px: 1.5 },
};

const Group = ({ title, defaultOpen = false, children, hint }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <Box>
      <Box
        onClick={() => setOpen((v) => !v)}
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          cursor: 'pointer',
          py: 1.25,
          color: INK_HEADING,
          '&:hover': { color: GOLD_DEEP },
          transition: 'color 0.2s ease',
        }}
      >
        <Box>
          <Typography sx={{ fontSize: '0.92rem', fontWeight: 700, lineHeight: 1.2 }}>
            {title}
          </Typography>
          {!open && hint && (
            <Typography sx={{ fontSize: '0.74rem', color: INK_MUTED, mt: 0.25 }}>
              {hint}
            </Typography>
          )}
        </Box>
        <Box sx={{ color: GOLD_DEEP, display: 'flex' }}>
          {open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </Box>
      </Box>
      <Collapse in={open} timeout={200} unmountOnExit>
        <Box sx={{ pt: 0.5, pb: 1.5 }}>{children}</Box>
      </Collapse>
      <Divider sx={{ borderColor: 'rgba(182, 138, 55, 0.12)' }} />
    </Box>
  );
};

const Pill = ({ active, onClick, children }) => (
  <Box
    onClick={onClick}
    sx={{
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      px: 1.5,
      py: 0.75,
      borderRadius: '999px',
      fontSize: '0.82rem',
      fontWeight: 600,
      cursor: 'pointer',
      bgcolor: active ? 'rgba(182, 138, 55, 0.15)' : '#fff',
      color: active ? GOLD_DEEP : INK_BODY,
      border: active
        ? '1.5px solid rgba(182, 138, 55, 0.55)'
        : '1px solid rgba(182, 138, 55, 0.22)',
      transition: 'all 0.2s ease',
      userSelect: 'none',
      minWidth: 44,
      '&:hover': {
        bgcolor: active ? 'rgba(182, 138, 55, 0.2)' : 'rgba(182, 138, 55, 0.06)',
        borderColor: 'rgba(182, 138, 55, 0.4)',
      },
    }}
  >
    {children}
  </Box>
);

const FilterSection = ({
  propertyType,
  onPropertyTypeChange,
  minPrice,
  maxPrice,
  onMinPriceChange,
  onMaxPriceChange,
  minSize,
  maxSize,
  onMinSizeChange,
  onMaxSizeChange,
  condition,
  onConditionChange,
  status,
  onStatusChange,
  bedrooms,
  onBedroomsChange,
  bathrooms,
  onBathroomsChange,
  propertyTypes = [],
  onApply,
  onReset,
  showApplyButton = true,
}) => {
  return (
    <Box
      sx={{
        bgcolor: 'rgba(255, 255, 255, 0.85)',
        backdropFilter: 'blur(6px)',
        border: '1px solid rgba(182, 138, 55, 0.2)',
        borderRadius: '14px',
        p: { xs: 2.25, md: 2.5 },
        boxShadow:
          '0 6px 18px -8px rgba(123, 90, 31, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.7)',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pb: 1.5,
          mb: 0.5,
          borderBottom: '1px solid rgba(182, 138, 55, 0.18)',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: GOLD_DEEP }}>
          <SlidersHorizontal size={16} strokeWidth={2.2} />
          <Typography sx={{ fontWeight: 700, fontSize: '0.95rem', color: INK_HEADING }}>
            Filters
          </Typography>
        </Box>
        <Box
          component="button"
          onClick={onReset}
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 0.5,
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: GOLD_DEEP,
            fontSize: '0.78rem',
            fontWeight: 600,
            p: 0,
            fontFamily: 'inherit',
            transition: 'color 0.2s ease',
            '&:hover': { color: GOLD },
          }}
        >
          <RotateCcw size={13} strokeWidth={2.2} />
          Reset
        </Box>
      </Box>

      <Stack divider={null}>
        <Group
          title="Property Type"
          defaultOpen
          hint={propertyType ? '1 selected' : 'Any type'}
        >
          <Select
            fullWidth
            size="small"
            value={propertyType}
            onChange={onPropertyTypeChange}
            displayEmpty
            sx={inputSx}
          >
            <MenuItem value="">All Types</MenuItem>
            {propertyTypes.map((type) => (
              <MenuItem key={type._id} value={type._id}>
                {type.name}
              </MenuItem>
            ))}
          </Select>
        </Group>

        <Group
          title="Price Range"
          defaultOpen
          hint={
            minPrice || maxPrice
              ? `${minPrice ? `$${Number(minPrice).toLocaleString()}` : 'Any'} – ${
                  maxPrice ? `$${Number(maxPrice).toLocaleString()}` : 'Any'
                }`
              : 'Any price'
          }
        >
          <Box sx={{ display: 'flex', gap: 1.25 }}>
            <TextField
              size="small"
              placeholder="Min $"
              value={minPrice}
              onChange={onMinPriceChange}
              type="number"
              sx={inputSx}
              fullWidth
            />
            <TextField
              size="small"
              placeholder="Max $"
              value={maxPrice}
              onChange={onMaxPriceChange}
              type="number"
              sx={inputSx}
              fullWidth
            />
          </Box>
        </Group>

        <Group
          title="Bedrooms"
          hint={bedrooms ? `${bedrooms}+ bed` : 'Any'}
        >
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
            {[1, 2, 3, 4, 5, '6+'].map((b) => (
              <Pill
                key={b}
                active={String(bedrooms) === String(b)}
                onClick={() => onBedroomsChange(b)}
              >
                {b}
              </Pill>
            ))}
          </Box>
        </Group>

        <Group
          title="Bathrooms"
          hint={bathrooms ? `${bathrooms}+ bath` : 'Any'}
        >
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
            {[1, 2, 3, 4, 5, '6+'].map((b) => (
              <Pill
                key={b}
                active={String(bathrooms) === String(b)}
                onClick={() => onBathroomsChange(b)}
              >
                {b}
              </Pill>
            ))}
          </Box>
        </Group>

        <Group
          title="Size (m²)"
          hint={
            minSize || maxSize
              ? `${minSize || 'Any'} – ${maxSize || 'Any'} m²`
              : 'Any size'
          }
        >
          <Box sx={{ display: 'flex', gap: 1.25 }}>
            <TextField
              size="small"
              placeholder="Min"
              value={minSize}
              onChange={onMinSizeChange}
              type="number"
              sx={inputSx}
              fullWidth
            />
            <TextField
              size="small"
              placeholder="Max"
              value={maxSize}
              onChange={onMaxSizeChange}
              type="number"
              sx={inputSx}
              fullWidth
            />
          </Box>
        </Group>

        <Group
          title="Condition"
          hint={condition || 'Any'}
        >
          <Stack spacing={0.75}>
            {['', 'Turnkey', 'Needs Rehabilitation'].map((c) => (
              <Pill
                key={c || 'any'}
                active={(condition || '') === c}
                onClick={() => onConditionChange(c)}
              >
                <Box sx={{ width: '100%', textAlign: 'left' }}>
                  {c === '' ? 'Any condition' : c}
                </Box>
              </Pill>
            ))}
          </Stack>
        </Group>

        <Group
          title="Status"
          hint={status || 'Any'}
        >
          <Stack spacing={0.75}>
            {['', 'Vacant', 'Tenant Occupied', 'Owner Occupied', 'Under Renovation'].map(
              (s) => (
                <Pill
                  key={s || 'any'}
                  active={(status || '') === s}
                  onClick={() => onStatusChange(s)}
                >
                  <Box sx={{ width: '100%', textAlign: 'left' }}>
                    {s === '' ? 'Any status' : s}
                  </Box>
                </Pill>
              )
            )}
          </Stack>
        </Group>
      </Stack>

      {showApplyButton && (
        <Button
          fullWidth
          onClick={onApply}
          sx={{
            mt: 2.5,
            position: 'relative',
            overflow: 'hidden',
            py: 1.4,
            fontSize: '0.92rem',
            fontWeight: 700,
            letterSpacing: '0.04em',
            textTransform: 'none',
            color: '#1B1408',
            background: goldButtonShine,
            borderRadius: '10px',
            border: '1px solid rgba(255, 235, 165, 0.55)',
            boxShadow:
              '0 10px 22px -8px rgba(143, 100, 30, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.55)',
            transition: 'all 0.25s ease',
            '&:hover': {
              background: goldButtonShine,
              transform: 'translateY(-1px)',
            },
          }}
        >
          Apply Filters
        </Button>
      )}
    </Box>
  );
};

export default FilterSection;
