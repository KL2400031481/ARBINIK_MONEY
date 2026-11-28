import React, { useState } from 'react';
import {
  Box,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Grid,
  Card,
  CardContent,
  Stack,
  Chip,
} from '@mui/material';
import { Outlet, useNavigate } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';
import { ARBINIK_COLORS, ARBINIK_GRADIENTS, ARBINIK_SHADOWS, ARBINIK_BRAND } from '../../config/designTokens';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';
import EmailIcon from '@mui/icons-material/Email';
import PhoneInTalkIcon from '@mui/icons-material/PhoneInTalk';
import ShieldCheckIcon from '@mui/icons-material/Shield';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';

export const MainLayout: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const navigate = useNavigate();

  const drawerWidth = collapsed ? 78 : 260;

  const handleToggleSidebar = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleCloseSidebar = () => {
    setMobileOpen(false);
  };

  const handleToggleCollapse = () => {
    setCollapsed(!collapsed);
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: ARBINIK_COLORS.obsidianBlack, display: 'flex', flexDirection: 'column' }}>
      {/* Top Navbar */}
      <Navbar onToggleSidebar={handleToggleSidebar} onOpenHelp={() => setHelpOpen(true)} />

      {/* Main Body */}
      <Box sx={{ display: 'flex', flexGrow: 1, position: 'relative' }}>
        {/* Sidebar */}
        <Sidebar
          mobileOpen={mobileOpen}
          onClose={handleCloseSidebar}
          width={drawerWidth}
          collapsed={collapsed}
          onToggleCollapse={handleToggleCollapse}
        />

        {/* Content Outlet */}
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            p: { xs: 2, sm: 2.5, md: 3.5 },
            width: { xs: '100%', md: `calc(100% - ${drawerWidth}px)` },
            ml: { xs: 0, md: `${drawerWidth}px` },
            minHeight: 'calc(100vh - 68px)',
            bgcolor: ARBINIK_COLORS.obsidianBlack,
            backgroundImage: ARBINIK_GRADIENTS.heroGlow,
            boxSizing: 'border-box',
            overflowX: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
          }}
        >
          <Box sx={{ flexGrow: 1 }}>
            <Outlet />
          </Box>

          {/* Premium Global Footer */}
          <Box
            component="footer"
            sx={{
              mt: 6,
              pt: 3.5,
              pb: 3,
              borderTop: `1px solid ${ARBINIK_COLORS.goldBorder}`,
              display: 'flex',
              flexDirection: { xs: 'column', md: 'row' },
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 2,
            }}
          >
            <Box sx={{ textAlign: { xs: 'center', md: 'left' } }}>
              <Typography variant="body2" sx={{ color: ARBINIK_COLORS.cloudWhite, fontWeight: 700, letterSpacing: '0.02em' }}>
                {ARBINIK_BRAND.name} — {ARBINIK_BRAND.tagline}
              </Typography>
              <Typography variant="caption" sx={{ color: ARBINIK_COLORS.silver, display: 'block', mt: 0.3 }}>
                "{ARBINIK_BRAND.statement}"
              </Typography>
              <Typography variant="caption" sx={{ color: '#64748B', display: 'block', mt: 0.5 }}>
                © {ARBINIK_BRAND.foundedYear} {ARBINIK_BRAND.organization}. All Rights Reserved.
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5, flexWrap: 'wrap', justifyContent: 'center' }}>
              <Typography
                variant="caption"
                sx={{
                  color: ARBINIK_COLORS.royalGold,
                  cursor: 'pointer',
                  fontWeight: 700,
                  '&:hover': { textDecoration: 'underline' },
                }}
                onClick={() => navigate('/about/founder')}
              >
                Founder: {ARBINIK_BRAND.creator}
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  color: ARBINIK_COLORS.electricBlue,
                  cursor: 'pointer',
                  fontWeight: 700,
                  '&:hover': { textDecoration: 'underline' },
                }}
                onClick={() => navigate('/about/cards')}
              >
                Banking Cards
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  color: ARBINIK_COLORS.silver,
                  cursor: 'pointer',
                  fontWeight: 600,
                  '&:hover': { color: ARBINIK_COLORS.royalGold },
                }}
                onClick={() => navigate('/about/vision')}
              >
                Our Vision
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  color: ARBINIK_COLORS.silver,
                  cursor: 'pointer',
                  fontWeight: 600,
                  '&:hover': { color: ARBINIK_COLORS.royalGold },
                }}
                onClick={() => navigate('/resilience')}
              >
                System Resilience
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  color: ARBINIK_COLORS.silver,
                  cursor: 'pointer',
                  fontWeight: 600,
                  '&:hover': { color: ARBINIK_COLORS.royalGold },
                }}
                onClick={() => setHelpOpen(true)}
              >
                Help & Support
              </Typography>
            </Box>
          </Box>
        </Box>
      </Box>

      {/* Global Help & Support Dialog */}
      <Dialog
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: ARBINIK_COLORS.deepNavy,
            border: `1px solid ${ARBINIK_COLORS.goldBorder}`,
            borderRadius: 3,
            boxShadow: ARBINIK_SHADOWS.cardElevated,
          },
        }}
      >
        <DialogTitle sx={{ color: ARBINIK_COLORS.vividGreen, fontWeight: 800, pb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
          <SupportAgentIcon />
          ARBINIK_MONEY Concierge & Technical Support
        </DialogTitle>
        <DialogContent dividers sx={{ borderColor: 'rgba(0, 242, 152, 0.2)' }}>
          <Typography variant="body2" sx={{ color: ARBINIK_COLORS.silver, mb: 2.5 }}>
            ARBINIK_MONEY provides 24/7 multi-tier assistance for digital wallet operations, multi-currency transactions, and enterprise API integration.
          </Typography>

          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Card sx={{ bgcolor: ARBINIK_COLORS.obsidianBlack, border: '1px solid rgba(255,255,255,0.06)' }}>
                <CardContent sx={{ p: 2 }}>
                  <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1 }}>
                    <PhoneInTalkIcon sx={{ color: ARBINIK_COLORS.emeraldGreen }} />
                    <Typography variant="subtitle2" sx={{ color: ARBINIK_COLORS.cloudWhite, fontWeight: 700 }}>
                      India Priority Desk
                    </Typography>
                  </Stack>
                  <Typography variant="body2" sx={{ color: ARBINIK_COLORS.royalGold, fontWeight: 700 }}>
                    1800-ARBINIK-PAY
                  </Typography>
                  <Typography variant="caption" sx={{ color: ARBINIK_COLORS.silver }}>
                    +91 (011) 4892-0000 (Toll-Free 24x7)
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6}>
              <Card sx={{ bgcolor: ARBINIK_COLORS.obsidianBlack, border: '1px solid rgba(255,255,255,0.06)' }}>
                <CardContent sx={{ p: 2 }}>
                  <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1 }}>
                    <EmailIcon sx={{ color: ARBINIK_COLORS.electricBlue }} />
                    <Typography variant="subtitle2" sx={{ color: ARBINIK_COLORS.cloudWhite, fontWeight: 700 }}>
                      Institutional Email
                    </Typography>
                  </Stack>
                  <Typography variant="body2" sx={{ color: ARBINIK_COLORS.cloudWhite, fontWeight: 700 }}>
                    support@arbinik.com
                  </Typography>
                  <Typography variant="caption" sx={{ color: ARBINIK_COLORS.silver }}>
                    Average response: &lt; 15 minutes
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12}>
              <Box sx={{ p: 2, bgcolor: 'rgba(59, 130, 246, 0.08)', borderRadius: 2, border: `1px solid rgba(59, 130, 246, 0.25)` }}>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
                  <AutoAwesomeIcon sx={{ color: ARBINIK_COLORS.electricBlue, fontSize: 18 }} />
                  <Typography variant="subtitle2" sx={{ color: ARBINIK_COLORS.cloudWhite, fontWeight: 700 }}>
                    AI Financial Intelligence Assistant
                  </Typography>
                </Stack>
                <Typography variant="caption" sx={{ color: ARBINIK_COLORS.silver, display: 'block', mb: 1.5 }}>
                  You can directly ask our AI assistant about any transaction, spend anomaly, or budget issue.
                </Typography>
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => { setHelpOpen(false); navigate('/ai-financial-assistant'); }}
                  sx={{ borderColor: ARBINIK_COLORS.electricBlue, color: ARBINIK_COLORS.electricBlue }}
                >
                  Launch AI Assistant
                </Button>
              </Box>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setHelpOpen(false)} sx={{ color: ARBINIK_COLORS.silver }}>
            Close
          </Button>
          <Button
            variant="contained"
            onClick={() => { setHelpOpen(false); navigate('/about/founder'); }}
            sx={{ bgcolor: ARBINIK_COLORS.royalGold, color: ARBINIK_COLORS.obsidianBlack }}
          >
            Founder & Vision
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
