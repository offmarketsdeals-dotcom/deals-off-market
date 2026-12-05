import React from 'react';
import { Box, Typography, Grid, Paper, Button, Select, MenuItem, FormControl, InputLabel } from '@mui/material';
import StatsCard from '../../components/Seller-Dashboard-Comp/StatsCard';
import PropertyCard from '../../components/HomePage-Component/PropertyCard';
import PropertyOverviewGraph from '../../components/Seller-Dashboard-Comp/PropertyOverviewGraph';
import RecentTransactions from '../../components/Seller-Dashboard-Comp/RecentTransactions';
import { useQuery } from '@tanstack/react-query';
import ApiService from '../../api/api_service';
import Loader from '../../components/HomePage-Component/Loader';
import Home2Svg from '../../assets/SVG/home2.svg';
import { useApp } from '../../context/AppContext';
import BuyerDashboard from './BuyerDashboard';
import BuyBoxMatchesCard from '../../components/BuyBoxMatchesCard';
import ProfileCompletionCard from '../../components/ProfileCompletionCard';

const SellerDashboard = () => {
  document.title = "Seller Dashboard";
  const { user } = useApp();
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['property-stats'],
    queryFn: () => ApiService.getPropertyStats(),
  });
  const stats = data?.data || {};

  // No explicit role field exists — a user is a SELLER once they post their
  // first property. Until then they get the buyer-focused dashboard, and the
  // seller tools stay locked in the sidebar. (Seller features "open" on first
  // post, per client spec.) We wait for stats to load before deciding so the
  // seller dashboard never flashes for a returning seller.
  if (!isLoading && !isError && (stats.totalProperties || 0) === 0) {
    return <BuyerDashboard />;
  }
  // Percent-change label; blank when there is no previous period to compare.
  const percent = (val) => {
    if (!val) return '';
    const formattedVal = Math.abs(val).toFixed(2);
    return val > 0 ? `+${formattedVal}%` : `-${formattedVal}%`;
  };
  return (
    <Box sx={{ px: { xs: 1, sm: 2, md: 3 }, py: { xs: 1, sm: 2, md: 3 } }}>
      {isLoading ? (
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '70vh' }}>
          <Loader message="Loading dashboard..." color="primary" size={60} fontSize={20} />
        </Box>
      ) : isError ? (
        <Box sx={{ color: 'red', textAlign: 'center', py: 8 }}>{error?.message || 'Failed to load stats.'}</Box>
      ) : (
        <>
      <BuyBoxMatchesCard sx={{ mb: 3 }} />
      <Grid container spacing={2.5} mb={4}>
        <Grid item xs={6} sm={6} md={3}>
          <StatsCard
            title="Total Listings"
            value={stats.totalProperties ?? '-'}
            percentage={''}
            percentageColor="#4CAF50"
            bgColor="#000"
            textColor="white"
          />
        </Grid>
        <Grid item xs={6} sm={6} md={3}>
          <StatsCard
            title="Total Views"
            value={stats.totalViews ?? '-'}
            percentage={''}
            percentageColor="#4CAF50"
            bgColor="#fff"
            textColor="#000"
          />
        </Grid>
        <Grid item xs={6} sm={6} md={3}>
          <StatsCard
            title="Today's Views"
            value={stats.dailyViews?.totalViews ?? '-'}
            percentage={percent(stats.dailyViews?.change)}
            percentageColor={stats.dailyViews?.change >= 0 ? '#4CAF50' : '#F44336'}
            bgColor="#fff"
            textColor="#000"
            period="day"
          />
        </Grid>
        <Grid item xs={6} sm={6} md={3}>
          <StatsCard
            title="Monthly Views"
            value={stats.monthlyViewsStats?.totalViews ?? '-'}
            percentage={percent(stats.monthlyViewsStats?.change)}
            percentageColor={stats.monthlyViewsStats?.change >= 0 ? '#4CAF50' : '#F44336'}
            bgColor="#fff"
            textColor="#000"
            period="month"
          />
        </Grid>
      </Grid>
      <ProfileCompletionCard sx={{ mb: 4 }} />
      <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', md: 'row' }, width: '100%' }}>
        <Box sx={{ width: { xs: '100%', md: '70%' } }}>
          {/* Pass monthlyViews, totalProperties, totalViews to PropertyOverviewGraph */}
          <PropertyOverviewGraph 
            monthlyViews={stats.monthlyViews || []}
            totalProperties={stats.totalProperties || 0}
            totalViews={stats.totalViews || 0}
          />
        </Box>
        <Box sx={{ width: { xs: '100%', md: '35%' } }}>
          <Paper sx={{ p: 2, height: '100%' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography fontSize={16} fontWeight={600}>Best Performance</Typography>
              
            </Box>
            <Box>
              {stats.mostWatchlisted?.property ? (
                (() => {
                  const property = stats.mostWatchlisted.property;
                  let year = '';
                  if (property.createdAt) {
                    year = new Date(property.createdAt).getFullYear();
                  } else if (property.yearBuilt) {
                    year = property.yearBuilt;
                  }
                  return (
            <PropertyCard
              isDetailPage={true}
                      location={property.location?.address?.streetAddress}
                      rooms={property.bedrooms}
                      bathrooms={property.bathrooms}
                      userId={property.user}
                      area={property.area}
                      monthlyRent={property.monthlyRent || ''}
                      tenantStatus={property.status}
                      price={`$${property.price}`}
                      isTurnKey={property.condition === 'Turnkey'}
                      isRehab={property.condition === 'Needs Rehabilitation'}
                      image={property.images[property.mainPhotoIndex || 0]}
                      year={year}
            />
                  );
                })()
              ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', py: 4, minHeight: 200 }}>
                  <img src={Home2Svg} alt="No best performance" style={{ width: 60, height: 60, marginBottom: 12, opacity: 0.7 }} />
                  <Typography color="text.secondary" fontSize={16} sx={{ mb: 1, fontWeight: 500 }}>
                    No performance data yet
                  </Typography>
                  <Typography color="text.secondary" fontSize={14} textAlign="center">
                    Your best performing property will appear here once you have listings with activity.
                  </Typography>
                </Box>
              )}
            </Box>
          </Paper>
        </Box>
      </Box>
      {/* Top Viewed Properties List (optional) */}
      {/* <Box mt={4}><Typography fontWeight={600}>Top Viewed Properties</Typography></Box> */}
      <RecentTransactions properties={stats.topViewedProperties || []} />
      </>
      )}
    </Box>
  );
};

export default SellerDashboard; 