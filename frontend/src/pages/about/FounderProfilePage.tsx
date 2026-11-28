import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Chip,
  Button,
  Divider,
  Paper,
  Tabs,
  Tab,
  Stack,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import { useLocation, useNavigate } from 'react-router-dom';

// Icons
import CreditCardIcon from '@mui/icons-material/CreditCard';
import PersonIcon from '@mui/icons-material/Person';
import DrawIcon from '@mui/icons-material/Draw';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import SettingsIcon from '@mui/icons-material/Settings';
import VisibilityIcon from '@mui/icons-material/Visibility';
import TrackChangesIcon from '@mui/icons-material/TrackChanges';
import CodeIcon from '@mui/icons-material/Code';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import SecurityIcon from '@mui/icons-material/Security';
import SpeedIcon from '@mui/icons-material/Speed';
import FactCheckIcon from '@mui/icons-material/FactCheck';
import PublicIcon from '@mui/icons-material/Public';
import UpgradeIcon from '@mui/icons-material/Upgrade';
import StorageIcon from '@mui/icons-material/Storage';
import MemoryIcon from '@mui/icons-material/Memory';
import CloudQueueIcon from '@mui/icons-material/CloudQueue';
import InsightsIcon from '@mui/icons-material/Insights';
import VpnKeyIcon from '@mui/icons-material/VpnKey';
import SyncAltIcon from '@mui/icons-material/SyncAlt';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';

// CEO & Founder Components
import { FounderIdentity } from '../../components/founder/FounderIdentity';
import { FounderCardStudio } from '../../components/founder/FounderCardStudio';
import { ProfileDetails } from '../../components/founder/ProfileDetails';
import { SignatureDocuments } from '../../components/founder/SignatureDocuments';
import { Achievements } from '../../components/founder/Achievements';
import { FounderSettings } from '../../components/founder/FounderSettings';

interface FounderProfilePageProps {
  initialSection?: 'cards' | 'details' | 'signature' | 'achievements' | 'settings' | 'profile' | 'dedication' | 'vision' | 'mission' | 'technology';
}

