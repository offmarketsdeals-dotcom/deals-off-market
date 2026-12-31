import { Box, Checkbox, FormControlLabel, Radio, RadioGroup, Typography } from '@mui/material';

// Bump the version whenever the statement wording changes (the server checks it).
export const STATEMENT_VERSION = '2027-01-v1';

const STATEMENT =
  'I confirm that I am the property owner or that I have the necessary legal rights, permissions, and authority to advertise this property and the interest being offered. I confirm that this listing complies with applicable real estate laws and regulations, including Ohio laws where applicable.';

const SELLER_TYPES = [
  { value: 'owner', name: 'Property Owner', text: 'I own the property.' },
  { value: 'agent', name: 'Licensed Real Estate Agent / Broker', text: 'I am a licensed real estate professional authorized to market this property.' },
  { value: 'wholesaler', name: 'Contract Holder / Wholesaler', text: 'I hold contractual rights related to this property and have the necessary legal authority to market the interest being offered.' },
];

const boxSx = {
  mt: 3,
  p: 2,
  borderRadius: '10px',
  bgcolor: 'rgba(182, 138, 55, 0.06)',
  border: '1px solid rgba(182, 138, 55, 0.28)',
};
const controlSx = { color: '#7B5A1F', '&.Mui-checked': { color: '#B68A37' }, mt: -0.75 };
const headingSx = { fontWeight: 700, fontSize: '0.92rem', color: '#161616', mb: 1 };

export const SellerTypeSection = ({ value, onChange }) => (
  <Box sx={boxSx}>
    <Typography id="seller-type-label" sx={headingSx}>Your relationship to this property *</Typography>
    <RadioGroup aria-required="true" aria-labelledby="seller-type-label" name="sellerAuthorizationType" value={value} onChange={(e) => onChange(e.target.value)}>
      {SELLER_TYPES.map((t) => (
        <FormControlLabel
          key={t.value}
          value={t.value}
          control={<Radio sx={controlSx} />}
          label={<><strong>{t.name}</strong> — {t.text}</>}
          sx={{ alignItems: 'flex-start', mx: 0, mb: 0.5 }}
        />
      ))}
    </RadioGroup>
  </Box>
);

export const MarketingAuthorization = ({ checked, onChange }) => (
  <Box sx={boxSx}>
    <Typography sx={headingSx}>Property Marketing Authorization</Typography>
    <FormControlLabel
      control={<Checkbox inputProps={{ 'aria-required': true }} checked={checked} onChange={(e) => onChange(e.target.checked)} sx={controlSx} />}
      label={STATEMENT}
      sx={{ alignItems: 'flex-start', m: 0 }}
    />
  </Box>
);
