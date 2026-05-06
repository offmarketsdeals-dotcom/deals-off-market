import React, { useEffect, useRef } from 'react';
import Navbar from '../layouts/Navbar';
import Footer from '../components/HomePage-Component/Footer';
import HeroSection from '../components/SellMyHouseOhio-Component/HeroSection';
import WhyChooseUsSection from '../components/SellMyHouseOhio-Component/WhyChooseUsSection';
import StatisticsSection from '../components/SellMyHouseOhio-Component/StatisticsSection';
import ProcessSection from '../components/SellMyHouseOhio-Component/ProcessSection';
import ContactInfoSection from '../components/SellMyHouseOhio-Component/ContactInfoSection';
import LeadFormSection from '../components/SellMyHouseOhio-Component/LeadFormSection';
import ThreeStepProcess from '../components/SellMyHouseOhio-Component/StepProcess';
import { Box, Container, Grid } from '@mui/material';

const SellMyHouseOhio = () => {
  document.title = "Sell Your Ohio House Fast | Get a Cash Offer in 72 Hours";
  // ✅ Create Refs
  const stepRef = useRef(null);
  const leadFormRef = useRef(null);

  // SEO meta tags
  useEffect(() => {
    document.title = "Sell Your Ohio House Fast | Get a Cash Offer in 72 Hours";

    let metaDescription = document.querySelector('meta[name="description"]');
    if (!metaDescription) {
      metaDescription = document.createElement('meta');
      metaDescription.name = 'description';
      document.head.appendChild(metaDescription);
    }
    metaDescription.content = "Sell your house fast in Cleveland, Ohio. No agents, no fees. Get a fair cash offer within 72 hours. We buy houses as-is.";

    let metaRobots = document.querySelector('meta[name="robots"]');
    if (!metaRobots) {
      metaRobots = document.createElement('meta');
      metaRobots.name = 'robots';
      document.head.appendChild(metaRobots);
    }
    metaRobots.content = "index, follow";
  }, []);

  return (
    <>
      {/* ✅ Pass refs to HeroSection */}
      <HeroSection stepRef={stepRef} leadFormRef={leadFormRef} />

      <WhyChooseUsSection />
      <ProcessSection />

      {/* ✅ Attach refs to sections */}
      <div ref={stepRef} style={{ scrollMarginTop: '100px' }}>
        <ThreeStepProcess />
      </div>

      <div ref={leadFormRef} style={{ scrollMarginTop: '100px' }}>
        <LeadFormSection />
      </div>

      <Footer />
    </>
  );
};

export default SellMyHouseOhio;
