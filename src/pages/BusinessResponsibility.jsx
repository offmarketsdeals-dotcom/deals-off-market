import React from 'react';
import { Box, Container, Typography } from '@mui/material';
import Navbar from '../layouts/Navbar';

const sections = [
  {
    title: 'Marketplace Role',
    body:
      'Deals Off Market operates an online marketplace that enables property owners, wholesalers, investors, real estate professionals, buyers, and sellers to advertise and discover real estate opportunities.',
  },
  {
    title: 'Platform Responsibility',
    body:
      'Deals Off Market is responsible for maintaining the website, providing access to the platform, processing subscription services, and facilitating communication between users.',
  },
  {
    title: 'No Brokerage or Representation',
    body:
      'Deals Off Market does not act as a real estate broker, agent, lender, title company, attorney, or representative of any buyer or seller unless explicitly stated otherwise in writing.',
  },
  {
    title: 'User Responsibility',
    body:
      'Users are solely responsible for the accuracy, legality, completeness, and content of any property listing, advertisement, offer, message, or information submitted through the platform.',
  },
  {
    title: 'No Guarantee',
    body:
      'Deals Off Market does not guarantee the accuracy of listings, the completion of any transaction, the availability of any property, or the actions of any user of the platform.',
  },
  {
    title: 'Transactions Between Users',
    body:
      'Any agreement, negotiation, purchase, sale, assignment, lease, or other transaction conducted through the platform is solely between the parties involved. Deals Off Market is not a party to such transactions and assumes no responsibility for the outcome, performance, delivery, payment, title transfer, property condition, or contractual obligations between users.',
  },
  {
    title: 'Seller Submissions',
    body:
      'For sellers who submit their property information through our website, Deals Off Market may present the opportunity to its network of investors and buyers. However, Deals Off Market does not guarantee that any offer will be received or that any transaction will occur.',
  },
  {
    title: 'Due Diligence',
    body:
      'Users are responsible for conducting their own due diligence before entering into any transaction.',
  },
  {
    title: 'Contact',
    body:
      'For questions regarding listings, subscriptions, billing, or website services, users may contact us at support@dealsoffmarket.com.',
  },
];

const BusinessResponsibility = () => {
  React.useEffect(() => {
    document.title = 'Business Responsibility | Deals Off Market';
  }, []);

  return (
    <>
      <Navbar />
      <Box sx={{ bgcolor: '#F7F3E9', py: { xs: 5, md: 8 } }}>
        <Container maxWidth="md">
          <Box sx={{ bgcolor: '#fff', borderRadius: 3, p: { xs: 3, sm: 4.5 }, boxShadow: '0 18px 50px rgba(20, 18, 10, 0.08)' }}>
            <Typography
              component="h1"
              sx={{
                fontFamily: '"Playfair Display", Georgia, serif',
                fontWeight: 700,
                fontSize: { xs: '2rem', sm: '2.5rem' },
                lineHeight: 1.1,
                mb: 2.5,
                color: '#161616',
              }}
            >
              Business Responsibility
            </Typography>

            <Typography sx={{ color: '#3A3A3A', lineHeight: 1.8, mb: 3 }}>
              This page explains the role of Deals Off Market and the responsibilities of users on the platform.
            </Typography>

            {sections.map((section) => (
              <Box key={section.title} sx={{ mb: 2.5 }}>
                <Typography variant="h6" fontWeight={700} sx={{ mb: 0.75, color: '#161616' }}>
                  {section.title}
                </Typography>
                <Typography sx={{ color: '#3A3A3A', lineHeight: 1.8 }}>
                  {section.body}
                </Typography>
              </Box>
            ))}
          </Box>
        </Container>
      </Box>
    </>
  );
};

export default BusinessResponsibility;