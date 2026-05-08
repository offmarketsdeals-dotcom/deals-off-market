import { Box } from '@mui/material';
import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

import Navbar from '../../layouts/Navbar';
import HeroSection from '../../components/HomePage-Component/HeroSection';
import DualAudienceSection from '../../components/HomePage-Component/DualAudienceSection';
import SellerSocialProof from '../../components/HomePage-Component/SellerSocialProof';
import SellerCTABand from '../../components/HomePage-Component/SellerCTABand';

import ResidenceTypesSection from '../../components/HomePage-Component/ResidenceTypesSection';
import PopularSocietySection from '../../components/HomePage-Component/PopularSocietySection';
import LuxuryHomeSection from '../../components/HomePage-Component/LuxuryHomeSection';
import PremiumOfficeSection from '../../components/HomePage-Component/PremiumOfficeSection';
import BrowseOffMarketSection from '../../components/HomePage-Component/BrowseOffMarketSection';
import ServiceAreaMap from '../../components/HomePage-Component/ServiceAreaMap';
import ClientTestimonialSection from '../../components/HomePage-Component/ClientTestimonialSection';
import SubscribeSection from '../../components/HomePage-Component/SubscribeSection';

const PAGE_BG = '#F7F3E9';

const Home = () => {
  document.title = 'Deals Off Market — Buy & Sell Off-Market Investment Deals';
  const location = useLocation();
  const subscribeSectionRef = useRef(null);

  useEffect(() => {
    if (
      location.state?.scrollTo === 'subscribe-section' &&
      subscribeSectionRef.current
    ) {
      window.history.replaceState({}, document.title);
      requestAnimationFrame(() => {
        subscribeSectionRef.current.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      });
    }
  }, [location.state]);

  return (
    <Box
      sx={{
        width: '100%',
        bgcolor: PAGE_BG,
      }}
    >
      <Navbar />

      <HeroSection />

      <DualAudienceSection />
      <SellerSocialProof />

      {/* Existing listing-style sections (kept; will be restyled in later milestones) */}
      <ResidenceTypesSection />
      <PopularSocietySection />
      <LuxuryHomeSection />
      <PremiumOfficeSection />
      <BrowseOffMarketSection />

      {/* Seller CTA below listings */}
      <SellerCTABand />

      {/* Embedded Google Map — service area */}
      <ServiceAreaMap />

      <ClientTestimonialSection />
      <div ref={subscribeSectionRef}>
        <SubscribeSection />
      </div>
    </Box>
  );
};

export default Home;
