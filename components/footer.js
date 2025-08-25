import React from 'react';
import {
  Box, Typography, Container,
} from '@mui/material';

export default function AppFooter() {
  return (
    <footer>
      <Box
        style={{
          backgroundColor: "#6B8F8D",
          width: '100%',
          textAlign: 'center',
        }}
      >
        <Container>
          <Typography style={{ color: 'white' }}>©OfferFinder</Typography>
          <Typography style={{ color: 'white' }}>Designed & Developed by Anonymous</Typography>
        </Container>
      </Box>
    </footer>
  );
}
