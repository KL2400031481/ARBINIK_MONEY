import React from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Stack,
  Chip,
  Divider,
  Paper,
  Button,
} from '@mui/material';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import CodeIcon from '@mui/icons-material/Code';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import SpeedIcon from '@mui/icons-material/Speed';
import PublicIcon from '@mui/icons-material/Public';
import SecurityIcon from '@mui/icons-material/Security';
import EmailIcon from '@mui/icons-material/Email';
import LanguageIcon from '@mui/icons-material/Language';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import FormatQuoteIcon from '@mui/icons-material/FormatQuote';
import { ARBINIK_COLORS, ARBINIK_BRAND } from '../../config/designTokens';

export const ProfileDetails: React.FC = () => {
  const competencies = [
    {
      title: 'Distributed Double-Entry Ledgers',
      desc: 'Architecting zero-discrepancy financial accounting engines with ACID transaction isolation in PostgreSQL.',
      icon: <AccountBalanceIcon sx={{ color: '#24C8F5', fontSize: 26 }} />,
    },
    {
      title: 'Global Multi-Currency Engine (16 FX)',
      desc: 'Seamless real-time foreign exchange and multi-currency wallet transfers across 16+ connected world currencies.',
      icon: <PublicIcon sx={{ color: '#168BFF', fontSize: 26 }} />,
    },
    {
      title: 'AI Financial Intelligence Foundation',
      desc: 'Intelligent transaction categorization, predictive monthly spend forecasting, and personalized financial insights.',
      icon: <AutoAwesomeIcon sx={{ color: '#24C8F5', fontSize: 26 }} />,
    },
    {
      title: 'High-Resilience SRE Architecture',
      desc: 'Prometheus metrics, Grafana dashboards, circuit-breakers, and automated ledger reconciliation achieving 99.99% SLA.',
      icon: <SpeedIcon sx={{ color: '#10B981', fontSize: 26 }} />,
    },
    {
      title: 'Zero-Trust Security & Fraud Defense',
      desc: 'Multi-factor authentication, cryptographic token security, real-time risk scoring, and anti-fraud monitoring.',
      icon: <SecurityIcon sx={{ color: '#1264D8', fontSize: 26 }} />,
    },
    {
      title: 'Modern FinTech UX Engineering',
      desc: 'Ultra-responsive React 18, TypeScript, Material UI 6, and 3D personalized banking card visual architectures.',
      icon: <CodeIcon sx={{ color: '#24C8F5', fontSize: 26 }} />,
    },
  ];

  return (
    <Box sx={{ color: '#FFFFFF' }}>
      {/* Executive Bio & Leadership Statement */}
      <Card
        sx={{
          bgcolor: '#0B1F3A',
          border: '1.5px solid rgba(36, 200, 245, 0.25)',
          borderRadius: 4,
          mb: 4,
          p: { xs: 2.5, sm: 3.5 },
          boxShadow: '0 16px 40px rgba(7, 21, 43, 0.8)',
        }}
      >
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={3} alignItems={{ xs: 'flex-start', md: 'center' }} justifyContent="space-between" sx={{ mb: 3 }}>
          <Box>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
              <Chip
                icon={<VerifiedUserIcon sx={{ fontSize: '14px !important', color: '#24C8F5' }} />}
                label="EXECUTIVE LEADERSHIP PROFILE"
                size="small"
                sx={{
                  bgcolor: 'rgba(36, 200, 245, 0.12)',
                  color: '#24C8F5',
                  fontWeight: 800,
                  fontSize: '0.72rem',
                  border: '1px solid rgba(36, 200, 245, 0.35)',
                }}
              />
              <Chip
                label="VERIFIED CREATOR"
                size="small"
                sx={{
                  bgcolor: 'rgba(16, 185, 129, 0.15)',
                  color: '#10B981',
                  fontWeight: 800,
                  fontSize: '0.72rem',
                  border: '1px solid rgba(16, 185, 129, 0.35)',
                }}
              />
            </Stack>
            <Typography variant="h4" sx={{ fontWeight: 800, fontFamily: '"Outfit", sans-serif', color: '#FFFFFF', mb: 0.5 }}>
              Nikhil Kumar (NIK)
            </Typography>
            <Typography variant="subtitle1" sx={{ color: '#24C8F5', fontWeight: 700 }}>
              CEO & Founder • ARBINIK_MONEY — Digital Financial Ecosystem
            </Typography>
          </Box>

          <Stack direction="row" spacing={1.5} flexWrap="wrap">
            <Button
              variant="outlined"
              size="small"
              startIcon={<EmailIcon />}
              href="mailto:nikhil.kumar@arbinik.com"
              sx={{
                borderColor: 'rgba(36, 200, 245, 0.4)',
                color: '#24C8F5',
                fontWeight: 700,
                textTransform: 'none',
                borderRadius: 2,
                '&:hover': { borderColor: '#24C8F5', bgcolor: 'rgba(36, 200, 245, 0.1)' },
              }}
            >
              Contact CEO Office
            </Button>
            <Button
              variant="outlined"
              size="small"
              startIcon={<LanguageIcon />}
              href="https://arbinik.com"
              target="_blank"
              sx={{
                borderColor: 'rgba(255, 255, 255, 0.15)',
                color: '#DCEBFF',
                fontWeight: 600,
                textTransform: 'none',
                borderRadius: 2,
                '&:hover': { borderColor: '#24C8F5', color: '#FFFFFF' },
              }}
            >
              Official Portal
            </Button>
          </Stack>
        </Stack>

        <Divider sx={{ borderColor: 'rgba(255, 255, 255, 0.08)', mb: 3 }} />

        {/* Founder Quotation */}
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2.5, sm: 3 },
            bgcolor: '#07152B',
            border: '1px solid rgba(36, 200, 245, 0.25)',
            borderLeft: '4px solid #24C8F5',
            borderRadius: 3,
            position: 'relative',
            mb: 3,
          }}
        >
          <FormatQuoteIcon
            sx={{
              position: 'absolute',
              top: 10,
              right: 15,
              fontSize: 48,
              color: 'rgba(36, 200, 245, 0.1)',
            }}
          />
          <Typography
            variant="body1"
            sx={{
              fontSize: { xs: '0.95rem', sm: '1.05rem' },
              lineHeight: 1.8,
              color: '#FFFFFF',
              fontWeight: 400,
              mb: 1.5,
            }}
          >
            "Building a trusted, intelligent and inclusive financial ecosystem for India and the world. 
            At <strong>ARBINIK_MONEY</strong>, our commitment is to engineer high-resilience financial technology that ensures 
            every transfer is instantaneous, every ledger balance is provably accurate, and every user possesses complete financial clarity."
          </Typography>
          <Typography variant="subtitle2" sx={{ color: '#24C8F5', fontWeight: 700 }}>
            — Nikhil Kumar, CEO & Founder
          </Typography>
        </Paper>

        {/* Organization & Credential Matrix */}
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6} md={3}>
            <Box sx={{ p: 2, bgcolor: 'rgba(7, 21, 43, 0.7)', borderRadius: 2.5, border: '1px solid rgba(255, 255, 255, 0.08)' }}>
              <Typography variant="caption" sx={{ color: '#DCEBFF', fontWeight: 700, display: 'block', fontSize: '0.7rem' }}>
                ORGANIZATION
              </Typography>
              <Typography variant="subtitle2" sx={{ color: '#FFFFFF', fontWeight: 800, mt: 0.5 }}>
                {ARBINIK_BRAND.organization}
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Box sx={{ p: 2, bgcolor: 'rgba(7, 21, 43, 0.7)', borderRadius: 2.5, border: '1px solid rgba(255, 255, 255, 0.08)' }}>
              <Typography variant="caption" sx={{ color: '#DCEBFF', fontWeight: 700, display: 'block', fontSize: '0.7rem' }}>
                FOUNDER TENURE
              </Typography>
              <Typography variant="subtitle2" sx={{ color: '#24C8F5', fontWeight: 800, mt: 0.5 }}>
                Verified Since {ARBINIK_BRAND.foundedYear}
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Box sx={{ p: 2, bgcolor: 'rgba(7, 21, 43, 0.7)', borderRadius: 2.5, border: '1px solid rgba(255, 255, 255, 0.08)' }}>
              <Typography variant="caption" sx={{ color: '#DCEBFF', fontWeight: 700, display: 'block', fontSize: '0.7rem' }}>
                HEADQUARTERS & REACH
              </Typography>
              <Typography variant="subtitle2" sx={{ color: '#FFFFFF', fontWeight: 800, mt: 0.5 }}>
                {ARBINIK_BRAND.location}
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Box sx={{ p: 2, bgcolor: 'rgba(7, 21, 43, 0.7)', borderRadius: 2.5, border: '1px solid rgba(255, 255, 255, 0.08)' }}>
              <Typography variant="caption" sx={{ color: '#DCEBFF', fontWeight: 700, display: 'block', fontSize: '0.7rem' }}>
                MEMBERSHIP REFERENCE
              </Typography>
              <Typography variant="subtitle2" sx={{ color: '#10B981', fontWeight: 800, mt: 0.5, fontFamily: 'monospace' }}>
                ABK-FNDR-2026-0001
              </Typography>
            </Box>
          </Grid>
        </Grid>
      </Card>

      {/* Architectural Competencies */}
      <Box sx={{ mb: 2 }}>
        <Typography variant="h5" sx={{ fontWeight: 800, fontFamily: '"Outfit", sans-serif', color: '#FFFFFF', mb: 1 }}>
          Core Architectural Competencies & Leadership
        </Typography>
        <Typography variant="body2" sx={{ color: '#DCEBFF', mb: 3 }}>
          Engineering pillars established under the technical direction of Nikhil Kumar.
        </Typography>

        <Grid container spacing={2.5}>
          {competencies.map((comp) => (
            <Grid item xs={12} sm={6} md={4} key={comp.title}>
              <Card
                sx={{
                  height: '100%',
                  bgcolor: '#0B1F3A',
                  border: '1px solid rgba(36, 200, 245, 0.2)',
                  borderRadius: 3.5,
                  p: 1,
                  transition: 'all 0.25s ease',
                  '&:hover': {
                    borderColor: '#24C8F5',
                    transform: 'translateY(-3px)',
                    boxShadow: '0 12px 28px rgba(36, 200, 245, 0.2)',
                  },
                }}
              >
                <CardContent sx={{ p: 2 }}>
                  <Box sx={{ mb: 1.5, p: 1, bgcolor: 'rgba(7, 21, 43, 0.8)', borderRadius: 2, display: 'inline-block' }}>
                    {comp.icon}
                  </Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#FFFFFF', mb: 1 }}>
                    {comp.title}
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#DCEBFF', lineHeight: 1.6, fontSize: '0.85rem' }}>
                    {comp.desc}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>
    </Box>
  );
};
