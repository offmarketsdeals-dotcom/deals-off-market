import React from 'react';
import { Box, Typography, Container, List, ListItem, ListItemText } from '@mui/material';
import Navbar from '../layouts/Navbar';

const RefundPolicy = () => {
  document.title = "Refund & Cancellation Policy";
  return (
    <>
      <Navbar />
      <Container maxWidth="md" sx={{ py: 6 }}>
        <Box sx={{ background: '#fff', borderRadius: 2, p: { xs: 2, sm: 4 } }}>
          <Typography variant="h4" fontWeight={700} gutterBottom sx={{ mb: 4 }}>
            Refund & Cancellation Policy
          </Typography>

          <Typography variant="h5" fontWeight={600} gutterBottom sx={{ mt: 4, mb: 2 }}>
            1. General
          </Typography>
          <Typography paragraph sx={{ mb: 3 }}>
            This Refund & Cancellation Policy governs the use of services provided through <strong>dealsoffmarket.com</strong>.
            By purchasing any subscription, listing package, or promotional service through the platform, users fully agree to the terms outlined below.
          </Typography>

          <Typography variant="h5" fontWeight={600} gutterBottom sx={{ mt: 4, mb: 2 }}>
            2. Nature of the Service
          </Typography>
          <Typography paragraph sx={{ mb: 2 }}>
            <strong>Dealsoffmarket.com</strong> is a digital real estate marketing platform that allows sellers and wholesalers to promote off-market investment properties to active real estate buyers and investors.
          </Typography>
          <Typography paragraph sx={{ mb: 1 }}>Services may include:</Typography>
          <List sx={{ mb: 3 }}>
            {[
              'Property listing publication on the platform',
              'Exposure to active investor buyers',
              'Buyer matching based on Buy Box criteria',
              'Email distribution to targeted buyers',
              'Additional promotional exposure depending on the selected package',
            ].map((item, i) => (
              <ListItem key={i} sx={{ display: 'list-item', listStyleType: 'disc', pl: 2, py: 0.3 }}>
                <ListItemText primary={item} />
              </ListItem>
            ))}
          </List>
          <Typography paragraph sx={{ mb: 3 }}>
            <strong>Dealsoffmarket.com does not guarantee property sales, buyer inquiries, offers, or any specific business outcome.</strong>
          </Typography>

          <Typography variant="h5" fontWeight={600} gutterBottom sx={{ mt: 4, mb: 2 }}>
            3. Subscription Cancellation
          </Typography>
          <Typography paragraph sx={{ mb: 3 }}>
            Users may cancel their subscription at any time through their account dashboard or by contacting support.
            Cancellation will become effective at the end of the current billing cycle.
            No partial or prorated refunds will be issued for unused time within an active billing period.
          </Typography>

          <Typography variant="h5" fontWeight={600} gutterBottom sx={{ mt: 4, mb: 2 }}>
            4. Refund Policy
          </Typography>
          <Typography paragraph sx={{ mb: 2 }}>
            Because all services provided by <strong>Dealsoffmarket.com</strong> are digital services that begin immediately upon activation, listing publication, or buyer distribution, all payments are <strong>non-refundable once service delivery has started</strong>.
          </Typography>
          <Typography paragraph sx={{ mb: 1 }}>Refunds will not be granted for:</Typography>
          <List sx={{ mb: 3 }}>
            {[
              'Dissatisfaction with listing performance',
              'Lack of buyer inquiries',
              'No offers received',
              'Failure to complete a sale',
              'Partial use of platform features',
              'User failure to fully utilize available platform services',
            ].map((item, i) => (
              <ListItem key={i} sx={{ display: 'list-item', listStyleType: 'disc', pl: 2, py: 0.3 }}>
                <ListItemText primary={item} />
              </ListItem>
            ))}
          </List>

          <Typography variant="h5" fontWeight={600} gutterBottom sx={{ mt: 4, mb: 2 }}>
            5. Recurring Billing
          </Typography>
          <Typography paragraph sx={{ mb: 3 }}>
            Monthly subscriptions automatically renew at the end of each billing cycle unless canceled before the next billing date.
            Users are solely responsible for managing and canceling their subscriptions prior to renewal.
          </Typography>

          <Typography variant="h5" fontWeight={600} gutterBottom sx={{ mt: 4, mb: 2 }}>
            6. Exceptions
          </Typography>
          <Typography paragraph sx={{ mb: 1 }}>Refund requests may only be considered in cases of:</Typography>
          <List sx={{ mb: 2 }}>
            {[
              'Verified duplicate billing',
              'Major technical failure that completely prevented service delivery and was not resolved within a reasonable timeframe',
            ].map((item, i) => (
              <ListItem key={i} sx={{ display: 'list-item', listStyleType: 'disc', pl: 2, py: 0.3 }}>
                <ListItemText primary={item} />
              </ListItem>
            ))}
          </List>
          <Typography paragraph sx={{ mb: 3 }}>
            All refund decisions are made solely at the discretion of <strong>Dealsoffmarket.com</strong> management.
          </Typography>

          <Typography variant="h5" fontWeight={600} gutterBottom sx={{ mt: 4, mb: 2 }}>
            7. Contact
          </Typography>
          <Typography paragraph>
            For billing, cancellation, or refund inquiries, please contact:{' '}
            <Box component="a" href="mailto:support@dealsoffmarket.com" sx={{ color: '#B68A37', fontWeight: 600 }}>
              support@dealsoffmarket.com
            </Box>
          </Typography>
        </Box>
      </Container>
    </>
  );
};

export default RefundPolicy;
