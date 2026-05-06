import React, { useState, useEffect } from 'react';
import { Box, Typography, Paper, Stack, Divider } from '@mui/material';

const CapRateCalculator = ({ property }) => {
  const [grossIncome, setGrossIncome] = useState('0'); // per year
  const [operatingExpenses, setOperatingExpenses] = useState('0'); // per year
  const [propertyValue, setPropertyValue] = useState('0'); // in dollars

  // Auto-fill fields when property data is available
  useEffect(() => {
    if (property) {
      // Auto-fill property value with the property price
      if (property.price) {
        setPropertyValue(property.price.toString());
      }
      
      // Auto-fill gross income if available
      if (property.grossIncome) {
        setGrossIncome(property.grossIncome.toString());
      }
      
      // Auto-fill operating expenses if available
      if (property.operatingExpenses) {
        setOperatingExpenses(property.operatingExpenses.toString());
      }
    }
  }, [property]);

  // Calculations
  const noi = Number(grossIncome) - Number(operatingExpenses);
  const capRate = propertyValue && Number(propertyValue) !== 0 ? ((noi / Number(propertyValue)) * 100).toFixed(1) : '';
  const paybackTime = noi > 0 && Number(propertyValue) !== 0 ? (Number(propertyValue) / noi).toFixed(1) : '';

  // Helper for formatting numbers with commas
  const formatNumber = (val) => {
    const num = Number(val);
    return !isNaN(num) && isFinite(num) ? num.toLocaleString() : '';
  };

  return (
    <Box sx={{ mt: 4, bgcolor: '#fff', borderRadius: 2, p: 2, boxShadow: 1 }}>
      <Typography fontSize={18} fontWeight={600} color="#6C6C6C" mb={0.5}>
        Cap Rate Calculator
      </Typography>
      <Typography fontSize={12} color="#979797" mb={2}>
        Use the Cap Rate Calculator to quickly assess a property's return on investment. It helps you compare potential deals based on income and value.
      </Typography>
      {/* Property Value First */}
      <div style={{ marginBottom: 16 }}>
        <label style={{ display: 'block', fontSize: 12, color: '#6C6C6C', marginBottom: 4 }}>Property Value</label>
        <div style={{ display: 'flex', alignItems: 'center', background: '#fafafa', borderRadius: 4, padding: '4px 8px' }}>
          <span style={{ color: '#979797', marginRight: 4 }}>$</span>
          <input
            type="number"
            value={propertyValue === '' ? '0' : propertyValue}
            onChange={e => {
              const val = e.target.value.replace(/^0+(?=\d)/, '');
              setPropertyValue(val === '' ? '' : val);
            }}
            style={{
              border: 'none',
              outline: 'none',
              background: 'transparent',
              fontSize: 15,
              width: '100%',
              padding: '6px 0',
              color: '#333',
            }}
            min="0"
          />
        </div>
      </div>
      {/* Gross Income Second */}
      <div style={{ marginBottom: 18 }}>
        <label style={{ display: 'block', fontSize: 12, color: '#6C6C6C', marginBottom: 4 }}>Gross Income (per year)</label>
        <div style={{ display: 'flex', alignItems: 'center', background: '#fafafa', borderRadius: 4, padding: '4px 8px' }}>
          <span style={{ color: '#979797', marginRight: 4 }}>$</span>
          <input
            type="number"
            value={grossIncome === '' ? '0' : grossIncome}
            onChange={e => {
              const val = e.target.value.replace(/^0+(?=\d)/, '');
              setGrossIncome(val === '' ? '' : val);
            }}
            style={{
              border: 'none',
              outline: 'none',
              background: 'transparent',
              fontSize: 15,
              width: '100%',
              padding: '6px 0',
              color: '#333',
            }}
            min="0"
          />
        </div>
      </div>
      {/* Operating Expenses Third */}
      <div style={{ marginBottom: 16 }}>
        <label style={{ display: 'block', fontSize: 12, color: '#6C6C6C', marginBottom: 4 }}>Operating Expenses (per year)</label>
        <div style={{ display: 'flex', alignItems: 'center', background: '#fafafa', borderRadius: 4, padding: '4px 8px' }}>
          <span style={{ color: '#979797', marginRight: 4 }}>$</span>
          <input
            type="number"
            value={operatingExpenses === '' ? '0' : operatingExpenses}
            onChange={e => {
              const val = e.target.value.replace(/^0+(?=\d)/, '');
              setOperatingExpenses(val === '' ? '' : val);
            }}
            style={{
              border: 'none',
              outline: 'none',
              background: 'transparent',
              fontSize: 15,
              width: '100%',
              padding: '6px 0',
              color: '#333',
            }}
            min="0"
          />
        </div>
      </div>
      <Paper elevation={0} sx={{ mt: 2, bgcolor: '#FAF5E2', borderRadius: 2, p: 2 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
          <Typography fontSize={18} fontWeight={600} color="#6C6C6C">Cap Rate (%):</Typography>
          <Typography fontSize={19} fontWeight={600} color="#6C6C6C">{capRate !== '' ? `${capRate}%` : ''}</Typography>
        </Stack>
        <Divider sx={{ mb: 1, color: "#6C6C6C", borderColor: "#6C6C6C", borderWidth: 1 }} />
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography fontSize={12} color="#6C6C6C">Net Operating Income (NOI):</Typography>
          <Typography fontSize={12} color="#6C6C6C">{grossIncome !== '' && operatingExpenses !== '' ? `$${formatNumber(noi)}` : ''}</Typography>
        </Stack>
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography fontSize={12} color="#6C6C6C">Estimated Property Value:</Typography>
          <Typography fontSize={12} color="#6C6C6C">{propertyValue !== '' ? `$${formatNumber(propertyValue)}` : ''}</Typography>
        </Stack>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography fontSize={12} color="#6C6C6C">Payback Time (Years):</Typography>
          <Typography fontSize={12} color="#6C6C6C">{paybackTime !== '' ? formatNumber(paybackTime) : ''}</Typography>
        </Stack>
      </Paper>
    </Box>
  );
};

export default CapRateCalculator; 