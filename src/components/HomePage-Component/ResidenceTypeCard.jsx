import { Card, CardContent, Typography, Box } from '@mui/material';

const ResidenceTypeCard = ({ title, description, svgPath, onClick }) => {
  return (
    <Box
      sx={{ 
        maxWidth: 280,
        height: '100%',
        py:1,
        minWidth: 170,
        borderRadius: 2,
        transition: 'transform 0.2s, box-shadow 0.2s',
        bgcolor: 'secondary.main',
        cursor: 'pointer',
        '&:hover': {
          transform: 'translateY(-5px)',
          boxShadow: '0 8px 16px rgba(0,0,0,0.1)',
        },
      }}
      onClick={onClick}
    >
      <CardContent sx={{ textAlign: 'center', p: 3 }}>
        <Box sx={{ mb: 3, display: 'flex', justifyContent: 'left' }}>
          <img src={svgPath} alt={title} style={{ width: '55px', height: '55px' }} />
        </Box>
        <Typography variant="subtitle2" component="h3" gutterBottom sx={{mb:1, color: "primary.main" ,textAlign:"left",fontWeight:600}}>
          {title}
        </Typography>
        <Typography  sx={{ textAlign:"left",color:"#000",fontWeight:400,fontSize:12 }}>
          {description}
        </Typography>
      </CardContent>
    </Box>
  );
};

export default ResidenceTypeCard; 