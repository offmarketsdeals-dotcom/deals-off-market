import { useEffect, useRef } from 'react';
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import ActivityHub from '../pages/SellerPage/ActivityHub';
import DashboardLayout from '../layouts/DashboardLayout';
import AuthLayout from '../pages/auth/AuthLayout';
import NotFound from '../pages/NotFound';
import Login from '../pages/auth/Login';
import Signup from '../pages/auth/Signup';
import ForgotPassword from '../pages/auth/ForgotPassword';
import EnterOtp from '../pages/auth/EnterOtp';
import Home from '../pages/HomePage/Home.jsx';
import SearchPage from '../pages/SearchPage/SearchPage';
import PropertyDetailPage from '../pages/SearchPage/PropertyDetailPage.jsx';
import UserPropertiesPage from '../pages/SearchPage/UserPropertiesPage.jsx';
import SellerDashboard from '../pages/SellerPage/SellerDashboard';
import Inbox from '../pages/SellerPage/Inbox';
import MyProperties from '../pages/SellerPage/MyProperties';
import MyProfile from '../pages/SellerPage/MyProfile';

import Notifications from '../pages/SellerPage/Notifications';
import PostPropertyForSale from '../pages/SellerPage/PostPropertyForSale';
import Watchlist from '../pages/SellerPage/Watchlist';
import PrivacyPolicy from '../pages/PrivacyPolicy';
import TermsOfUse from '../pages/TermsOfUse';
import BusinessResponsibility from '../pages/BusinessResponsibility';
import RefundPolicy from '../pages/RefundPolicy';
import OurServices from '../pages/OurServices';
import { useApp } from '../context/AppContext.jsx';
import authLoader from "./loaders/auth.loader.js";
import dashboardLoader from "./loaders/dashboard.loader.js";
import Contact from '../pages/Contact';
import SellMyHouseOhio from '../pages/SellMyHouseOhio';
import SoldProperties from '../pages/SoldProperties';
import BuyBox from '../pages/SellerPage/MyBuyBox.jsx';
import PublicBuyBox from '../pages/SellerPage/PublicBuyBox.jsx';
import MatchedDeals from '../pages/SellerPage/MatchedDeals.jsx';
import MyBuyers from '../pages/SellerPage/MyBuyers.jsx';
import Campaigns from '../pages/SellerPage/Campaigns.jsx';
import Subscription from '../pages/SellerPage/Subscription.jsx';
import ExposureReport from '../pages/SellerPage/ExposureReport.jsx';
import LandingLead from '../pages/LandingLead.jsx';

// Loaders read auth through getAuth() so the router can be created once and
// still see the latest auth state (see AppRouter below).
const generateRoutes = (getAuth) => createBrowserRouter([
  //Home Stack
  {
    path: '/',
    element: <MainLayout />,
    children: [
      {index: true, element: <Home />},
      {path: 'search', element: <SearchPage />},
      {path: 'property/:propertyId', element: <PropertyDetailPage/>},
      {path: 'user-properties/:userId', element: <UserPropertiesPage />},
      {path: 'privacy-policy', element: <PrivacyPolicy />},
      {path: 'terms-of-use', element: <TermsOfUse />},
      {path: 'business-responsibility', element: <BusinessResponsibility />},
      {path: 'refund-policy', element: <RefundPolicy />},
      {path: 'contact', element: <Contact />},
      {path: 'our-services', element: <OurServices />},
      // Public, shareable Buy Box link (sent to buyers). Guests can fill it
      // and get auto-registered; logged-in users are redirected to their
      // dashboard Buy Box.
      {path: 'buy-box', element: <PublicBuyBox />},
    ],
  },
  // Sign-up has its own two-panel design, so it sits outside the shared auth layout.
  {
    path: '/signup',
    element: <Signup />,
    loader: () => { const { isAuthenticated, user } = getAuth(); return authLoader(isAuthenticated, user); },
  },
  // Sign-in shares the sign-up design, so it also has its own page.
  {
    path: '/login',
    element: <Login />,
    loader: () => { const { isAuthenticated, user } = getAuth(); return authLoader(isAuthenticated, user); },
  },
  //Authentication Stack
  {
    path: '/',
    element: <AuthLayout />,
    loader: () => { const { isAuthenticated, user } = getAuth(); return authLoader(isAuthenticated, user); },
    children: [
      {path: 'reset', element: <ForgotPassword />},
      {path: 'reset/confirm', element: <EnterOtp />},
    ],
  },
  //Dashboard Stack
  {
    path: '/user',
    element: <DashboardLayout />,
    loader: ({ request }) => { const { isAuthenticated, user } = getAuth(); return dashboardLoader(isAuthenticated, user, new URL(request.url).pathname); },
    children: [
      {path: 'properties', element: <MyProperties />},
      {path: 'properties/:propertyId/report', element: <ExposureReport />},
  
      {path: 'post-property', element: <PostPropertyForSale />},
            {path: 'buy-box', element: <BuyBox />},
            {path: 'matched-deals', element: <MatchedDeals />},
            {path: 'my-buyers', element: <MyBuyers />},
            {path: 'campaigns', element: <Campaigns />},
            {path: 'subscription', element: <Subscription />},
      {path: 'notifications', element: <Notifications />},

 

    ],
  },
  // Dashboards (sidebar shell from the client design)
  {
    path: '/user',
    element: <DashboardLayout />,
    loader: ({ request }) => { const { isAuthenticated, user } = getAuth(); return dashboardLoader(isAuthenticated, user, new URL(request.url).pathname); },
    children: [
      {index: true, element: <SellerDashboard />},
      {path: 'watchlist', element: <Watchlist />},
      {path: 'inbox', element: <Inbox />},
      {path: 'profile', element: <MyProfile />},
      {path: 'buyer-activity', element: <ActivityHub />},
    ],
  },
  // Dana's personal seller lead landing page — direct link only, NOT in any menu.
  {
    path: '/sellmyohiodeal',
    element: <SellMyHouseOhio />,
  },
  // Public "View All Sold Properties" listing (reached from /sellmyohiodeal).
  {
    path: '/sold-properties',
    element: <SoldProperties />,
  },
  // Dedicated ads landing page (no top menu)
  {
    path: '/exclusive-deals',
    element: <LandingLead />,
  },
  // Old/guessed pricing URL goes to the subscription plans (login required there).
  {path: "/pricing", element: <Navigate to="/user/subscription" replace />},
  //Utils
  {path: "*", element: <NotFound />},
]);

let authSnapshot = { isAuthenticated: false, user: null };
let router = null;

export default function AppRouter () {
  const { isAuthenticated, user } = useApp();
  authSnapshot = { isAuthenticated, user };

  // Created once. Re-creating it on every context change remounted the whole
  // page (losing form state / scroll) and re-ran loaders with stale closures.
  if (!router) router = generateRoutes(() => authSnapshot);

  // When auth state changes, re-run the loaders for the current URL so the
  // same redirects happen as before (login -> dashboard, logout -> /login).
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    router.revalidate();
  }, [isAuthenticated, user]);

  return <RouterProvider router={router} />;
}