export const FounderProfilePage: React.FC<FounderProfilePageProps> = ({ initialSection }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const location = useLocation();
  const navigate = useNavigate();

  // Tab mapping keys
  const tabKeys = ['cards', 'details', 'signature', 'achievements', 'settings', 'vision', 'technology'];
  const [activeTab, setActiveTab] = useState<number>(0);

  // Sync tab with URL search param or props or route
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const sectionParam = params.get('section') || params.get('tab') || initialSection;

    if (sectionParam) {
      const lower = sectionParam.toLowerCase();
      if (lower === 'profile' || lower === 'cards') {
        setActiveTab(0);
      } else if (lower === 'details') {
        setActiveTab(1);
      } else if (lower === 'signature') {
        setActiveTab(2);
      } else if (lower === 'achievements') {
        setActiveTab(3);
      } else if (lower === 'settings') {
        setActiveTab(4);
      } else if (lower === 'vision' || lower === 'mission' || lower === 'dedication') {
        setActiveTab(5);
      } else if (lower === 'technology') {
        setActiveTab(6);
      }
    }
  }, [location.search, initialSection]);

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
    const targetKey = tabKeys[newValue];
    navigate(`?tab=${targetKey}`, { replace: true });
  };

  const handleTabKeySelect = (key: string) => {
    const idx = tabKeys.indexOf(key);
    if (idx !== -1) {
      setActiveTab(idx);
      navigate(`?tab=${key}`, { replace: true });
    }
  };

  // 6 Core Focus Pillars (Pillars of Dedication)
  const dedicationPillars = [
    {
      step: '01',
      title: 'Innovation',
      description: 'Exploring modern financial technologies, intelligent solutions, and conversational AI.',
      icon: <AutoAwesomeIcon sx={{ fontSize: 28, color: '#24C8F5' }} />,
      accentColor: '#24C8F5',
      bgGlow: 'rgba(36, 200, 245, 0.12)',
    },
    {
      step: '02',
      title: 'Security',
      description: 'Prioritizing authentication, cryptographic authorization and double-entry ledger protection.',
      icon: <SecurityIcon sx={{ fontSize: 28, color: '#10B981' }} />,
      accentColor: '#10B981',
      bgGlow: 'rgba(16, 185, 129, 0.12)',
    },
    {
      step: '03',
      title: 'Reliability',
      description: 'Building fault-tolerant transaction processing, rate limiters, and automated ledger recovery.',
      icon: <SpeedIcon sx={{ fontSize: 28, color: '#168BFF' }} />,
      accentColor: '#168BFF',
      bgGlow: 'rgba(22, 139, 255, 0.12)',
    },
    {
      step: '04',
      title: 'Transparency',
      description: 'Maintaining immutable digital ledger journals with automated daily balance reconciliation.',
      icon: <FactCheckIcon sx={{ fontSize: 28, color: '#24C8F5' }} />,
      accentColor: '#24C8F5',
      bgGlow: 'rgba(36, 200, 245, 0.12)',
    },
    {
      step: '05',
      title: 'Global Thinking',
      description: 'Connecting 16 world currencies with zero-slippage FX conversion and international clearing.',
      icon: <PublicIcon sx={{ fontSize: 28, color: '#1264D8' }} />,
      accentColor: '#1264D8',
      bgGlow: 'rgba(18, 100, 216, 0.12)',
    },
    {
      step: '06',
      title: 'Continuous Improvement',
      description: 'Stress testing, monitoring metrics via Prometheus, and refining every component continuously.',
      icon: <UpgradeIcon sx={{ fontSize: 28, color: '#24C8F5' }} />,
      accentColor: '#24C8F5',
      bgGlow: 'rgba(36, 200, 245, 0.12)',
    },
  ];

  // Project Technologies
  const projectTechnologies = [
    { name: 'Java 21', category: 'Backend Core', role: 'LTS Runtime with Virtual Threads & Pattern Matching', icon: <MemoryIcon sx={{ color: '#24C8F5' }} />, badge: 'LTS Runtime' },
    { name: 'Spring Boot 3', category: 'Backend Core', role: 'Enterprise Financial Framework & Transaction Engine', icon: <StorageIcon sx={{ color: '#10B981' }} />, badge: 'Enterprise Core' },
    { name: 'React 18', category: 'Frontend UI', role: 'Modern Reactive Component Architecture', icon: <CodeIcon sx={{ color: '#24C8F5' }} />, badge: 'SPA Framework' },
    { name: 'TypeScript', category: 'Frontend UI', role: 'Strict Static Typing for Bulletproof Financial Models', icon: <CodeIcon sx={{ color: '#168BFF' }} />, badge: 'Strict Types' },
    { name: 'PostgreSQL', category: 'Data & Persistence', role: 'ACID Relational Storage for Double-Entry Journals', icon: <StorageIcon sx={{ color: '#DCEBFF' }} />, badge: 'ACID Storage' },
    { name: 'Spring Security', category: 'Security Architecture', role: 'Defense-in-depth Authentication & RBAC Authorization', icon: <SecurityIcon sx={{ color: '#10B981' }} />, badge: 'Zero Trust' },
    { name: 'JWT Tokens', category: 'Security Architecture', role: 'Stateless Cryptographically Signed Token Verification', icon: <VpnKeyIcon sx={{ color: '#24C8F5' }} />, badge: 'Bearer Auth' },
    { name: 'Flyway', category: 'Database Tooling', role: 'Automated Versioned Database Migrations & Schemas', icon: <SyncAltIcon sx={{ color: '#168BFF' }} />, badge: 'Schema Drift Safe' },
    { name: 'Docker', category: 'DevOps & Infrastructure', role: 'Deterministic Containerized Micro-services Orchestration', icon: <CloudQueueIcon sx={{ color: '#24C8F5' }} />, badge: 'Containerization' },
    { name: 'Prometheus', category: 'Telemetry & Observability', role: 'Time-series Financial Telemetry & Health Metrics Scraper', icon: <InsightsIcon sx={{ color: '#10B981' }} />, badge: 'Time-Series Ops' },
    { name: 'Grafana', category: 'Telemetry & Observability', role: 'Operational SLA Metrics & Visual Monitoring Dashboards', icon: <InsightsIcon sx={{ color: '#24C8F5' }} />, badge: 'Live Dashboard' },
    { name: 'Micrometer', category: 'Telemetry & Observability', role: 'Universal Metrics Instrumentation Adapter for Spring Boot', icon: <SpeedIcon sx={{ color: '#1264D8' }} />, badge: 'Actuator Binding' },
  ];

  return (
    <Box sx={{ pb: 8, color: '#FFFFFF' }}>
      {/* Top Breadcrumb Navigation */}
      <Box sx={{ mb: 3 }}>
        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
          <Typography variant="overline" sx={{ color: '#24C8F5', fontWeight: 800, letterSpacing: '0.12em' }}>
            ARBINIK_MONEY
          </Typography>
          <Typography variant="overline" sx={{ color: '#64748B' }}>
            /
          </Typography>
          <Typography variant="overline" sx={{ color: '#DCEBFF', fontWeight: 700 }}>
            EXECUTIVE LEADERSHIP
          </Typography>
          <Typography variant="overline" sx={{ color: '#64748B' }}>
            /
          </Typography>
          <Typography variant="overline" sx={{ color: '#24C8F5', fontWeight: 800 }}>
            CEO & FOUNDER DASHBOARD
          </Typography>
        </Stack>
      </Box>

      {/* 1. CEO & FOUNDER IDENTITY HERO SECTION */}
      <FounderIdentity onSelectTab={handleTabKeySelect} />

      {/* 2. PROFILE NAVIGATION TABS */}
      <Paper
        elevation={0}
        sx={{
          mb: 4,
          bgcolor: '#0B1F3A',
          border: '1px solid rgba(36, 200, 245, 0.25)',
          borderRadius: 3.5,
          p: 0.6,
          boxShadow: '0 8px 24px rgba(7, 21, 43, 0.6)',
        }}
      >
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          variant={isMobile ? 'scrollable' : 'fullWidth'}
          scrollButtons="auto"
          allowScrollButtonsMobile
          sx={{
            minHeight: 48,
            '& .MuiTabs-indicator': {
              backgroundColor: '#24C8F5',
              height: 3,
              borderRadius: '3px 3px 0 0',
              boxShadow: '0 0 10px rgba(36, 200, 245, 0.8)',
            },
            '& .MuiTab-root': {
              color: '#DCEBFF',
              fontWeight: 700,
              fontSize: '0.86rem',
              textTransform: 'none',
              minHeight: 48,
              transition: 'all 0.2s ease',
              borderRadius: 2,
              '&.Mui-selected': {
                color: '#FFFFFF',
                bgcolor: 'rgba(36, 200, 245, 0.1)',
              },
              '&:hover': {
                color: '#24C8F5',
                bgcolor: 'rgba(36, 200, 245, 0.05)',
              },
            },
          }}
        >
          <Tab icon={<CreditCardIcon sx={{ fontSize: 18 }} />} iconPosition="start" label="My Cards" />
          <Tab icon={<PersonIcon sx={{ fontSize: 18 }} />} iconPosition="start" label="Profile Details" />
          <Tab icon={<DrawIcon sx={{ fontSize: 18 }} />} iconPosition="start" label="Signature & Documents" />
          <Tab icon={<EmojiEventsIcon sx={{ fontSize: 18 }} />} iconPosition="start" label="Achievements" />
          <Tab icon={<SettingsIcon sx={{ fontSize: 18 }} />} iconPosition="start" label="Settings" />
          <Tab icon={<VisibilityIcon sx={{ fontSize: 18 }} />} iconPosition="start" label="Vision & Mission" />
          <Tab icon={<CodeIcon sx={{ fontSize: 18 }} />} iconPosition="start" label="Tech Architecture" />
        </Tabs>
      </Paper>

      {/* 3. DYNAMIC TAB CONTENT PANELS */}

      {/* TAB 0: MY CARDS */}
      {activeTab === 0 && (
        <Box id="cards" sx={{ mb: 6 }}>
          <FounderCardStudio />
        </Box>
      )}

      {/* TAB 1: PROFILE DETAILS */}
      {activeTab === 1 && (
        <Box id="details" sx={{ mb: 6 }}>
          <ProfileDetails />
        </Box>
      )}

      {/* TAB 2: SIGNATURE & DOCUMENTS */}
      {activeTab === 2 && (
        <Box id="signature" sx={{ mb: 6 }}>
          <SignatureDocuments />
        </Box>
      )}

      {/* TAB 3: ACHIEVEMENTS */}
      {activeTab === 3 && (
        <Box id="achievements" sx={{ mb: 6 }}>
          <Achievements />
        </Box>
      )}

      {/* TAB 4: SETTINGS */}
      {activeTab === 4 && (
        <Box id="settings" sx={{ mb: 6 }}>
          <FounderSettings />
        </Box>
      )}

      {/* TAB 5: OUR VISION & OUR MISSION */}
      {activeTab === 5 && (
        <Box id="vision" sx={{ mb: 6 }}>
          {/* Vision & Mission Cards */}
          <Grid container spacing={3} sx={{ mb: 5 }}>
            {/* OUR VISION */}
            <Grid item xs={12} md={6}>
              <Card
                sx={{
                  height: '100%',
                  bgcolor: '#0B1F3A',
                  border: '1.5px solid rgba(36, 200, 245, 0.25)',
                  borderRadius: 4,
                  overflow: 'hidden',
                  boxShadow: '0 16px 36px rgba(7, 21, 43, 0.8)',
                }}
              >
                <Box sx={{ height: 4, background: 'linear-gradient(90deg, #24C8F5 0%, #168BFF 100%)' }} />
                <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2.5 }}>
                    <Box sx={{ width: 44, height: 44, borderRadius: 2, bgcolor: 'rgba(36, 200, 245, 0.15)', color: '#24C8F5', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(36, 200, 245, 0.3)' }}>
                      <VisibilityIcon sx={{ fontSize: 24 }} />
                    </Box>
                    <Box>
                      <Typography variant="overline" sx={{ color: '#24C8F5', fontWeight: 800 }}>STRATEGIC HORIZON</Typography>
                      <Typography variant="h4" sx={{ fontWeight: 800, color: '#FFFFFF', fontFamily: '"Outfit", sans-serif' }}>Our Vision</Typography>
                    </Box>
                  </Box>

                  <Paper elevation={0} sx={{ p: 2.5, bgcolor: '#07152B', border: '1px solid rgba(36, 200, 245, 0.2)', borderRadius: 2.5, mb: 2.5 }}>
                    <Typography variant="body1" sx={{ color: '#FFFFFF', fontWeight: 500, lineHeight: 1.7 }}>
                      "To build an intelligent, secure and accessible financial technology ecosystem that makes digital financial operations transparent, resilient and globally available."
                    </Typography>
                  </Paper>

                  <Typography variant="body2" sx={{ color: '#DCEBFF', lineHeight: 1.7 }}>
                    By uniting 16-FX multi-currency direct settlement, double-entry audit trails, and automated currency conversions, ARBINIK_MONEY bridges international borders with enterprise-grade consistency.
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            {/* OUR MISSION */}
            <Grid item xs={12} md={6}>
              <Card
                sx={{
                  height: '100%',
                  bgcolor: '#0B1F3A',
                  border: '1.5px solid rgba(36, 200, 245, 0.25)',
                  borderRadius: 4,
                  overflow: 'hidden',
                  boxShadow: '0 16px 36px rgba(7, 21, 43, 0.8)',
                }}
              >
                <Box sx={{ height: 4, background: 'linear-gradient(90deg, #10B981 0%, #24C8F5 100%)' }} />
                <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2.5 }}>
                    <Box sx={{ width: 44, height: 44, borderRadius: 2, bgcolor: 'rgba(16, 185, 129, 0.15)', color: '#10B981', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
                      <TrackChangesIcon sx={{ fontSize: 24 }} />
                    </Box>
                    <Box>
                      <Typography variant="overline" sx={{ color: '#10B981', fontWeight: 800 }}>CORE PURPOSE</Typography>
                      <Typography variant="h4" sx={{ fontWeight: 800, color: '#FFFFFF', fontFamily: '"Outfit", sans-serif' }}>Our Mission</Typography>
                    </Box>
                  </Box>

                  <Paper elevation={0} sx={{ p: 2.5, bgcolor: '#07152B', border: '1px solid rgba(16, 185, 129, 0.2)', borderRadius: 2.5, mb: 2.5 }}>
                    <Typography variant="body1" sx={{ color: '#FFFFFF', fontWeight: 500, lineHeight: 1.7 }}>
                      "To deliver reliable digital wallet infrastructure, intelligent multi-currency money movement, and transparent ledger auditability that empowers businesses and individuals worldwide."
                    </Typography>
                  </Paper>

                  <Typography variant="body2" sx={{ color: '#DCEBFF', lineHeight: 1.7 }}>
                    Every transaction processed by ARBINIK_MONEY adheres to cryptographic integrity, strict schema validation, and real-time observability.
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Dedication Pillars */}
          <Box sx={{ mb: 4 }}>
            <Box sx={{ mb: 3, textAlign: 'center' }}>
              <Chip
                icon={<AutoAwesomeIcon sx={{ fontSize: '15px !important', color: '#24C8F5' }} />}
                label="FOUNDER PHILOSOPHY"
                size="small"
                sx={{ bgcolor: 'rgba(36, 200, 245, 0.1)', color: '#24C8F5', fontWeight: 800, border: '1px solid rgba(36, 200, 245, 0.3)', mb: 1.5 }}
              />
              <Typography variant="h4" sx={{ fontWeight: 800, color: '#FFFFFF', fontFamily: '"Outfit", sans-serif', mb: 1 }}>
                Built with Vision. Driven by Dedication.
              </Typography>
              <Typography variant="body2" sx={{ color: '#DCEBFF', maxWidth: 700, mx: 'auto' }}>
                Six architectural principles guiding the engineering of ARBINIK_MONEY.
              </Typography>
            </Box>

            <Grid container spacing={2.5}>
              {dedicationPillars.map((pillar) => (
                <Grid item xs={12} sm={6} md={4} key={pillar.title}>
                  <Card
                    sx={{
                      height: '100%',
                      bgcolor: '#0B1F3A',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                      borderRadius: 3.5,
                      p: 2,
                      transition: 'all 0.2s',
                      '&:hover': { borderColor: '#24C8F5', transform: 'translateY(-3px)' },
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
                      <Box sx={{ p: 1, bgcolor: pillar.bgGlow, borderRadius: 2 }}>{pillar.icon}</Box>
                      <Typography variant="caption" sx={{ fontFamily: 'monospace', fontWeight: 800, color: '#24C8F5' }}>
                        {pillar.step}
                      </Typography>
                    </Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#FFFFFF', mb: 0.5 }}>{pillar.title}</Typography>
                    <Typography variant="body2" sx={{ color: '#DCEBFF', fontSize: '0.84rem' }}>{pillar.description}</Typography>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>
        </Box>
      )}

      {/* TAB 6: TECHNOLOGY ARCHITECTURE */}
      {activeTab === 6 && (
        <Box id="technology" sx={{ mb: 6 }}>
          <Box sx={{ mb: 3.5 }}>
            <Chip
              icon={<CodeIcon sx={{ fontSize: '15px !important', color: '#24C8F5' }} />}
              label="PRODUCTION TECH STACK"
              size="small"
              sx={{ bgcolor: 'rgba(36, 200, 245, 0.1)', color: '#24C8F5', fontWeight: 800, border: '1px solid rgba(36, 200, 245, 0.3)', mb: 1.5 }}
            />
            <Typography variant="h4" sx={{ fontWeight: 800, color: '#FFFFFF', fontFamily: '"Outfit", sans-serif', mb: 1 }}>
              Engineered for Enterprise FinTech Reliability
            </Typography>
            <Typography variant="body2" sx={{ color: '#DCEBFF' }}>
              Every layer in the ARBINIK_MONEY platform is selected for security, type-safety, and SLA resilience.
            </Typography>
          </Box>

          <Grid container spacing={2.5}>
            {projectTechnologies.map((tech) => (
              <Grid item xs={12} sm={6} md={4} key={tech.name}>
                <Card
                  sx={{
                    height: '100%',
                    bgcolor: '#0B1F3A',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    borderRadius: 3.5,
                    p: 2,
                    transition: 'all 0.2s',
                    '&:hover': { borderColor: '#24C8F5', transform: 'translateY(-3px)' },
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
                    <Box sx={{ p: 1, bgcolor: 'rgba(7, 21, 43, 0.8)', borderRadius: 2 }}>{tech.icon}</Box>
                    <Chip label={tech.badge} size="small" sx={{ bgcolor: 'rgba(36, 200, 245, 0.12)', color: '#24C8F5', fontSize: '0.68rem', fontWeight: 700 }} />
                  </Box>
                  <Typography variant="h6" sx={{ fontWeight: 800, color: '#FFFFFF', mb: 0.3 }}>{tech.name}</Typography>
                  <Typography variant="caption" sx={{ color: '#24C8F5', fontWeight: 700, display: 'block', mb: 1 }}>{tech.category}</Typography>
                  <Typography variant="body2" sx={{ color: '#DCEBFF', fontSize: '0.82rem' }}>{tech.role}</Typography>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      {/* Founder Closing Motto Card */}
      <Card
        sx={{
          bgcolor: '#0B1F3A',
          border: '1.5px solid rgba(36, 200, 245, 0.3)',
          borderRadius: 4,
          p: { xs: 3, sm: 4 },
          textAlign: 'center',
          boxShadow: '0 16px 40px rgba(7, 21, 43, 0.8)',
        }}
      >
        <Typography variant="h5" sx={{ fontWeight: 800, color: '#FFFFFF', fontFamily: '"Outfit", sans-serif', maxWidth: 800, mx: 'auto', mb: 2 }}>
          "Your Money. Connected. Intelligent. Resilient."
        </Typography>
        <Typography variant="body2" sx={{ color: '#DCEBFF', maxWidth: 700, mx: 'auto', mb: 3 }}>
          ARBINIK_MONEY is built with an Indian vision and engineered for a global future.
        </Typography>
        <Stack direction="row" spacing={2} justifyContent="center" flexWrap="wrap">
          <Button
            variant="contained"
            onClick={() => navigate('/dashboard')}
            startIcon={<AccountBalanceWalletIcon />}
            sx={{
              background: 'linear-gradient(135deg, #1264D8 0%, #24C8F5 100%)',
              color: '#FFFFFF',
              fontWeight: 800,
              px: 3,
              py: 1,
              borderRadius: 2,
              textTransform: 'none',
            }}
          >
            Open Primary Dashboard
          </Button>
          <Button
            variant="outlined"
            onClick={() => navigate('/global-pay')}
            endIcon={<ArrowForwardIcon />}
            sx={{
              borderColor: 'rgba(36, 200, 245, 0.4)',
              color: '#24C8F5',
              fontWeight: 700,
              px: 3,
              py: 1,
              borderRadius: 2,
              textTransform: 'none',
              '&:hover': { borderColor: '#24C8F5', bgcolor: 'rgba(36, 200, 245, 0.1)' },
            }}
          >
            Explore Global Pay Hub (16 FX)
          </Button>
        </Stack>
      </Card>
    </Box>
  );
};

export default FounderProfilePage;
