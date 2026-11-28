// ==============================================================================
// ARBINIK_MONEY: Global Country / Region & Timezone Selector Component
// Supports Country Selection, Europe Granular Timezones & 12h/24h Independent Preference
// ==============================================================================

import React, { useState } from 'react';
import {
  Box,
  Button,
  Menu,
  MenuItem,
  Typography,
  Chip,
  Divider,
  ListSubheader,
  ToggleButton,
  ToggleButtonGroup,
} from '@mui/material';
import PublicIcon from '@mui/icons-material/Public';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import { useTimezone } from '../../context/TimezoneContext';
import { CountryTimezoneConfig, SUPPORTED_REGIONS } from '../../config/timezoneConfig';

export const CountrySelector: React.FC = () => {
  const {
    selectedCountry,
    supportedCountries,
    setCountry,
    timeFormat,
    setTimeFormat,
    getTimezoneAbbr,
  } = useTimezone();

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleSelectCountry = async (countryCode: string) => {
    await setCountry(countryCode);
    handleClose();
  };

  const handleTimeFormatChange = async (
    _event: React.MouseEvent<HTMLElement>,
    newFormat: '12h' | '24h' | null
  ) => {
    if (newFormat !== null) {
      await setTimeFormat(newFormat);
    }
  };

  const tzAbbr = getTimezoneAbbr();

  return (
    <Box>
      <Button
        onClick={handleClick}
        variant="outlined"
        size="small"
        startIcon={<PublicIcon sx={{ color: '#60A5FA', fontSize: 18 }} />}
        endIcon={<KeyboardArrowDownIcon sx={{ color: '#94A3B8', fontSize: 16 }} />}
        sx={{
          bgcolor: 'rgba(15, 23, 42, 0.6)',
          borderColor: 'rgba(96, 165, 250, 0.3)',
          color: '#F8FAFC',
          px: 1.5,
          py: 0.6,
          borderRadius: 2.5,
          textTransform: 'none',
          backdropFilter: 'blur(8px)',
          '&:hover': {
            bgcolor: 'rgba(30, 41, 59, 0.8)',
            borderColor: '#60A5FA',
          },
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography component="span" sx={{ fontSize: '1.1rem', lineHeight: 1 }}>
            {selectedCountry.flag}
          </Typography>
          <Typography
            variant="body2"
            sx={{
              fontWeight: 700,
              fontSize: '0.8125rem',
              display: { xs: 'none', sm: 'inline-block' },
            }}
          >
            {selectedCountry.name}
          </Typography>
          <Chip
            label={tzAbbr}
            size="small"
            sx={{
              height: 20,
              fontSize: '0.6875rem',
              fontWeight: 800,
              bgcolor: 'rgba(96, 165, 250, 0.15)',
              color: '#38BDF8',
              border: '1px solid rgba(56, 189, 248, 0.3)',
              px: 0.2,
            }}
          />
        </Box>
      </Button>

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        PaperProps={{
          sx: {
            width: 340,
            maxHeight: 520,
            bgcolor: '#0B1120',
            border: '1px solid rgba(96, 165, 250, 0.25)',
            boxShadow: '0 20px 40px rgba(0, 0, 0, 0.75), 0 0 20px rgba(56, 189, 248, 0.1)',
            borderRadius: 3,
            p: 1,
            color: '#F8FAFC',
          },
        }}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        {/* Header with Title and 12h/24h toggle */}
        <Box sx={{ px: 1.5, py: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#F8FAFC' }}>
              Select Country & Timezone
            </Typography>
            <Chip
              label={selectedCountry.timezone}
              size="small"
              sx={{
                bgcolor: 'rgba(16, 185, 129, 0.15)',
                color: '#34D399',
                fontSize: '0.625rem',
                fontWeight: 700,
                border: '1px solid rgba(52, 211, 153, 0.3)',
              }}
            />
          </Box>

          {/* Independent 12-Hour vs 24-Hour Selector */}
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <AccessTimeIcon sx={{ fontSize: 15, color: '#94A3B8' }} />
              <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 600 }}>
                Clock Format:
              </Typography>
            </Box>
            <ToggleButtonGroup
              value={timeFormat}
              exclusive
              onChange={handleTimeFormatChange}
              size="small"
              sx={{
                height: 26,
                '& .MuiToggleButton-root': {
                  color: '#94A3B8',
                  fontSize: '0.6875rem',
                  fontWeight: 700,
                  px: 1,
                  py: 0,
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  '&.Mui-selected': {
                    bgcolor: 'rgba(56, 189, 248, 0.2)',
                    color: '#38BDF8',
                    borderColor: 'rgba(56, 189, 248, 0.4)',
                  },
                },
              }}
            >
              <ToggleButton value="12h">12-Hour</ToggleButton>
              <ToggleButton value="24h">24-Hour</ToggleButton>
            </ToggleButtonGroup>
          </Box>
        </Box>

        <Divider sx={{ my: 1, borderColor: 'rgba(255, 255, 255, 0.08)' }} />

        {/* Countries grouped by Region */}
        {SUPPORTED_REGIONS.map((region) => {
          const countriesInRegion = supportedCountries.filter((c) => c.region === region);
          if (countriesInRegion.length === 0) return null;

          return (
            <Box key={region}>
              <ListSubheader
                disableSticky
                sx={{
                  bgcolor: 'transparent',
                  color: '#64748B',
                  fontWeight: 800,
                  fontSize: '0.6875rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  lineHeight: '28px',
                  px: 1.5,
                }}
              >
                {region}
              </ListSubheader>

              {countriesInRegion.map((country: CountryTimezoneConfig) => {
                const isSelected = selectedCountry.code === country.code;
                return (
                  <MenuItem
                    key={country.code}
                    onClick={() => handleSelectCountry(country.code)}
                    sx={{
                      borderRadius: 2,
                      mx: 0.5,
                      my: 0.2,
                      py: 0.8,
                      px: 1.5,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      bgcolor: isSelected ? 'rgba(56, 189, 248, 0.12)' : 'transparent',
                      border: isSelected ? '1px solid rgba(56, 189, 248, 0.35)' : '1px solid transparent',
                      '&:hover': {
                        bgcolor: 'rgba(56, 189, 248, 0.08)',
                      },
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Typography sx={{ fontSize: '1.25rem', lineHeight: 1 }}>
                        {country.flag}
                      </Typography>
                      <Box>
                        <Typography
                          variant="body2"
                          sx={{
                            fontWeight: isSelected ? 800 : 600,
                            color: isSelected ? '#38BDF8' : '#F1F5F9',
                            fontSize: '0.8125rem',
                          }}
                        >
                          {country.name}
                        </Typography>
                        <Typography
                          variant="caption"
                          sx={{
                            color: '#64748B',
                            fontSize: '0.6875rem',
                            display: 'block',
                          }}
                        >
                          {country.timezone} ({country.tzAbbreviation})
                        </Typography>
                      </Box>
                    </Box>

                    {isSelected && (
                      <CheckCircleIcon sx={{ fontSize: 18, color: '#38BDF8' }} />
                    )}
                  </MenuItem>
                );
              })}
            </Box>
          );
        })}
      </Menu>
    </Box>
  );
};