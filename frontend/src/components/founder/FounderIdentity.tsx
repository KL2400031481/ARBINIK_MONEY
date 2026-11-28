import React from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Stack,
  Chip,
  Button,
  Paper,
  Divider,
} from '@mui/material';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import PublicIcon from '@mui/icons-material/Public';
import ShieldIcon from '@mui/icons-material/Shield';
import FormatQuoteIcon from '@mui/icons-material/FormatQuote';
import DownloadIcon from '@mui/icons-material/Download';
import { ProfilePhoto } from './ProfilePhoto';
import arbinikLogoSrc from '../../assets/arbinik-logo.jpg';
import { ARBINIK_BRAND } from '../../config/designTokens';

interface FounderIdentityProps {
  onSelectTab?: (tabKey: string) => void;
}

export const FounderIdentity: React.FC<FounderIdentityProps> = ({ onSelectTab }) => {
  return (
    <Card
      sx={{
        bgcolor: '#0B1F3A',
        border: '1.5px solid rgba(36, 200, 245, 0.3)',
        borderRadius: 4.5,
        overflow: 'hidden',
        boxShadow: '0 24px 60px rgba(4, 12, 26, 0.85)',
        position: 'relative',
        mb: 4,
        backgroundImage: `
          radial-gradient(ellipse at 90% 10%, rgba(36, 200, 245, 0.15) 0%, transparent 60%),
          radial-gradient(ellipse at 10% 90%, rgba(18, 100, 216, 0.2) 0%, transparent 60%),
          linear-gradient(180deg, #0B1F3A 0%, #07152B 100%)
        `,
      }}
    >
      {/* Top Cyan Accent Strip */}
      <Box
        sx={{
          height: 5,
          background: 'linear-gradient(90deg, #24C8F5 0%, #168BFF 50%, #1264D8 100%)',
        }}
      />

      <CardContent sx={{ p: { xs: 2.5, sm: 3.5, md: 4.5 } }}>
        <Grid container spacing={{ xs: 3, md: 4.5 }} alignItems="center">
          {/* Founder Original Photograph Column */}
          <Grid item xs={12} sm={4.5} md={3.8} lg={3.2}>
            <Box sx={{ position: 'relative', textAlign: 'center' }}>
              {/* Cyan Glow Backplate */}
              <Box
                sx={{
                  position: 'absolute',
                  top: -8,
                  left: -8,
                  right: -8,
                  bottom: -8,
                  borderRadius: 4.5,
                  background: 'linear-gradient(135deg, rgba(36, 200, 245, 0.35) 0%, rgba(18, 100, 216, 0.25) 100%)',
                  filter: 'blur(12px)',
                  zIndex: 0,
                }}
              />

              {/* Framed Photo Container */}
              <Box
                sx={{
                  position: 'relative',
                  zIndex: 1,
                  borderRadius: 4,
                  p: 0.8,
                  bgcolor: '#07152B',
                  border: '2px solid rgba(36, 200, 245, 0.45)',
                  boxShadow: '0 16px 36px rgba(0, 0, 0, 0.7)',
                }}
              >
                <ProfilePhoto
                  variant="hero"
                  showBorder={false}
                  showGlow={false}
                  height={370}
                />

                {/* Sub-caption overlay */}
                <Box
                  sx={{
                    mt: 1.5,
                    py: 1,
                    px: 1.5,
                    bgcolor: 'rgba(11, 31, 58, 0.95)',
                    borderRadius: 2,
                    textAlign: 'center',
                    border: '1px solid rgba(36, 200, 245, 0.25)',
                  }}
                >
                  <Typography
                    variant="subtitle2"
                    sx={{
                      fontFamily: '"Outfit", sans-serif',
                      fontWeight: 800,
                      color: '#FFFFFF',
                      fontSize: '0.95rem',
                      lineHeight: 1.1,
                    }}
                  >
                    Nikhil Kumar (NIK)
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{
                      color: '#24C8F5',
                      fontWeight: 800,
                      fontSize: '0.72rem',
                      display: 'block',
                      letterSpacing: '0.06em',
                      mt: 0.3,
                    }}
                  >
                    CEO & FOUNDER
                  </Typography>
                </Box>
              </Box>
            </Box>
          </Grid>

          {/* Founder Identity & Information Column */}
          <Grid item xs={12} sm={7.5} md={8.2} lg={8.8}>
            <Box>
              {/* Badges Stack */}
              <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ gap: 1, mb: 1.8 }}>
                <Chip
                  icon={<Box component="img" src={arbinikLogoSrc} sx={{ width: 14, height: 14, borderRadius: 0.5 }} />}
                  label="ARBINIK_MONEY — DIGITAL FINANCIAL ECOSYSTEM"
                  size="small"
                  sx={{
                    bgcolor: 'rgba(36, 200, 245, 0.12)',
                    color: '#24C8F5',
                    fontWeight: 800,
                    border: '1px solid rgba(36, 200, 245, 0.35)',
                    fontSize: '0.72rem',
                    letterSpacing: '0.04em',
                  }}
                />
                <Chip
                  icon={<VerifiedUserIcon sx={{ fontSize: '14px !important', color: '#10B981' }} />}
                  label="VERIFIED FOUNDER SINCE 2026"
                  size="small"
                  sx={{
                    bgcolor: 'rgba(16, 185, 129, 0.12)',
                    color: '#10B981',
                    fontWeight: 800,
                    border: '1px solid rgba(16, 185, 129, 0.35)',
                    fontSize: '0.72rem',
                  }}
                />
                <Chip
                  icon={<PublicIcon sx={{ fontSize: '14px !important', color: '#168BFF' }} />}
                  label="16 WORLD FX CURRENCIES CONNECTED"
                  size="small"
                  sx={{
                    bgcolor: 'rgba(22, 139, 255, 0.12)',
                    color: '#168BFF',
                    fontWeight: 800,
                    border: '1px solid rgba(22, 139, 255, 0.35)',
                    fontSize: '0.72rem',
                  }}
                />
              </Stack>

              {/* Title & Organization */}
              <Typography
                variant="h2"
                sx={{
                  fontFamily: '"Outfit", sans-serif',
                  fontWeight: 900,
                  fontSize: { xs: '2rem', sm: '2.5rem', md: '3.1rem' },
                  lineHeight: 1.1,
                  letterSpacing: '-0.02em',
                  color: '#FFFFFF',
                  mb: 0.8,
                }}
              >
                NIKHIL KUMAR <span style={{ color: '#24C8F5', fontWeight: 800 }}>(NIK)</span>
              </Typography>

              <Typography
                variant="h5"
                sx={{
                  fontFamily: '"Outfit", sans-serif',
                  fontWeight: 700,
                  color: '#DCEBFF',
                  mb: 2.5,
                  fontSize: { xs: '1.05rem', sm: '1.25rem' },
                }}
              >
                CEO & Founder • <span style={{ color: '#24C8F5' }}>ARBINIK_MONEY</span>
              </Typography>

              {/* Executive Vision Narrative Quote */}
              <Paper
                elevation={0}
                sx={{
                  p: { xs: 2.2, sm: 2.8 },
                  bgcolor: '#07152B',
                  border: '1px solid rgba(36, 200, 245, 0.25)',
                  borderLeft: '4px solid #24C8F5',
                  borderRadius: 3,
                  mb: 3,
                  position: 'relative',
                }}
              >
                <FormatQuoteIcon
                  sx={{
                    position: 'absolute',
                    top: 10,
                    right: 15,
                    fontSize: 44,
                    color: 'rgba(36, 200, 245, 0.12)',
                  }}
                />
                <Typography
                  variant="body1"
                  sx={{
                    fontSize: { xs: '0.92rem', sm: '1.02rem' },
                    lineHeight: 1.75,
                    color: '#FFFFFF',
                    fontWeight: 400,
                    mb: 1,
                  }}
                >
                  "Building a trusted, intelligent and inclusive financial ecosystem for India and the world."
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    fontSize: '0.85rem',
                    color: '#DCEBFF',
                    lineHeight: 1.6,
                  }}
                >
                  "Your Money. Connected. Intelligent. Resilient. Engineered to connect sovereign currencies with digital certainty."
                </Typography>
              </Paper>

              {/* Metadata Badges */}
              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={12} sm={4}>
                  <Box sx={{ p: 1.8, bgcolor: 'rgba(7, 21, 43, 0.7)', borderRadius: 2.5, border: '1px solid rgba(255, 255, 255, 0.08)' }}>
                    <Typography variant="caption" sx={{ color: '#DCEBFF', fontWeight: 700, display: 'block', fontSize: '0.68rem' }}>
                      ORGANIZATION
                    </Typography>
                    <Typography variant="subtitle2" sx={{ color: '#FFFFFF', fontWeight: 800 }}>
                      {ARBINIK_BRAND.organization}
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Box sx={{ p: 1.8, bgcolor: 'rgba(7, 21, 43, 0.7)', borderRadius: 2.5, border: '1px solid rgba(255, 255, 255, 0.08)' }}>
                    <Typography variant="caption" sx={{ color: '#DCEBFF', fontWeight: 700, display: 'block', fontSize: '0.68rem' }}>
                      GLOBAL REACH
                    </Typography>
                    <Typography variant="subtitle2" sx={{ color: '#24C8F5', fontWeight: 800 }}>
                      {ARBINIK_BRAND.location}
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Box sx={{ p: 1.8, bgcolor: 'rgba(7, 21, 43, 0.7)', borderRadius: 2.5, border: '1px solid rgba(255, 255, 255, 0.08)' }}>
                    <Typography variant="caption" sx={{ color: '#DCEBFF', fontWeight: 700, display: 'block', fontSize: '0.68rem' }}>
                      FOUNDER IDENTIFIER
                    </Typography>
                    <Typography variant="subtitle2" sx={{ color: '#10B981', fontWeight: 800, fontFamily: 'monospace' }}>
                      ABK-FNDR-2026-0001
                    </Typography>
                  </Box>
                </Grid>
              </Grid>

              {/* Quick Navigation Action Buttons */}
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <Button
                  variant="contained"
                  startIcon={<CreditCardIcon />}
                  onClick={() => onSelectTab && onSelectTab('cards')}
                  sx={{
                    background: 'linear-gradient(135deg, #1264D8 0%, #24C8F5 100%)',
                    color: '#FFFFFF',
                    fontWeight: 800,
                    px: 3,
                    py: 1.2,
                    borderRadius: 2.5,
                    textTransform: 'none',
                    boxShadow: '0 8px 24px rgba(18, 100, 216, 0.4)',
                    '&:hover': {
                      background: 'linear-gradient(135deg, #24C8F5 0%, #1264D8 100%)',
                      boxShadow: '0 12px 28px rgba(36, 200, 245, 0.5)',
                    },
                  }}
                >
                  Personalized Cards Studio
                </Button>
                <Button
                  variant="outlined"
                  onClick={() => onSelectTab && onSelectTab('signature')}
                  sx={{
                    borderColor: 'rgba(36, 200, 245, 0.4)',
                    color: '#24C8F5',
                    fontWeight: 700,
                    px: 2.5,
                    py: 1.2,
                    borderRadius: 2.5,
                    textTransform: 'none',
                    '&:hover': {
                      borderColor: '#24C8F5',
                      bgcolor: 'rgba(36, 200, 245, 0.1)',
                    },
                  }}
                >
                  Signature & Corporate Documents
                </Button>
                <Button
                  variant="outlined"
                  onClick={() => onSelectTab && onSelectTab('achievements')}
                  sx={{
                    borderColor: 'rgba(255, 255, 255, 0.15)',
                    color: '#DCEBFF',
                    fontWeight: 600,
                    px: 2.5,
                    py: 1.2,
                    borderRadius: 2.5,
                    textTransform: 'none',
                    '&:hover': {
                      borderColor: '#24C8F5',
                      color: '#FFFFFF',
                    },
                  }}
                >
                  Platform Achievements
                </Button>
              </Stack>
            </Box>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
};
