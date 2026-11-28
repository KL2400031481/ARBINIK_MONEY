import React from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Stack,
  Chip,
  LinearProgress,
} from '@mui/material';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import PublicIcon from '@mui/icons-material/Public';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import SpeedIcon from '@mui/icons-material/Speed';
import SecurityIcon from '@mui/icons-material/Security';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

export const Achievements: React.FC = () => {
  const stats = [
    { label: 'Ledger Balancing Precision', value: '100%', sub: 'Double-entry ACID verified', color: '#10B981' },
    { label: 'Global FX Currencies', value: '16 FX', sub: 'Interconnected cross-border network', color: '#24C8F5' },
    { label: 'Average Core API Latency', value: '78 ms', sub: 'Optimized Spring Boot 3 & Java 21', color: '#168BFF' },
    { label: 'Target System Availability', value: '99.99%', sub: 'SRE Prometheus & Grafana monitored', color: '#24C8F5' },
  ];

  const milestones = [
    {
      quarter: 'PHASE 2',
      year: '2026',
      title: 'Advanced AI Financial Intelligence Platform',
      desc: 'Engineered Phase 1 & 2 AI assistant with real-time transaction understanding, predictive monthly spend forecasting, and smart budget advice.',
      badge: 'DELIVERED',
      badgeColor: '#10B981',
      icon: <AutoAwesomeIcon sx={{ color: '#24C8F5', fontSize: 24 }} />,
      progress: 100,
    },
    {
      quarter: 'GLOBAL PAY',
      year: '2026',
      title: 'ARBINIK Global Pay Hub (16 World Currencies)',
      desc: 'Built the international payment clearing hub supporting Send Globally in 16 FX currencies, QR Scan & Pay, and international beneficiary directories.',
      badge: 'ACTIVE & LIVE',
      badgeColor: '#24C8F5',
      icon: <PublicIcon sx={{ color: '#168BFF', fontSize: 24 }} />,
      progress: 100,
    },
    {
      quarter: 'CORE SRE',
      year: '2026',
      title: 'Centralized Site Reliability & Resilience Engine',
      desc: 'Implemented Prometheus metrics scraping, Grafana SLA telemetry, transaction rate limiters, circuit breakers, and automated ledger reconciliation.',
      badge: 'OPERATIONAL',
      badgeColor: '#10B981',
      icon: <SpeedIcon sx={{ color: '#10B981', fontSize: 24 }} />,
      progress: 100,
    },
    {
      quarter: 'CARDS 2.0',
      year: '2026',
      title: 'Founder Identity & Banking Card Studio',
      desc: 'Engineered hardware-accelerated 3D card flip, RuPay Global multi-currency debit preview, CEO signature transparency engine, and 2x retina PNG exporter.',
      badge: 'PRODUCTION READY',
      badgeColor: '#24C8F5',
      icon: <CreditCardIcon sx={{ color: '#24C8F5', fontSize: 24 }} />,
      progress: 100,
    },
    {
      quarter: 'LEDGER',
      year: '2026',
      title: 'PostgreSQL Distributed Double-Entry Accounting',
      desc: 'Designed immutable journal ledger schema with dual-entry debit/credit validation, guaranteeing zero mathematical balance deviation.',
      badge: 'VALIDATED',
      badgeColor: '#10B981',
      icon: <AccountBalanceIcon sx={{ color: '#1264D8', fontSize: 24 }} />,
      progress: 100,
    },
    {
      quarter: 'SECURITY',
      year: '2026',
      title: 'Zero-Trust Enterprise Security & Anti-Fraud Engine',
      desc: 'Implemented JWT token rotation, cryptographic secret hashing, suspicious transfer risk scoring, and enterprise admin telemetry audit logs.',
      badge: 'ENFORCED',
      badgeColor: '#168BFF',
      icon: <SecurityIcon sx={{ color: '#168BFF', fontSize: 24 }} />,
      progress: 100,
    },
  ];

  return (
    <Box sx={{ color: '#FFFFFF' }}>
      {/* Metrics Banner */}
      <Grid container spacing={2.5} sx={{ mb: 4 }}>
        {stats.map((st) => (
          <Grid item xs={12} sm={6} md={3} key={st.label}>
            <Card
              sx={{
                bgcolor: '#0B1F3A',
                border: '1px solid rgba(36, 200, 245, 0.25)',
                borderRadius: 3.5,
                p: 2.5,
                boxShadow: '0 8px 24px rgba(7, 21, 43, 0.7)',
              }}
            >
              <Typography variant="caption" sx={{ color: '#DCEBFF', fontWeight: 700, fontSize: '0.72rem', display: 'block', mb: 0.5 }}>
                {st.label}
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 900, color: st.color, fontFamily: '"Outfit", sans-serif', mb: 0.3 }}>
                {st.value}
              </Typography>
              <Typography variant="caption" sx={{ color: '#94A3B8', fontSize: '0.75rem' }}>
                {st.sub}
              </Typography>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Milestones List */}
      <Card
        sx={{
          bgcolor: '#0B1F3A',
          border: '1.5px solid rgba(36, 200, 245, 0.25)',
          borderRadius: 4,
          p: { xs: 2.5, sm: 3.5 },
          boxShadow: '0 16px 40px rgba(7, 21, 43, 0.8)',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
          <EmojiEventsIcon sx={{ color: '#24C8F5', fontSize: 28 }} />
          <Typography variant="h5" sx={{ fontWeight: 800, fontFamily: '"Outfit", sans-serif', color: '#FFFFFF' }}>
            Architectural Milestones & Platform Achievements
          </Typography>
        </Box>
        <Typography variant="body2" sx={{ color: '#DCEBFF', mb: 3.5 }}>
          Key technical deliveries designed and directed by Nikhil Kumar for the ARBINIK_MONEY platform.
        </Typography>

        <Grid container spacing={2.5}>
          {milestones.map((m) => (
            <Grid item xs={12} md={6} key={m.title}>
              <Box
                sx={{
                  p: 2.5,
                  bgcolor: '#07152B',
                  borderRadius: 3,
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  transition: 'all 0.2s',
                  '&:hover': {
                    borderColor: '#24C8F5',
                    boxShadow: '0 8px 24px rgba(36, 200, 245, 0.15)',
                  },
                }}
              >
                <Box>
                  <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between" sx={{ mb: 1.5 }}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Box sx={{ p: 0.8, bgcolor: 'rgba(36, 200, 245, 0.1)', borderRadius: 1.5 }}>
                        {m.icon}
                      </Box>
                      <Typography variant="caption" sx={{ color: '#24C8F5', fontWeight: 800, letterSpacing: '0.08em' }}>
                        {m.quarter} • {m.year}
                      </Typography>
                    </Stack>
                    <Chip
                      icon={<CheckCircleIcon sx={{ fontSize: '13px !important', color: m.badgeColor }} />}
                      label={m.badge}
                      size="small"
                      sx={{
                        bgcolor: 'rgba(255, 255, 255, 0.05)',
                        color: m.badgeColor,
                        border: `1px solid ${m.badgeColor}`,
                        fontWeight: 800,
                        fontSize: '0.68rem',
                      }}
                    />
                  </Stack>

                  <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#FFFFFF', mb: 1 }}>
                    {m.title}
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#DCEBFF', fontSize: '0.84rem', lineHeight: 1.6, mb: 2 }}>
                    {m.desc}
                  </Typography>
                </Box>

                <Box sx={{ mt: 1 }}>
                  <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
                    <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700 }}>
                      COMPLETION STATUS
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#10B981', fontWeight: 800 }}>
                      100%
                    </Typography>
                  </Stack>
                  <LinearProgress
                    variant="determinate"
                    value={m.progress}
                    sx={{
                      height: 5,
                      borderRadius: 3,
                      bgcolor: 'rgba(255, 255, 255, 0.1)',
                      '& .MuiLinearProgress-bar': {
                        bgcolor: '#24C8F5',
                        borderRadius: 3,
                      },
                    }}
                  />
                </Box>
              </Box>
            </Grid>
          ))}
        </Grid>
      </Card>
    </Box>
  );
};
