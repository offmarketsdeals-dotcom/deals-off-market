import React from 'react';
import { useOutletContext } from 'react-router-dom';
import { BuyerDash, SellerDash } from './Dashboards';

// One Buyer Dashboard and one Seller Dashboard, switched by the Buyer View /
// Seller View toggle in the header. Each switches between onboarding and the
// active state from real backend data (see /dashboard/buyer and /dashboard/seller).
const SellerDashboard = () => {
  document.title = 'Dashboard | DealsOffMarket';
  const { mode } = useOutletContext() || {};
  return mode === 'seller' ? <SellerDash /> : <BuyerDash />;
};

export default SellerDashboard;
