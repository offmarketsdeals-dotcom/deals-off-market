// Palette from the client's dashboard handoff doc (Warm Alabaster / Champagne Gold).
export const D = {
  bg: '#FAF8F5',
  card: '#FFFFFF',
  ink: '#1E1E1E',
  muted: '#6B6B6B',
  gold: '#B68A37',
  goldDark: '#8C6920',
  goldSoft: '#FAF6EB',
  shine: 'linear-gradient(90deg, #B88932 0%, #D9B65E 25%, #F5DF9B 50%, #D9B65E 75%, #B88932 100%)',
  line: '#ECE7DD',
  green: '#E8F4EE',
  greenInk: '#2E7D5B',
  blue: '#EEF5FF',
  blueInk: '#2F5FA7',
  purple: '#F5F3FF',
  purpleInk: '#6B4FBB',
  amber: '#FAF6EB',
  amberInk: '#8C6920',
  red: '#FDECEC',
  redInk: '#B3382C',
};
export const cardSx = {
  bgcolor: D.card,
  border: `1px solid ${D.line}`,
  borderRadius: '12px',
  boxShadow: '0 1px 3px rgba(30,30,30,0.04)',
};
export const goldBtnSx = {
  background: D.shine, color: '#161616', fontWeight: 700, textTransform: 'none',
  borderRadius: '8px', border: 'none', boxShadow: 'none', px: 2,
  '&:hover': { background: D.shine, filter: 'brightness(1.06)', boxShadow: 'none' },
  '&.Mui-disabled': { color: '#161616', opacity: 0.55 },
};
// Client direction: every "View Deal" is a small black rectangle with white text.
export const viewDealBtnSx = {
  bgcolor: '#111113', color: '#fff', fontWeight: 700, fontSize: '0.8125rem', textTransform: 'none',
  borderRadius: '6px', boxShadow: 'none', minWidth: 96, height: 34, px: 1.5, py: 0, whiteSpace: 'nowrap',
  '&:hover': { bgcolor: '#2E2E35', boxShadow: 'none' },
};
// Secondary buttons: white with a gold outline, so the main action in each row stands out.
export const outlineBtnSx = {
  color: D.goldDark, bgcolor: '#fff', border: `1px solid ${D.gold}`, fontWeight: 700,
  textTransform: 'none', borderRadius: '8px', boxShadow: 'none', px: 2,
  '&:hover': { bgcolor: D.goldSoft, borderColor: D.gold },
};
