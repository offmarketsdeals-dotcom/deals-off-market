import { Box } from '@mui/material';
import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import HeroSection from '../../components/HomePage-Component/HeroSection'; // Import the HeroSection component
import Navbar from '../../layouts/Navbar'; // Import the Navbar component
import ResidenceTypesSection from '../../components/HomePage-Component/ResidenceTypesSection';
import PopularSocietySection from '../../components/HomePage-Component/PopularSocietySection';
import LuxuryHomeSection from '../../components/HomePage-Component/LuxuryHomeSection';
import PremiumOfficeSection from '../../components/HomePage-Component/PremiumOfficeSection';
import BrowseOffMarketSection from '../../components/HomePage-Component/BrowseOffMarketSection';
import ClientTestimonialSection from '../../components/HomePage-Component/ClientTestimonialSection';
import SubscribeSection from '../../components/HomePage-Component/SubscribeSection';


const Home = () => {
  document.title = "Deals Off Market - Buy and Sell Residences Near You";
  const location = useLocation();
  const subscribeSectionRef = useRef(null);

  useEffect(() => {
    // Handle scroll navigation from state
    if (location.state?.scrollTo === 'subscribe-section' && subscribeSectionRef.current) {
      // Clear the state to prevent re-scrolling on re-renders
      window.history.replaceState({}, document.title);
      
      // Use requestAnimationFrame for smoother scrolling
      requestAnimationFrame(() => {
        subscribeSectionRef.current.scrollIntoView({ 
          behavior: 'smooth',
          block: 'start'
        });
      });
    }
  }, [location.state]);

  return (
    <Box sx={{ 
      width: '100%',
      display: 'flex',
      flexDirection: 'column'
    }}> 
      <Navbar /> 
      <HeroSection /> 
      <ResidenceTypesSection />
      <PopularSocietySection />
      <LuxuryHomeSection />
      <PremiumOfficeSection />
      <BrowseOffMarketSection />
      <ClientTestimonialSection />
      <div ref={subscribeSectionRef}>
        <SubscribeSection />
      </div>
    </Box>
  );
};

export default Home; 