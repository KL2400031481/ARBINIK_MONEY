// ==============================================================================
// ARBINIK_MONEY: Header Live Clock Component
// Real-time ticking date/time display with automated Daylight Saving & IANA Timezone
// ==============================================================================

import React, { useState, useEffect } from 'react';
import { Box, Typography } from '@mui/material';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import { useTimezone } from '../../context/TimezoneContext';

export const HeaderLiveClock: React.FC = () => {
  const { selectedCountry, formatDateTime } = useTimezone();
  const [currentTime, setCurrentTime] = useState<Date>(new Date());

  useEffect(() => {
    // Tick exactly every second
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formattedDateTime = formatDateTime(currentTime);

  return (
    <Box
      sx={{
        display: { xs: 'none', lg: 'flex' },
        alignItems: 'center',
        gap: 1.2,
        px: 1.8,
        py: 0.6,
        borderRadius: 2.5,
        bgcolor: 'rgba(15, 23, 42, 0.75)',
        border: '1px solid rgba(96, 165, 250, 0.25)',
        boxShadow: '0 0 16px rgba(0, 0, 0, 0.35)',
        backdropFilter: 'blur(8px)',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#60A5FA',
        }}
      >
        <AccessTimeIcon sx={{ fontSize: 18, animation: 'pulse 2s infinite' }} />
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Typography
          variant="caption"
          sx={{
            fontWeight: 800,
            color: '#F8FAFC',
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
            fontSize: '0.75rem',
          }}
        >
          {selectedCountry.flag} {selectedCountry.name}
        </Typography>

        <Typography variant="caption" sx={{ color: '#64748B' }}>
          •
        </Typography>

        <Typography
          variant="caption"
          sx={{
            fontFamily: '"JetBrains Mono", monospace',
            fontWeight: 700,
            color: '#38BDF8',
            fontSize: '0.8125rem',
            letterSpacing: '0.02em',
          }}
        >
          {formattedDateTime}
        </Typography>
      </Box>
    </Box>
  );
};
