import React from 'react';
import { Box, Typography, Paper, FormControl, Select, MenuItem, Grid } from '@mui/material';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

// Helper to get month name from number
const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const PropertyOverviewGraph = ({ monthlyViews = [], totalProperties = 0, totalViews = 0 }) => {
  // Prepare data for chart
  const chartLabels = monthNames;
  // Map monthlyViews to the correct month index
  const viewsData = Array(12).fill(0);
  monthlyViews.forEach(({ month, views }) => {
    const idx = parseInt(month, 10) - 1;
    if (idx >= 0 && idx < 12) viewsData[idx] = views;
  });

  const data = {
    labels: chartLabels,
    datasets: [
      {
        label: 'Views',
        data: viewsData,
        fill: true,
        backgroundColor: 'rgba(196, 154, 0, 0.3)',
        borderColor: '#C49A00',
        pointBackgroundColor: '#C49A00',
        pointBorderColor: '#fff',
        pointRadius: 5,
        pointHoverRadius: 7,
        tension: 0.4,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: false,
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            let label = context.dataset.label || '';
            if (label) {
              label += ': ';
            }
            if (context.parsed.y !== null) {
              label += context.parsed.y + ' views';
            }
            return label;
          }
        },
        backgroundColor: '#000',
        titleColor: '#fff',
        bodyColor: '#fff',
        borderColor: '#C49A00',
        borderWidth: 1,
        caretPadding: 10,
      }
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
        ticks: {
            color: '#6C6C6C'
        },
      },
      y: {
        grid: {
          color: 'rgba(0, 0, 0, 0.05)',
        },
        ticks: {
            display: false
        },
      },
    },
  };

  return (
    <Paper sx={{ p: 2, height: '100%', width: '100%' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography fontSize={18} fontWeight={600}>Property Overview</Typography>

      </Box>

      
      <Box sx={{ height: 300 }}>
        <Line data={data} options={options} />
      </Box>
    </Paper>
  );
};

export default PropertyOverviewGraph; 