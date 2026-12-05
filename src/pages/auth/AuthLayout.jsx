import { Box, Paper, Typography } from '@mui/material';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import authBg from '../../assets/authbg.webp';
import offmarketLogo from '../../assets/offmarket-logo-sm.webp';
import tickIcon from '../../assets/tick.svg';

const AuthLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const isLoginPageOrSignupPage = location.pathname === '/login' || location.pathname === '/signup';

  const handleLogoClick = () => {
    navigate('/');
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        background: '#f5f5f5',
      }}
    >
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
          <Box
            onClick={handleLogoClick}
            title="Go to Homepage"
            sx={{
              position: 'absolute',
              top: { md: 28, xl: 40 },
              left: { md: 24, lg: 32, xl: 48 },
              zIndex: 1,
              bgcolor: 'white',
              ml:{ md: 1.5, lg: "2%", xl: "3%" },
              borderRadius: 1.5,
              width: { md: '90px', xl: '150px' },
              height: { md: '50px', xl: '80px' },
              cursor: 'pointer',
              transition: 'transform 0.2s ease-in-out',
              '&:hover': {
                transform: 'scale(1.05)',
              },
            }}
          >

            <img src={offmarketLogo} alt="Deals Off Market Logo" width="150" height="80" decoding="async" style={{ height: '100%', width: '100%', objectFit: 'contain' }} />
          </Box>

          {isLoginPageOrSignupPage && (
            <>
              <Typography component="h1" sx={{ mb: { md: 1, xl: 2 }, fontWeight: 'bold', fontSize: { md: 22, lg: 28, xl: 48 },pt:4 }}>
                Deals Off Market
              </Typography>
              <Typography variant="body2" component="p" sx={{ mb: { md: 1, xl: 2 }, fontSize: { md: '0.8rem', lg: '0.85rem', xl: '1.3rem' } }}>
                Get First Access to Off-Market Investment Deals
              </Typography>

              <Typography variant="body1" component="h2" sx={{ mb: { md: 1, xl: 2 }, fontWeight: 500, fontSize: { md: '0.9rem', lg: '0.95rem', xl: '1.4rem' } }}>
                For Property Owners & Agents
              </Typography>
              <Typography component="ul" sx={{ listStyle: 'none', p: 0, mb: { md: 1, xl: 2 }, fontSize: { md: '0.8rem', lg: '0.85rem', xl: '1.3rem' } }}>
                <li style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}><img src={tickIcon} alt="tick" style={{ height: '10px', marginRight: '8px' }} /> List your properties with ease</li>
                <li style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}><img src={tickIcon} alt="tick" style={{ height: '10px', marginRight: '8px' }} /> Connect with genuine buyers & tenants</li>
                <li style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}><img src={tickIcon} alt="tick" style={{ height: '10px', marginRight: '8px' }} /> Close deals faster and grow your business</li>
              </Typography>

              <Typography variant="body1" component="h2" sx={{ mb: { md: 1, xl: 2 }, fontWeight: 500, fontSize: { md: '0.9rem', lg: '0.95rem', xl: '1.4rem' } }}>
                For Customers
              </Typography>
              <Typography component="ul" sx={{ listStyle: 'none', p: 0, fontSize: { md: '0.8rem', lg: '0.85rem', xl: '1.3rem' } }}>
                <li style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}><img src={tickIcon} alt="tick" style={{ height: '10px', marginRight: '8px' }} /> Explore verified listings</li>
                <li style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}><img src={tickIcon} alt="tick" style={{ height: '10px', marginRight: '8px' }} /> Contact agents or property owners directly</li>
                <li style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}><img src={tickIcon} alt="tick" style={{ height: '10px', marginRight: '8px' }} /> Find your perfect home or office hassle-free</li>
              </Typography>
            </>
          )}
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
              maxWidth: { md: '440px', lg: '480px', xl: '560px' },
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