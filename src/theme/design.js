// Palette from the client's dashboard handoff doc (Warm Alabaster / Champagne Gold).
export const D = {
  bg: '#FAF8F5',
  card: '#FFFFFF',
  ink: '#1E1E1E',
  muted: '#6B6B6B',
  gold: '#C9A24D',
  goldDark: '#B58A2F',
  goldSoft: '#F6EFDC',
  line: '#ECE7DD',
  green: '#E8F4EE',
  greenInk: '#2E7D5B',
  blue: '#EAF1FB',
  blueInk: '#2F5FA7',
  purple: '#EFEAFB',
  purpleInk: '#6B4FBB',
  amber: '#FBF1DA',
  amberInk: '#9A6B10',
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
  bgcolor: D.gold, color: '#fff', fontWeight: 700, textTransform: 'none',
  borderRadius: '8px', boxShadow: 'none', px: 2, '&:hover': { bgcolor: D.goldDark, boxShadow: 'none' },
};
export const outlineBtnSx = {
  color: D.ink, border: `1px solid ${D.line}`, bgcolor: '#fff', fontWeight: 600,
  textTransform: 'none', borderRadius: '8px', '&:hover': { bgcolor: D.bg, borderColor: D.gold },
};
