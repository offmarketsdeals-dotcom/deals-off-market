import { Box } from '@mui/material';
import { Outlet, Link as RouterLink } from 'react-router-dom';
import authBg from '../../assets/authbg.webp';
import offmarketLogo from '../../assets/offmarket-logo-transparent.webp';
import { BODY, INK, FONTS } from './authShared';

const AuthLayout = () => {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        background: '#f5f5f5',
        fontFamily: BODY,
        color: INK,
      }}
    >
      <link rel="stylesheet" href={FONTS} precedence="default" />
      <Box sx={{ display: 'flex', width: '100%', height: '100vh' }}>
        <Box
          sx={{
            flex: 1,
            // Dark fallback so the white text stays readable until the photo has loaded.
            backgroundColor: '#1c1a17',
            backgroundImage: `linear-gradient(rgba(0,0,0,0.25), rgba(0,0,0,0.25)), url(${authBg})`,
            backgroundSize: 'cover',
            backgroundPosition: 'left',
            display: { xs: 'none', md: 'flex' },
            position: 'relative',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'flex-start',
            color: 'white',
            maxWidth: { md: '45%', xl: '50%' },

            p: { md: 3, lg: 6, xl: 12 },
            textAlign: 'left',
          }}
        >
          <Box component={RouterLink} to="/" title="Go to homepage" sx={{ position: 'absolute', top: 48, left: 48, display: 'inline-flex' }}>
            <Box component="img" src={offmarketLogo} alt="DealsOffMarket" sx={{ height: 48, width: 'auto' }} />
          </Box>
        </Box>

        <Box
          sx={{
            flex: 1,
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'center',
            px: { xs: 2, md: 4 },
            py: { xs: 3, md: 5 },
            backgroundColor: '#fff',
            overflowY: 'auto',
            maxHeight: '100vh',
          }}
        >
          <Box
            sx={{
              width: '100%',
              maxWidth: 512,
              my: 'auto',
            }}
          >
            <Outlet />
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default AuthLayout; 