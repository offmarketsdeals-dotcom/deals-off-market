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
    const scrollToSubscribe = () => {
      const target =
        subscribeSectionRef.current || document.getElementById('subscribe');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };

    // Internal navigation (e.g. navbar button passes router state).
    if (location.state?.scrollTo === 'subscribe-section') {
      window.history.replaceState({}, document.title);
      requestAnimationFrame(scrollToSubscribe);
      return;
    }

    // External / shareable deep link — this is the URL handed to ActiveTrail:
    //   https://dealsoffmarket.com/#subscribe
    // Opening it lands on the home page and scrolls down to the SMS opt-in
    // section. We fire twice (300ms + 900ms) so the scroll still lands
    // correctly after the image-heavy sections above finish laying out.
    if (location.hash === '#subscribe') {
      const timers = [
        setTimeout(scrollToSubscribe, 300),
        setTimeout(scrollToSubscribe, 900),
      ];
      return () => timers.forEach(clearTimeout);
    }
  }, [location.state, location.hash]);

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
