// TEMPORARY preview page (dev only) to visually iterate on the My Properties
// cards without logging in. Delete this file + its route when done.
import React from 'react';
import { Box, Typography, Button } from '@mui/material';
import { Plus } from 'lucide-react';
import SellerPropertyCard from '../components/SellerPage-Component/SellerPropertyCard';
import PortfolioOverview from '../components/SellerPage-Component/PortfolioOverview';

const now = Date.now();
const ago = (mins) => new Date(now - mins * 60000).toISOString();

const MOCK = [
  {
    property: {
      _id: '1', title: '123 Maple Street', price: 89000, arv: 145000, rent: 1250,
      condition: 'Turnkey', status: 'Vacant', propertyStatus: 'active', createdAt: '2025-05-10',
      images: ['https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=600&q=80'], mainPhotoIndex: 0,
      location: { address: { streetAddress: '123 Maple Street', city: 'Cleveland', state: 'OH', zipCode: '44105' } },
    },
    stats: {
      views: 1248, emailsSent: 356, opens: 240, openRate: 67, buyersMatched: 42,
      interestScore: 85, interestLevel: 'High', lastActivityAt: ago(2),
      recentActivity: [
        { label: 'Buyer clicked', at: ago(2) },
        { label: 'Buyer opened', at: ago(12) },
        { label: 'Buyer viewed', at: ago(45) },
      ],
    },
  },
  {
    property: {
      _id: '2', title: '456 Oak Avenue', price: 124900, arv: 210000, rent: 1650,
      condition: 'Needs Rehabilitation', status: 'Tenant Occupied', propertyStatus: 'active', createdAt: '2025-04-28',
      images: ['https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=600&q=80'], mainPhotoIndex: 0,
      location: { address: { streetAddress: '456 Oak Avenue', city: 'Akron', state: 'OH', zipCode: '44303' } },
    },
    stats: {
      views: 842, emailsSent: 210, opens: 120, openRate: 57, buyersMatched: 19,
      interestScore: 62, interestLevel: 'Medium', lastActivityAt: ago(60),
      recentActivity: [
        { label: 'Buyer opened', at: ago(60) },
        { label: 'Buyer viewed', at: ago(180) },
        { label: 'Sent to buyers', at: ago(600) },
      ],
    },
  },
  {
    property: {
      _id: '3', title: '789 Pine Road', price: 76500, arv: 120000, rent: 950,
      condition: 'Turnkey', status: 'Vacant', propertyStatus: 'under_contract', createdAt: '2025-05-05',
      images: ['https://images.unsplash.com/photo-1576941089067-2de3c901e126?w=600&q=80'], mainPhotoIndex: 0,
      location: { address: { streetAddress: '789 Pine Road', city: 'Youngstown', state: 'OH', zipCode: '44502' } },
    },
    stats: {
      views: 128, emailsSent: 64, opens: 12, openRate: 19, buyersMatched: 6,
      interestScore: 35, interestLevel: 'Low', lastActivityAt: ago(60 * 24 * 3),
      recentActivity: [
        { label: 'Sent to buyers', at: ago(60 * 24 * 3) },
      ],
    },
  },
];

const CardPreview = () => {
  const summary = MOCK.map((m) => ({ propertyId: m.property._id, ...m.stats }));
  return (
    <Box sx={{ bgcolor: '#D9D9D9', minHeight: '100vh', p: 3 }}>
      <Box sx={{ bgcolor: '#F7F3E9', borderRadius: 2, p: { xs: 2, md: 3 } }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 2.5 }}>
          <Box>
            <Typography sx={{ fontFamily: '"Playfair Display", Georgia, serif', fontStyle: 'italic', fontWeight: 700, fontSize: '2.1rem', color: '#161616' }}>My Properties</Typography>
            <Typography sx={{ fontSize: '0.88rem', color: '#7C786E' }}>Manage your listings and track their performance.</Typography>
          </Box>
          <Button startIcon={<Plus size={18} />} sx={{ textTransform: 'none', fontWeight: 700, color: '#1B1408', background: 'linear-gradient(135deg, #B88B38 0%, #F1D98F 50%, #B88B38 100%)', borderRadius: '9px', px: 2.25, py: 1 }}>Add New Property</Button>
        </Box>
        <PortfolioOverview summary={summary} />
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          {MOCK.map((m, i) => (
            <SellerPropertyCard key={m.property._id} property={m.property} stats={m.stats} showMarkAsSold onViewReport={() => {}} onDelete={() => {}} onMarkAsSold={() => {}} canSend={i === 0} onSend={() => {}} sending={false} />
          ))}
        </Box>
      </Box>
    </Box>
  );
};

export default CardPreview;
