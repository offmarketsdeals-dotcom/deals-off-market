import { Box, Typography, Grid, Stack, Link, Divider } from '@mui/material';
import FacebookIcon from '@mui/icons-material/Facebook';
import TwitterIcon from '@mui/icons-material/Twitter';
import InstagramIcon from '@mui/icons-material/Instagram';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import OffMarketLogo from '../../assets/offmarket-logo.png';
import { useNavigate } from 'react-router-dom';

const cityData = [
  { name: 'Chicago', coords: { lng: -87.6298, lat: 41.8781 } },
  { name: 'Los Angeles', coords: { lng: -118.2437, lat: 34.0522 } },
  { name: 'New Jersey', coords: { lng: -74.4057, lat: 40.0583 } },
  { name: 'New York', coords: { lng: -74.006, lat: 40.7128 } },
  { name: 'California', coords: { lng: -119.4179, lat: 36.7783 } },
];

const Footer = () => {
  const navigate = useNavigate();

  const handleCityClick = (city) => {
    const { name, coords } = city;
    const params = new URLSearchParams({
      search: name,
      longitude: coords.lng,
      latitude: coords.lat,
      page: 1,
      limit: 10,
    });
    navigate(`/search?${params.toString()}`);
    window.scrollTo(0, 0);
  };

  return (
    <Box
      component="footer"
      sx={{
        bgcolor: '#000',
        color: '#fff',
        px: { xs: 2, sm: 4, md: 8 },
        py: 6,
      }}
    >
      {/* Top Row: Logo and Follow Us */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 4,
        }}
      >
        {/* Logo */}
        <Stack spacing={2} alignItems={{ xs: 'center', sm: 'flex-start' }}>
          <Box
            component="img"
            src={OffMarketLogo}
            alt="Deals Off Market Logo"
            sx={{ width: 110, backgroundColor: '#fff', borderRadius: 2 }}
          />
        </Stack>

        {/* Follow Us */}
       
      </Box>

      {/* Divider */}
      <Divider sx={{ bgcolor: '#444', my: 4 }} />

      {/* Main Content Grid */}
      <Grid container spacing={4} sx={{ 
        maxWidth: { xl: '1400px' },
        display:"flex",
        justifyContent:"space-between",
        px: { xl: 2 }
      }}>
        {/* Deals Off Market Intro */}
        <Grid item xs={12} sm={6} md={3}>
          <Stack spacing={1}>
            <Typography variant="h6" fontWeight={500} sx={{ fontSize: { xs: '0.9rem', md: '1rem' } }}>
              Deals Off Market
            </Typography>
            <Typography variant="body2" color="#aaa" sx={{ fontSize: '0.8rem' }}>
              Crafting Seamless Real Estate <br />
              Experiences
            </Typography>
          </Stack>
        </Grid>

        {/* Quick Links */}
        <Grid item xs={12} sm={6} md={2}>
          <Typography variant="body1" fontWeight={500} sx={{ fontSize: { xs: '0.9rem', md: '1rem' } }}>
            Quick Links
          </Typography>
          <Stack spacing={1} mt={1}>
            <Link
              underline="none"
              color="#aaa"
              sx={{ fontSize: '0.8rem', fontWeight: 400, cursor: 'pointer' }}
              onClick={() => navigate('/terms-of-use')}
            >
              Terms of Use
            </Link>
            <Link
              underline="none"
              color="#aaa"
              sx={{ fontSize: '0.8rem', fontWeight: 400, cursor: 'pointer' }}
              onClick={() => navigate('/privacy-policy')}
            >
              Privacy Policy
            </Link>
            <Link
              underline="none"
              color="#aaa"
              sx={{ fontSize: '0.8rem', fontWeight: 400, cursor: 'pointer' }}
              onClick={() => navigate('/our-services')}
            >
              Our Services
            </Link>
            <Link
              underline="none"
              color="#aaa"
              sx={{ fontSize: '0.8rem', fontWeight: 400, cursor: 'pointer' }}
              onClick={() => navigate('/contact')}
            >
              Contact
            </Link>
            <Link
              underline="none"
              color="#aaa"
              sx={{ fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer' }}
              onClick={() => navigate('/exclusive-deals')}
            >
              Get Exclusive Deals
            </Link>
          </Stack>
        </Grid>

        {/* Discovery */}
        <Grid item xs={12} sm={6} md={2}>
          <Typography variant="body1" fontWeight={500} sx={{ fontSize: { xs: '0.9rem', md: '1rem' } }}>
            Discovery
          </Typography>
          <Stack spacing={1} mt={1}>
            {cityData.map(city => (
              <Link
                key={city.name}
                underline="none"
                color="#aaa"
                sx={{ fontSize: '0.8rem', fontWeight: 400, cursor: 'pointer' }}
                onClick={() => handleCityClick(city)}
              >
                {city.name}
              </Link>
            ))}
          </Stack>
        </Grid>

        {/* Total Free Customer Care */}
        <Grid item xs={12} sm={6} md={1.5}>
          <Stack spacing={1}>
            <Typography variant="body1" fontWeight={500} sx={{ fontSize: { xs: '0.9rem', md: '1rem' } }}>
              Total Free Customer Care
            </Typography>
            <Typography variant="body2" color="#aaa" fontWeight={400} sx={{ fontSize: '0.8rem' }}>
            sales@dealsoffmarket.com
            </Typography>
          </Stack>
        </Grid>

        
      </Grid>

      {/* Bottom Bar */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 2,
          mt: 4,
        }}
      >
        <Typography variant="body2" color="#aaa">
          © {new Date().getFullYear()} DealsOffMarket – All rights reserved.
      </Typography>
      </Box>
    </Box>
  );
};

export default Footer; 






//  <Stack direction="row" spacing={2} alignItems="center">
//           <Typography variant="body2" fontWeight={550} pb={0.5}>Follow Us</Typography>
//           <Link href="https://www.facebook.com/dana.imber.2025" color="inherit" target="_blank" rel="noopener noreferrer">
//             <FacebookIcon sx={{ color: '#fff', fontSize: '1.2rem' }} />
//           </Link>
//           <Link href="#" color="inherit">
//             <TwitterIcon sx={{ color: '#fff', fontSize: '1.2rem' }} />
//           </Link>
//           <Link href="https://www.instagram.com/off_markets_deals/" color="inherit" target="_blank" rel="noopener noreferrer">
//             <InstagramIcon sx={{ color: '#fff', fontSize: '1.2rem' }} />
//           </Link>
//           <Link href="https://www.linkedin.com/in/dana-imber-1430161a3/" color="inherit" target="_blank" rel="noopener noreferrer">
//             <LinkedInIcon sx={{ color: '#fff', fontSize: '1.2rem' }} />
//           </Link>
//         </Stack>